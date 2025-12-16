from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, ValidationError

from decouple import config
import boto3
from datetime import datetime, timezone



from .permissions import IsVendorUser, IsNgoOrConsumerUser, IsOwnerOrReadOnly
from .serializers import FoodItemSerializer, ClaimSerializer
from .models import CustomUser
from .dynamo_models import FoodItemModel, ClaimModel


# ----------------------------------------------------
# 🚀 FoodItemViewSet (DynamoDB)
# ----------------------------------------------------
class FoodItemViewSet(viewsets.ModelViewSet):
    serializer_class = FoodItemSerializer

    def get_queryset(self):
        """Fetch FoodItems depending on user type."""
        user = self.request.user
        items = []

        # Fetch all items from DynamoDB
        for item in FoodItemModel.scan():
            if user.is_authenticated and user.user_type == CustomUser.UserType.ADMIN:
                items.append(item)
            elif user.is_authenticated and user.user_type == CustomUser.UserType.ORGANIZATION:
                if item.posted_by_id == str(user.id):
                    items.append(item)
            else:
                if item.status == "AVAILABLE":
                    items.append(item)

        # Sort by created_at descending, safely handling None
        from datetime import datetime
        items.sort(key=lambda x: x.created_at or datetime.min, reverse=True)
        return items

    def get_permissions(self):
        if self.action == 'create':
            self.permission_classes = [IsVendorUser]
        elif self.action in ['update', 'partial_update', 'destroy']:
            self.permission_classes = [IsOwnerOrReadOnly]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        """Save item and publish SNS message."""
        food_item = serializer.save()
        # --- ☁️ AWS SNS INTEGRATION ---
        try:
            client = boto3.client('sns', region_name=config('AWS_S3_REGION_NAME'))
            topic_arn = config('AWS_SNS_TOPIC_ARN')

            # Use VendorProfile if possible
            try:
                org_name = food_item.posted_by_id and CustomUser.objects.get(
                    id=food_item.posted_by_id
                ).vendorprofile.organization_name
            except Exception:
                org_name = "A vendor"

            message = (
                f"New food available: {food_item.name} from {org_name} at {food_item.location_address}. "
                f"Price: {'FREE' if food_item.price == 0 else f'RM{food_item.price}'}. Claim it now!"
            )

            client.publish(
                TopicArn=topic_arn,
                Message=message,
                Subject='[SavePlate] New Surplus Food Alert!'
            )
        except Exception as e:
            print(f"Error publishing to SNS: {e}")

    def retrieve(self, request, *args, **kwargs):
        pk = kwargs.get('pk')
        try:
            item = FoodItemModel.get(str(pk))
        except FoodItemModel.DoesNotExist:
            return Response({'error': 'Food item not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.get_serializer(item)
        return Response(serializer.data)

    def update(self, request, *args, **kwargs):
        pk = kwargs.get('pk')
        try:
            instance = FoodItemModel.get(str(pk))
        except FoodItemModel.DoesNotExist:
            return Response({'error': 'Food item not found.'}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        if instance.posted_by_id != str(user.id):
            raise PermissionDenied("You are not allowed to edit this listing.")

        if instance.status != "AVAILABLE":
            raise ValidationError({"status": "You cannot edit a listing that has already been claimed or received."})

        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            "message": "Food listing updated successfully.",
            "data": serializer.data
        }, status=status.HTTP_200_OK)

    def destroy(self, request, *args, **kwargs):
        pk = kwargs.get('pk')
        try:
            instance = FoodItemModel.get(str(pk))
        except FoodItemModel.DoesNotExist:
            return Response({'error': 'Food item not found.'}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        if instance.posted_by_id != str(user.id):
            raise PermissionDenied("You are not allowed to delete this listing.")

        if instance.status != "AVAILABLE":
            raise ValidationError({"status": "You cannot delete a listing that has already been claimed or received."})

        instance.delete()
        return Response({"message": "Food listing deleted successfully."}, status=status.HTTP_204_NO_CONTENT)


# ----------------------------------------------------
# 🚀 ClaimViewSet (DynamoDB)
# ----------------------------------------------------
class ClaimViewSet(viewsets.ModelViewSet):
    serializer_class = ClaimSerializer
    http_method_names = ['get', 'post', 'head', 'options']

    def get_queryset(self):
        user = self.request.user
        claims = []

        for claim in ClaimModel.scan():
            if user.user_type == CustomUser.UserType.ADMIN:
                claims.append(claim)
            elif user.user_type == CustomUser.UserType.ORGANIZATION:
                # Vendor can see claims for their own items
                try:
                    food = FoodItemModel.get(claim.food_item_id)
                    if food.posted_by_id == str(user.id):
                        claims.append(claim)
                except Exception:
                    continue
            else:
                if claim.claimed_by_id == str(user.id):
                    claims.append(claim)

        claims.sort(key=lambda x: x.claimed_at, reverse=True)
        return claims

    def get_permissions(self):
        if self.action == 'create':
            self.permission_classes = [permissions.IsAuthenticated]
        elif self.action in ['confirm_pickup', 'confirm_claim', 'cancel_claim']:
            self.permission_classes = [IsVendorUser]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        """Serializer handles all claim creation logic."""
        serializer.save(claimed_by=self.request.user)

    # -------------------------------
    # Vendor Actions
    # -------------------------------

    @action(detail=True, methods=['post'], permission_classes=[IsVendorUser])
    def confirm_claim(self, request, pk=None):
        try:
            claim = ClaimModel.get(str(pk))
        except ClaimModel.DoesNotExist:
            return Response({'error': 'Claim not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            food_item = FoodItemModel.get(claim.food_item_id)
        except FoodItemModel.DoesNotExist:
            return Response({'error': 'Linked food item not found.'}, status=status.HTTP_404_NOT_FOUND)

        if food_item.posted_by_id != str(request.user.id):
            return Response({'error': 'Not authorized to manage this claim.'}, status=status.HTTP_403_FORBIDDEN)

        if claim.status != "PENDING":
            return Response({'error': f'Claim status is already {claim.status}.'}, status=status.HTTP_400_BAD_REQUEST)

        if float(claim.total_price) > 0 and not claim.is_paid:
            claim.is_paid = True

        claim.status = "CONFIRMED"
        claim.save()
        return Response({'status': 'Claim confirmed and ready for pickup.'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[IsVendorUser], url_path='confirm-pickup')
    def confirm_pickup(self, request, pk=None):
        receipt_code = request.data.get('receipt_code')

        try:
            claim = ClaimModel.get(str(pk))
        except ClaimModel.DoesNotExist:
            return Response({'error': 'Claim not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            food_item = FoodItemModel.get(claim.food_item_id)
        except FoodItemModel.DoesNotExist:
            return Response({'error': 'Linked food item not found.'}, status=status.HTTP_404_NOT_FOUND)

        if food_item.posted_by_id != str(request.user.id):
            return Response({'error': 'Not authorized to manage this claim.'}, status=status.HTTP_403_FORBIDDEN)

        if str(claim.receipt_code) != str(receipt_code):
            return Response({'error': 'Invalid receipt code provided.'}, status=status.HTTP_400_BAD_REQUEST)

        if claim.status not in ["PENDING", "CONFIRMED"]:
            return Response({'error': f'Claim status must be PENDING or CONFIRMED to verify pickup.'},
                            status=status.HTTP_400_BAD_REQUEST)

        # ✅ Fixed timezone-safe datetime
        claim.status = "RECEIVED"
        claim.received_at = datetime.now(timezone.utc)
        claim.save()

        food_item.status = "RECEIVED"
        food_item.save()

        return Response({'status': 'Item pickup successfully verified. Transaction complete.'},
                        status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[IsVendorUser])
    def cancel_claim(self, request, pk=None):
        try:
            claim = ClaimModel.get(str(pk))
        except ClaimModel.DoesNotExist:
            return Response({'error': 'Claim not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            food_item = FoodItemModel.get(claim.food_item_id)
        except FoodItemModel.DoesNotExist:
            return Response({'error': 'Linked food item not found.'}, status=status.HTTP_404_NOT_FOUND)

        if food_item.posted_by_id != str(request.user.id):
            return Response({'error': 'Not authorized to manage this claim.'}, status=status.HTTP_403_FORBIDDEN)

        if claim.status == "RECEIVED":
            return Response({'error': 'Cannot cancel an item that has already been received.'},
                            status=status.HTTP_400_BAD_REQUEST)

        claim.status = "CANCELLED"
        claim.save()

        food_item.status = "AVAILABLE"
        food_item.save()

        return Response({'status': 'Claim cancelled, item relisted.'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['get'], permission_classes=[permissions.IsAuthenticated], url_path='food-details')
    def food_details(self, request, pk=None):
        try:
            claim = ClaimModel.get(str(pk))
        except ClaimModel.DoesNotExist:
            return Response({'error': 'Claim not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            food_item = FoodItemModel.get(claim.food_item_id)
        except FoodItemModel.DoesNotExist:
            return Response({'error': 'Linked food item not found.'}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        if not (food_item.posted_by_id == str(user.id) or claim.claimed_by_id == str(user.id)):
            return Response({"error": "You are not authorized to view this food item."},
                            status=status.HTTP_403_FORBIDDEN)

        serializer = FoodItemSerializer(food_item, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    def retrieve(self, request, *args, **kwargs):
        pk = kwargs.get("pk")
        try:
            claim = ClaimModel.get(str(pk))
        except ClaimModel.DoesNotExist:
            return Response({"error": "Claim not found."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": f"Error retrieving claim: {e}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        serializer = self.get_serializer(claim)
        return Response(serializer.data)

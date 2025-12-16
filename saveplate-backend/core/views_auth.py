# core/views_auth.py
from rest_framework import status, generics, permissions, viewsets
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.views import APIView
from django.contrib.auth import authenticate
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework.decorators import action

import boto3
from decouple import config
from botocore.exceptions import ClientError
from .serializers import UserCreateSerializer
from django.contrib.auth.hashers import make_password
from core.models import CustomUser
from core.serializers import  FoodItemSerializer
from .serializers import (
    UserSerializer,
    VendorProfileSerializer,
    NGOProfileSerializer,
    ConsumerProfileSerializer,
    AdminProfileSerializer,
)
from core.dynamo_models import FoodItemModel as FoodItem
CustomUser = get_user_model()



def subscribe_user_to_sns(email):

    AWS_ACCESS_KEY = config('AWS_ACCESS_KEY_ID', default=None)
    AWS_SECRET_KEY = config('AWS_SECRET_ACCESS_KEY', default=None)
    AWS_SESSION_TOKEN = config('AWS_SESSION_TOKEN', default=None)
    AWS_REGION = config('AWS_S3_REGION_NAME', default='us-east-1')
    AWS_SNS_TOPIC_ARN = config('AWS_SNS_TOPIC_ARN', default=None)

    try:
        sns_client = boto3.client(
            'sns',
            aws_access_key_id=AWS_ACCESS_KEY,
            aws_secret_access_key=AWS_SECRET_KEY,
            aws_session_token=AWS_SESSION_TOKEN,
            region_name=AWS_REGION
        )

        if not AWS_SNS_TOPIC_ARN:
            print("⚠️ Missing SNS topic ARN in environment.")
            return None

        # Subscribe user's email to the SNS topic
        response = sns_client.subscribe(
            TopicArn=AWS_SNS_TOPIC_ARN,
            Protocol='email',
            Endpoint=email,
            ReturnSubscriptionArn=False
        )

        print(f"✅ SNS subscription initiated for {email}")
        return response

    except ClientError as e:
        print(f"❌ SNS subscription failed for {email}: {e}")
        return None
    except Exception as e:
        print(f"⚠️ Unexpected error in SNS subscription: {e}")
        return None


class RegisterView(generics.CreateAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = UserCreateSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # 📨 Automatically subscribe to SNS topic after registration
        if user.email:
            subscribe_user_to_sns(user.email)

        return Response({
            "message": "Registration successful! Please check your email to confirm SNS notifications.",
            "user": UserSerializer(user, context={"request": request}).data
        }, status=status.HTTP_201_CREATED)

# -------------------------------
# Login View (Improved)
# -------------------------------
class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"error": "Username and password required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if user exists
        user_obj = CustomUser.objects.filter(username=username).first()
        if not user_obj:
            return Response(
                {"error": "No account found with this username."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Authenticate user
        user = authenticate(request, username=username, password=password)
        if not user:
            return Response(
                {"error": "Incorrect password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # ✅ Skip approval check for admin/superuser
        if not user.is_superuser and (not user.is_active or not getattr(user, "is_approved", True)):
            return Response(
                {"error": "Your account is pending admin approval."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Generate token
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            "token": token.key,
            "user": UserSerializer(user, context={"request": request}).data
        }, status=status.HTTP_200_OK)

# -------------------------------
# Logout View
# -------------------------------
class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()
        return Response({"detail": "Logged out successfully."}, status=status.HTTP_200_OK)


# -------------------------------
# Current User Info
# -------------------------------
class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class UpdateProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def put(self, request):
        user = request.user
        data = request.data.copy()

        # Update basic user fields
        for field in ["email", "username", "phone_number"]:
            if field in data:
                setattr(user, field, data[field])
        user.save()

        # Detect and update related profile
        if user.user_type == CustomUser.UserType.ORGANIZATION:
            profile = getattr(user, "vendorprofile", None)
            serializer_class = VendorProfileSerializer
        elif user.user_type == CustomUser.UserType.NGO:
            profile = getattr(user, "ngoprofile", None)
            serializer_class = NGOProfileSerializer
        elif user.user_type == CustomUser.UserType.INDIVIDUAL:
            profile = getattr(user, "consumerprofile", None)
            serializer_class = ConsumerProfileSerializer
        elif user.user_type == CustomUser.UserType.ADMIN:
            profile = getattr(user, "adminprofile", None)
            serializer_class = AdminProfileSerializer
        else:
            return Response({"error": "Invalid user type."}, status=status.HTTP_400_BAD_REQUEST)

        if profile is None:
            return Response({"error": "Profile not found."}, status=status.HTTP_404_NOT_FOUND)

        # Update profile
        serializer = serializer_class(profile, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "user": UserSerializer(user, context={"request": request}).data,
                "profile": serializer.data,
                "message": "Profile updated successfully.",
            },
            status=status.HTTP_200_OK,
        )


class AdminUserApprovalViewSet(viewsets.ViewSet):
    """
    Allows admins to:
    - View all pending users
    - See details of a specific user
    - Approve or reject users
    """
    permission_classes = [permissions.IsAdminUser]

    # ✅ List all users who are pending approval
    @action(detail=False, methods=["get"], url_path="pending-users")
    def pending_users(self, request):
        pending_users = CustomUser.objects.filter(is_active=False, is_approved=False)
        serializer = UserSerializer(pending_users, many=True, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    # ✅ Approve a user
    @action(detail=True, methods=["post"], url_path="approve")
    def approve_user(self, request, pk=None):
        user = get_object_or_404(CustomUser, pk=pk)

        if user.is_approved or user.is_active:
            return Response(
                {"detail": "User is already approved."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.is_approved = True
        user.is_active = True
        user.save()

        return Response(
            {"detail": f"✅ User '{user.username}' approved successfully."},
            status=status.HTTP_200_OK,
        )

    # ✅ Reject a user
    @action(detail=True, methods=["post"], url_path="reject")
    def reject_user(self, request, pk=None):
        user = get_object_or_404(CustomUser, pk=pk)

        if user.is_active or user.is_approved:
            return Response(
                {"detail": "Cannot reject an already approved user."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        username = user.username
        user.delete()

        return Response(
            {"detail": f"❌ User '{username}' has been rejected and removed."},
            status=status.HTTP_200_OK,
        )
    # ✅ GET /api/v1/admin/users/
    @action(detail=False, methods=["get"], url_path="users")
    def list_users(self, request):
        users = CustomUser.objects.all().order_by("id")
        serializer = UserSerializer(users, many=True, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    # ✅ POST /api/v1/admin/edit-password/<id>/
    @action(detail=True, methods=["post"], url_path="edit-password")
    def edit_password(self, request, pk=None):
        user = get_object_or_404(CustomUser, pk=pk)
        password = request.data.get("password")

        if not password:
            return Response({"detail": "Password is required."}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(password)
        user.save()

        return Response(
            {"detail": f"✅ Password for '{user.username}' updated successfully."},
            status=status.HTTP_200_OK
        )

    # ✅ GET /api/v1/admin/fooditems/

    @action(detail=False, methods=["get"], url_path="fooditems")
    def list_fooditems(self, request):
        # Get all items from DynamoDB
        food_items = list(FoodItem.scan())
        serializer = FoodItemSerializer(food_items, many=True, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["get"], url_path="user-detail")
    def user_detail(self, request, pk=None):
        user = get_object_or_404(CustomUser, pk=pk)
        serializer = UserSerializer(user, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    # ✅ 3. Update user or their profile (depending on type)
    @action(detail=True, methods=["put"], url_path="update-user")
    def update_user(self, request, pk=None):
        user = get_object_or_404(CustomUser, pk=pk)
        user_data = request.data.get("user", {})
        profile_data = request.data.get("profile", {})

        # --- Update base user fields ---
        for field in ["email", "username", "phone_number"]:
            if field in user_data:
                setattr(user, field, user_data[field])

        user.save()

        # --- Update profile based on user_type ---
        if user.user_type == CustomUser.UserType.ORGANIZATION:
            profile = getattr(user, "vendorprofile", None)
            if profile:
                serializer = VendorProfileSerializer(profile, data=profile_data, partial=True)
            else:
                serializer = VendorProfileSerializer(data=profile_data)
        elif user.user_type == CustomUser.UserType.NGO:
            profile = getattr(user, "ngoprofile", None)
            if profile:
                serializer = NGOProfileSerializer(profile, data=profile_data, partial=True)
            else:
                serializer = NGOProfileSerializer(data=profile_data)
        elif user.user_type == CustomUser.UserType.INDIVIDUAL:
            profile = getattr(user, "consumerprofile", None)
            if profile:
                serializer = ConsumerProfileSerializer(profile, data=profile_data, partial=True)
            else:
                serializer = ConsumerProfileSerializer(data=profile_data)
        elif user.user_type == CustomUser.UserType.ADMIN:
            profile = getattr(user, "adminprofile", None)
            if profile:
                serializer = AdminProfileSerializer(profile, data=profile_data, partial=True)
            else:
                serializer = AdminProfileSerializer(data=profile_data)
        else:
            return Response({"detail": "Invalid user type."}, status=status.HTTP_400_BAD_REQUEST)

        if serializer.is_valid():
            serializer.save(user=user)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        return Response(
            {"detail": f"✅ User '{user.username}' updated successfully."},
            status=status.HTTP_200_OK,
        )
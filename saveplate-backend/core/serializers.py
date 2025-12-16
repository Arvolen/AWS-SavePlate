from rest_framework import serializers
from django.utils import timezone
from datetime import date, datetime
from .models import (
    CustomUser, FoodItem, Claim,
    VendorProfile, NGOProfile, ConsumerProfile, AdminProfile
)
from decimal import Decimal
from .dynamo_models import FoodItemModel, ClaimModel
# -------------------------
# Profile Serializers
# -------------------------
class VendorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorProfile
        exclude = ['user']


class NGOProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = NGOProfile
        exclude = ['user']


class ConsumerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConsumerProfile
        exclude = ['user', 'last_quota_reset']
        read_only_fields = ['free_quota_remaining']


class AdminProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdminProfile
        exclude = ['user']


class UserCreateSerializer(serializers.ModelSerializer):
    """
    Custom user registration serializer that supports nested profile data.
    Performs full validation before creating user and profile.
    """
    profile_data = serializers.JSONField(write_only=True, required=False)
    re_password = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = (
            'id', 'email', 'username', 'password', 're_password',
            'user_type', 'phone_number', 'profile_data'
        )
        extra_kwargs = {'password': {'write_only': True}}

    def validate(self, data):
        # -------------------------------
        # Password check
        # -------------------------------
        if data.get('password') != data.get('re_password'):
            raise serializers.ValidationError({"password": "Passwords do not match."})

        user_type = data.get('user_type')
        profile_data = data.get('profile_data', {})

        # -------------------------------
        # Validate required fields by type
        # -------------------------------
        if user_type == CustomUser.UserType.ORGANIZATION:
            required = ['organization_name', 'business_registration_number', 'location_address']
            for field in required:
                if not profile_data.get(field):
                    raise serializers.ValidationError({field: f"This field is required for vendors."})

            # Check duplicates
            if VendorProfile.objects.filter(business_registration_number=profile_data.get('business_registration_number')).exists():
                raise serializers.ValidationError({"business_registration_number": "This business registration number is already used."})

        elif user_type == CustomUser.UserType.NGO:
            required = ['organization_name', 'registration_number', 'focus_area']
            for field in required:
                if not profile_data.get(field):
                    raise serializers.ValidationError({field: f"This field is required for NGOs."})

            if NGOProfile.objects.filter(registration_number=profile_data.get('registration_number')).exists():
                raise serializers.ValidationError({"registration_number": "This registration number is already used."})

        elif user_type == CustomUser.UserType.INDIVIDUAL:
            required = ['national_id_number']
            for field in required:
                if not profile_data.get(field):
                    raise serializers.ValidationError({field: f"This field is required for consumers."})

            if ConsumerProfile.objects.filter(national_id_number=profile_data.get('national_id_number')).exists():
                raise serializers.ValidationError({"national_id_number": "This national ID number is already used."})

        elif user_type == CustomUser.UserType.ADMIN:
            pass  # Admin has no required profile fields

        else:
            raise serializers.ValidationError({"user_type": "Invalid user type."})

        return data

    def create(self, validated_data):
        """
        Only called after all validation passes.
        """
        profile_data = validated_data.pop('profile_data', {})
        validated_data.pop('re_password', None)
        user_type = validated_data.get('user_type', CustomUser.UserType.INDIVIDUAL)

        # Create user (only now)
        user = CustomUser.objects.create_user(**validated_data)
        user.is_approved = False
        user.is_active = False
        user.is_verified = False
        user.save()

        # -------------------------------
        # Create corresponding profile
        # -------------------------------
        if user_type == CustomUser.UserType.ORGANIZATION:
            VendorProfile.objects.create(user=user, **profile_data)

        elif user_type == CustomUser.UserType.NGO:
            NGOProfile.objects.create(user=user, **profile_data)

        elif user_type == CustomUser.UserType.INDIVIDUAL:
            ConsumerProfile.objects.create(user=user, **profile_data)

        elif user_type == CustomUser.UserType.ADMIN:
            AdminProfile.objects.create(user=user, **profile_data)
            user.is_staff = True
            user.is_superuser = True
            user.is_active = True
            user.is_verified = True
            user.is_approved = True
            user.save()

        return user



class UserSerializer(serializers.ModelSerializer):
    vendor_profile = VendorProfileSerializer(source='vendorprofile', read_only=True)
    ngo_profile = NGOProfileSerializer(source='ngoprofile', read_only=True)
    consumer_profile = ConsumerProfileSerializer(source='consumerprofile', read_only=True)
    admin_profile = AdminProfileSerializer(source='adminprofile', read_only=True)

    class Meta:
        model = CustomUser
        fields = (
            'id', 'email', 'username', 'user_type', 'phone_number',
            'is_approved',
            'vendor_profile', 'ngo_profile', 'consumer_profile', 'admin_profile'
        )
        read_only_fields = ('email', 'username', 'user_type', 'is_approved')


class UserMiniSerializer(serializers.ModelSerializer):
    """Minimal serializer for displaying user/vendor info in FoodItem/Claim."""
    organization_name = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'user_type', 'organization_name']

    def get_organization_name(self, obj):
        if obj.user_type == CustomUser.UserType.ORGANIZATION:
            try:
                return obj.vendorprofile.organization_name
            except VendorProfile.DoesNotExist:
                return None
        elif obj.user_type == CustomUser.UserType.NGO:
            try:
                return obj.ngoprofile.organization_name
            except NGOProfile.DoesNotExist:
                return None
        elif obj.user_type == CustomUser.UserType.ADMIN:
            return "System Administrator"
        return obj.username


# -------------------------
# Food Item Serializers
# -------------------------
class FoodItemSerializer(serializers.Serializer):
    id = serializers.CharField(required=False)
    name = serializers.CharField()
    description = serializers.CharField(allow_blank=True)
    price = serializers.FloatField(required=False)
    quantity = serializers.IntegerField(required=False)
    location_address = serializers.CharField(allow_blank=True)
    expiry_date = serializers.DateField(required=False)
    giveaway_reason = serializers.CharField(required=False)
    posted_by_id = serializers.CharField(required=False, allow_null=True)
    image = serializers.CharField(required=False, allow_blank=True)
    created_at = serializers.DateTimeField(required=False)
    updated_at = serializers.DateTimeField(required=False)
    status = serializers.CharField(required=False)

    def _safe_value(self, value):
        """Convert values into JSON-safe types before saving."""
        if isinstance(value, Decimal):
            return float(value)
        if isinstance(value, (date, datetime)):
            return str(value)
        return value

    def to_representation(self, instance):
        """Convert DynamoDB item to JSON-safe dict."""
        if isinstance(instance, FoodItemModel):
            def safe_float(v):
                return float(v) if isinstance(v, Decimal) else v

            data = {
                "id": str(instance.id),
                "name": instance.name,
                "description": instance.description,
                "quantity": safe_float(instance.quantity),
                "location_address": instance.location_address,
                "expiry_date": str(instance.expiry_date),
                "price": safe_float(instance.price),
                "giveaway_reason": getattr(instance, "giveaway_reason", "SURPLUS"),
                "is_free_due_to_expiry": getattr(instance, "is_free_due_to_expiry", lambda: False)(),
                "image": getattr(instance, "image_url", None),
                "posted_by": UserMiniSerializer(
                    CustomUser.objects.get(id=instance.posted_by_id)
                ).data if getattr(instance, "posted_by_id", None) else None,
                "status": getattr(instance, "status", "AVAILABLE"),
                "created_at": str(getattr(instance, "created_at", None)),
            }
            return data
        return super().to_representation(instance)

    def create(self, validated_data):
        """Create a new FoodItem record in DynamoDB."""
        user = self.context['request'].user

        # Convert to JSON-safe values before saving
        safe_data = {k: self._safe_value(v) for k, v in validated_data.items()}


        food_item = FoodItemModel(
            name=safe_data['name'],
            description=safe_data.get('description', ''),
            quantity=int(safe_data.get('quantity', 0)),
            location_address=safe_data['location_address'],
            expiry_date=safe_data.get('expiry_date'),
            price=float(safe_data.get('price', 0)),
            giveaway_reason=safe_data.get('giveaway_reason', 'SURPLUS'),
            posted_by_id=str(user.id),
            image_url=safe_data.get('image'),
            status="AVAILABLE"
        )
        from decouple import config

        food_item.save()

        return food_item

    def update(self, instance, validated_data):
        """Update a DynamoDB record safely (convert date/Decimal before saving)."""
        for attr, value in validated_data.items():
            setattr(instance, attr, self._safe_value(value))
        instance.save()
        return instance

    def validate(self, data):
        """Ensure expired items are free."""
        expiry_date = data.get('expiry_date')
        price = data.get('price', 0)

        if expiry_date and isinstance(expiry_date, date) and expiry_date < date.today():
            if price and price > 0:
                raise serializers.ValidationError({
                    "price": "Expired food items must be listed for free (price must be 0)."
                })
        return data

class FoodItemMiniSerializer(serializers.Serializer):
    """Minimal serializer to show item details inside a claim."""
    id = serializers.CharField()
    name = serializers.CharField()
    quantity = serializers.CharField()
    price = serializers.DecimalField(max_digits=6, decimal_places=2)
    giveaway_reason = serializers.CharField()


# -------------------------
# Claim Serializers (DynamoDB)
# -------------------------
class ClaimSerializer(serializers.Serializer):
    id = serializers.CharField(read_only=True)
    claimed_by = UserMiniSerializer(read_only=True)
    food_item = FoodItemMiniSerializer(read_only=True)
    food_item_id = serializers.CharField(write_only=True)

    receipt_code = serializers.CharField(read_only=True)
    is_paid = serializers.BooleanField(read_only=True)
    total_price = serializers.DecimalField(max_digits=6, decimal_places=2, read_only=True)
    status = serializers.CharField(read_only=True)
    claimed_at = serializers.DateTimeField(read_only=True)
    received_at = serializers.DateTimeField(required=False, allow_null=True)

    def validate_food_item_id(self, food_item_id):
        """Ensure the food item exists and is available."""
        try:
            food_item = FoodItemModel.get(str(food_item_id))
        except FoodItemModel.DoesNotExist:
            raise serializers.ValidationError("Food item not found.")

        if food_item.status != "AVAILABLE":
            raise serializers.ValidationError("This item is already claimed or unavailable.")

        self.context['food_item'] = food_item
        return food_item_id

    def validate(self, data):
        """Validate quotas for free items (Consumers & NGOs)."""
        food_item = self.context.get('food_item')
        user = self.context['request'].user

        if food_item.price == 0:
            if user.user_type == CustomUser.UserType.INDIVIDUAL:
                try:
                    consumer_profile = user.consumerprofile
                except ConsumerProfile.DoesNotExist:
                    raise serializers.ValidationError("Consumer profile data missing.")

                if consumer_profile.free_quota_remaining <= 0:
                    raise serializers.ValidationError("Your weekly free item quota has been exceeded.")

            elif user.user_type == CustomUser.UserType.NGO:
                try:
                    ngo_profile = user.ngoprofile
                except NGOProfile.DoesNotExist:
                    raise serializers.ValidationError("NGO profile data missing.")

                if ngo_profile.free_quota_remaining <= 0:
                    raise serializers.ValidationError("Your NGO's free item quota has been exceeded.")
        return data

    def create(self, validated_data):
        """Handles claim creation and quota deduction for Consumers & NGOs."""
        food_item = self.context['food_item']
        user = self.context['request'].user

        # Deduct quota if applicable (free items only)
        if float(food_item.price) == 0:
            if user.user_type == CustomUser.UserType.INDIVIDUAL:
                consumer_profile = user.consumerprofile
                consumer_profile.free_quota_remaining -= 1
                consumer_profile.save()

            elif user.user_type == CustomUser.UserType.NGO:
                ngo_profile = user.ngoprofile
                if not hasattr(ngo_profile, 'free_quota_remaining'):
                    ngo_profile.free_quota_remaining = 8
                ngo_profile.free_quota_remaining -= 1
                ngo_profile.save()

        # Mark the food as claimed
        food_item.status = "CLAIMED"
        food_item.save()

        # Create claim record in DynamoDB
        is_paid = float(food_item.price) > 0
        claim = ClaimModel(
            food_item_id=food_item.id,
            claimed_by_id=str(user.id),
            total_price=float(food_item.price),
            is_paid=is_paid,
        )
        claim.save()
        return claim

    def to_representation(self, instance):
        """Return readable claim data for the frontend."""
        rep = super().to_representation(instance)

        # Add food item details
        try:
            food_item = FoodItemModel.get(instance.food_item_id)
            rep['food_item'] = FoodItemMiniSerializer(food_item).data
            rep['food_item_id'] = str(food_item.id)
        except Exception:
            rep['food_item'] = None
            rep['food_item_id'] = instance.food_item_id

        # Add user info
        try:
            claimed_by = CustomUser.objects.get(id=instance.claimed_by_id)
            rep['claimed_by'] = UserMiniSerializer(claimed_by).data
        except CustomUser.DoesNotExist:
            rep['claimed_by'] = None

        return rep
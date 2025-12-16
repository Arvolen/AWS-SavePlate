
from datetime import date
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.conf import settings
import uuid


def generate_receipt_code():
    return uuid.uuid4().hex[:8].upper()


class CustomUser(AbstractUser):
    class UserType(models.TextChoices):
        ORGANIZATION = 'ORG', 'Vendor Organization'
        NGO = 'NGO', 'Non-Governmental Organization'
        INDIVIDUAL = 'IND', 'Individual Consumer'
        ADMIN = 'ADM', 'System Administrator'

    user_type = models.CharField(max_length=3, choices=UserType.choices, default=UserType.INDIVIDUAL)
    phone_number = models.CharField(max_length=20, blank=True, null=True)

    # ✅ Admin approval system
    is_approved = models.BooleanField(default=False, help_text="Admin must approve before access is granted.")

    @property
    def is_admin(self):
        return self.user_type == self.UserType.ADMIN

    def __str__(self):
        return self.username


# --------------------------
# Vendor Profile
# --------------------------
class VendorProfile(models.Model):
    class VendorCategory(models.TextChoices):
        RESTAURANT = 'RESTAURANT', 'Restaurant'
        SUPERMARKET = 'SUPERMARKET', 'Supermarket'
        INDEPENDENT_VENDOR = 'VENDOR', 'Independent Vendor'

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, primary_key=True)
    organization_name = models.CharField(max_length=255, unique=True)
    category = models.CharField(max_length=20, choices=VendorCategory.choices, default=VendorCategory.RESTAURANT)
    location_address = models.TextField(help_text="Primary business address for pickup.")

    # ✅ Vendor Identification
    business_registration_number = models.CharField(
        max_length=100,
        unique=True,
        help_text="Official business registration or license number."
    )

    tax_id = models.CharField(max_length=50, blank=True, null=True, unique=True)

    def __str__(self):
        return f"Vendor: {self.organization_name}"


# --------------------------
# NGO Profile
# --------------------------
class NGOProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, primary_key=True)
    organization_name = models.CharField(max_length=255, unique=True)
    registration_number = models.CharField(max_length=50, unique=True,
                                           help_text="Official Charity/NGO registration number.")
    focus_area = models.CharField(max_length=100, help_text="e.g., Homelessness, Children, Elderly.")
    verification_document = models.FileField(upload_to='ngo_verifications/', blank=True, null=True,
                                             help_text="Upload proof of registration or government approval.")
    free_quota_remaining = models.IntegerField(default=8)
    last_quota_reset = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"NGO: {self.organization_name}"


# --------------------------
# Consumer Profile
# --------------------------
class ConsumerProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, primary_key=True)
    address = models.TextField(blank=True, null=True)
    free_quota_remaining = models.IntegerField(default=3)
    last_quota_reset = models.DateField(auto_now_add=True)

    # ✅ Consumer Identification
    national_id_number = models.CharField(
        max_length=20,
        unique=True,
        help_text="National ID card number (e.g., KTP)."
    )

    def __str__(self):
        return f"Consumer: {self.user.username}"


# --------------------------
# Admin Profile
# --------------------------
class AdminProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, primary_key=True)
    department = models.CharField(max_length=100, default='System Management')

    # ✅ Admin Identification
    staff_id = models.CharField(max_length=50, unique=True, help_text="Internal staff or admin identification code.")

    def __str__(self):
        return f"Admin: {self.user.username}"



class FoodItem(models.Model):
    class StatusChoices(models.TextChoices):
        AVAILABLE = 'AVAILABLE', 'Available for Claim'
        CLAIMED = 'CLAIMED', 'Claimed/Reserved'
        RECEIVED = 'RECEIVED', 'Received by User'  # Final status after pickup
        EXPIRED = 'EXPIRED', 'Expired/Unlisted'


    class GiveawayReason(models.TextChoices):
        SURPLUS = 'SURPLUS', 'Surplus Stock'
        NEAR_EXPIRY = 'NEAR_EXPIRY', 'Near Expiry Date'
        BAD_CONDITION = 'BAD_CONDITION', 'Cosmetic/Minor Condition Issue'
        OTHER = 'OTHER', 'Other Reason'

    name = models.CharField(max_length=200)
    description = models.TextField()
    quantity = models.CharField(max_length=100)  # e.g., "10 loaves", "5 kg", "3 boxes"
    location_address = models.TextField(
        help_text="Pickup address (defaults to Vendor's primary address but can be overridden)."
    )
    expiry_date = models.DateField()
    image = models.ImageField(upload_to='food_images/')

    # Pricing and reason fields
    price = models.DecimalField(max_digits=6, decimal_places=2, default=0.00,
                                help_text="Set by vendor. Must be 0 if expired.")
    giveaway_reason = models.CharField(max_length=20, choices=GiveawayReason.choices,
                                       default=GiveawayReason.SURPLUS)

    # Relationship to the Vendor (CustomUser)
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='food_listings'
    )

    status = models.CharField(max_length=10, choices=StatusChoices.choices,
                              default=StatusChoices.AVAILABLE)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def is_free_due_to_expiry(self):
        """Property to check if the item is past its expiration date."""
        return self.expiry_date < date.today()

    def __str__(self):
        return self.name

class Claim(models.Model):
    class StatusChoices(models.TextChoices):
        PENDING = 'PENDING', 'Pending Pickup'  # Claim made, awaiting collection
        CONFIRMED = 'CONFIRMED', 'Confirmed/Paid'  # Payment/Confirmation is done
        RECEIVED = 'RECEIVED', 'Received by User'  # Final pickup complete (Vendor confirmation)
        CANCELLED = 'CANCELLED', 'Cancelled'  # Claim was cancelled

    food_item = models.ForeignKey(
        'FoodItem',
        on_delete=models.CASCADE,
        related_name='claims'
    )
    claimed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='claims_made'
    )

    # Transaction/Receipt fields
    total_price = models.DecimalField(max_digits=6, decimal_places=2,
                                      help_text="The price recorded at the time of claim.")
    is_paid = models.BooleanField(default=False,
                                  help_text="True if item required payment and payment is complete.")

    receipt_code = models.CharField(
        max_length=12,
        unique=True,
        default=generate_receipt_code,
        editable=False
    )

    status = models.CharField(max_length=10, choices=StatusChoices.choices,
                              default=StatusChoices.PENDING)
    claimed_at = models.DateTimeField(auto_now_add=True)
    received_at = models.DateTimeField(null=True, blank=True,
                                       help_text="Timestamp when the item was physically picked up.")

    def __str__(self):
        return f'{self.claimed_by.username} claimed {self.food_item.name} (Status: {self.get_status_display()})'
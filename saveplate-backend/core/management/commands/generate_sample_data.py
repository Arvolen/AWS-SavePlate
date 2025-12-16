from django.core.management.base import BaseCommand
from django.utils import timezone
from faker import Faker
from datetime import timedelta, date
import random

from core.models import (
    CustomUser,
    VendorProfile,
    NGOProfile,
    ConsumerProfile,
    AdminProfile,
    FoodItem,
    Claim,
)

fake = Faker()

class Command(BaseCommand):
    help = "Generate sample data for all models (users, profiles, food items, and claims)."

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING("🌱 Generating sample data..."))

        # --- Clear old sample data (optional) ---
        Claim.objects.all().delete()
        FoodItem.objects.all().delete()
        VendorProfile.objects.all().delete()
        NGOProfile.objects.all().delete()
        ConsumerProfile.objects.all().delete()
        AdminProfile.objects.all().delete()
        CustomUser.objects.exclude(is_superuser=True).delete()

        # --- Create users for each role ---
        vendors = []
        ngos = []
        consumers = []

        # Vendor Organizations
        for i in range(3):
            user = CustomUser.objects.create_user(
                username=f"vendor{i+1}",
                email=f"vendor{i+1}@mail.com",
                password="password123",
                user_type=CustomUser.UserType.ORGANIZATION,
                phone_number=fake.phone_number(),
                is_approved=True,
                is_active=True,
            )
            VendorProfile.objects.create(
                user=user,
                organization_name=fake.company(),
                category=random.choice([c[0] for c in VendorProfile.VendorCategory.choices]),
                location_address=fake.address(),
                business_registration_number=f"BRN-{random.randint(1000,9999)}",
                tax_id=f"TAX-{random.randint(1000,9999)}",
            )
            vendors.append(user)

        # NGOs
        for i in range(3):
            user = CustomUser.objects.create_user(
                username=f"ngo{i+1}",
                email=f"ngo{i+1}@mail.com",
                password="password123",
                user_type=CustomUser.UserType.NGO,
                phone_number=fake.phone_number(),
                is_approved=True,
                is_active=True,
            )
            NGOProfile.objects.create(
                user=user,
                organization_name=fake.company(),
                registration_number=f"NGO-{random.randint(1000,9999)}",
                focus_area=random.choice(["Children", "Homeless", "Elderly", "Environment"]),
            )
            ngos.append(user)

        # Consumers
        for i in range(5):
            user = CustomUser.objects.create_user(
                username=f"consumer{i+1}",
                email=f"consumer{i+1}@mail.com",
                password="password123",
                user_type=CustomUser.UserType.INDIVIDUAL,
                phone_number=fake.phone_number(),
                is_approved=True,
                is_active=True,
            )
            ConsumerProfile.objects.create(
                user=user,
                address=fake.address(),
                national_id_number=f"NID-{random.randint(10000,99999)}",
                free_quota_remaining=random.randint(0, 3),
            )
            consumers.append(user)

        # Admin
        # admin_user = CustomUser.objects.create_superuser(
        #     username="admin",
        #     email="admin@mail.com",
        #     password="admin123",
        #     user_type=CustomUser.UserType.ADMIN,
        #     phone_number=fake.phone_number(),
        #     is_approved=True,
        # )
        # AdminProfile.objects.create(
        #     user=admin_user,
        #     department="System Management",
        #     staff_id="ADM-001",
        # )

        # --- Create Food Items ---
        food_items = []
        for i in range(10):
            vendor = random.choice(vendors)
            item = FoodItem.objects.create(
                name=fake.word().capitalize() + " " + random.choice(["Soup", "Salad", "Bread", "Rice", "Stew"]),
                description=fake.text(max_nb_chars=100),
                quantity=f"{random.randint(1, 10)} kg",
                location_address=vendor.vendorprofile.location_address,
                expiry_date=date.today() + timedelta(days=random.randint(1, 10)),
                price=random.choice([0, 5, 10]),
                giveaway_reason=random.choice([c[0] for c in FoodItem.GiveawayReason.choices]),
                posted_by=vendor,
                status=FoodItem.StatusChoices.AVAILABLE,
            )
            food_items.append(item)

        # --- Create Claims ---
        for i in range(8):
            food_item = random.choice(food_items)
            if food_item.status == FoodItem.StatusChoices.AVAILABLE:
                claimant = random.choice(ngos + consumers)
                claim = Claim.objects.create(
                    food_item=food_item,
                    claimed_by=claimant,
                    total_price=food_item.price,
                    is_paid=food_item.price > 0,
                    status=random.choice([Claim.StatusChoices.PENDING, Claim.StatusChoices.CONFIRMED]),
                )
                food_item.status = FoodItem.StatusChoices.CLAIMED
                food_item.save()

        self.stdout.write(self.style.SUCCESS("✅ Sample data generated successfully!"))

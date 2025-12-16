from django.apps import AppConfig
from django.contrib.auth import get_user_model
from django.db.utils import OperationalError, ProgrammingError
from django.core.exceptions import ObjectDoesNotExist

class CoreConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'core'

    def ready(self):
        try:
            User = get_user_model()

            # Ensure the admin exists
            if not User.objects.filter(username='admin').exists():
                admin_user = User.objects.create_superuser(
                    username='admin',
                    email='admin@example.com',
                    password='admin123'
                )

                # ✅ Manually fix all custom fields
                admin_user.user_type = 'ADMIN'  # Use your actual Enum value
                admin_user.is_approved = True
                admin_user.is_active = True
                admin_user.is_staff = True
                admin_user.is_superuser = True
                admin_user.save()

                # ✅ Create AdminProfile if your model requires it
                try:
                    from core.models import AdminProfile
                    AdminProfile.objects.get_or_create(user=admin_user)
                except (ImportError, ObjectDoesNotExist):
                    pass

                print("✅ Default admin user created: admin / admin123")
            else:
                print("ℹ️ Admin user already exists — skipping creation.")

        except (OperationalError, ProgrammingError):
            # Skip execution during initial migrations
            pass

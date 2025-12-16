from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import FoodItemViewSet, ClaimViewSet
from .views_auth import RegisterView, LoginView, LogoutView, MeView, UpdateProfileView, AdminUserApprovalViewSet

router = DefaultRouter()
router.register(r'food-items', FoodItemViewSet, basename='fooditem')
router.register(r'claims', ClaimViewSet, basename='claim')
router.register(r'admin', AdminUserApprovalViewSet, basename='admin')

urlpatterns = [
    path('', include(router.urls)),

    # Authentication
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    path('auth/me/', MeView.as_view(), name='me'),
    path('auth/update-profile/', UpdateProfileView.as_view(), name='update-profile'),
]
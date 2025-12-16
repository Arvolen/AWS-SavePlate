from rest_framework import permissions
from .models import CustomUser


# 1. Permission for Vendor Users (All food providers: Restaurant, Supermarket, Vendor)
class IsVendorUser(permissions.BasePermission):
    """
    Custom permission to only allow users with the ORGANIZATION user_type
    (who must have a VendorProfile) to perform vendor-specific actions.
    """

    def has_permission(self, request, view):
        # Allow access if the user is authenticated and their user_type is ORGANIZATION
        return (
                request.user.is_authenticated and
                request.user.user_type == CustomUser.UserType.ORGANIZATION
        )


# 2. Permission for NGO and Consumer Users (Those who claim food)
class IsNgoOrConsumerUser(permissions.BasePermission):
    """
    Custom permission to only allow users with NGO or INDIVIDUAL user_type
    to perform claiming actions.
    """

    def has_permission(self, request, view):
        # Note: We assume NGO users are also registered as ORG,
        # but they use the NGOProfile. We will allow all non-Vendor/Admin types here.
        return (
                request.user.is_authenticated and
                request.user.user_type in [CustomUser.UserType.ORGANIZATION, CustomUser.UserType.INDIVIDUAL]
            # Note: Specific NGO logic must be enforced in the view/serializer
        )

        # A more restrictive check for only Consumer/NGO:
        # return (
        #     request.user.is_authenticated and
        #     request.user.user_type in [CustomUser.UserType.INDIVIDUAL]
        # )


# 3. Permission for Admin Users
class IsAdminUser(permissions.BasePermission):
    """
    Custom permission to only allow users with the ADMIN user_type
    (who are also set as Django staff).
    """

    def has_permission(self, request, view):
        # Use the @property defined on the CustomUser model
        return request.user.is_authenticated and request.user.is_admin


# 4. Permission for Object Ownership
class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object (FoodItem or Claim)
    to edit or delete it. Read access is allowed for anyone.
    """

    def has_object_permission(self, request, view, obj):
        # Read permissions are always allowed
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions (PUT, PATCH, DELETE) are only allowed to the owner.

        # Check ownership for FoodItem (posted_by)
        if hasattr(obj, 'posted_by'):
            return obj.posted_by == request.user

        # Check ownership for Claim (claimed_by)
        if hasattr(obj, 'claimed_by'):
            return obj.claimed_by == request.user

        return False
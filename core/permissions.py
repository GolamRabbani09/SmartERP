from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    """Only Owner (Super Admin) can access."""
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return hasattr(request.user, 'profile') and request.user.profile.role == 'owner'


class IsAdminOrOwner(BasePermission):
    """Only Admin or Owner can access."""
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if not hasattr(request.user, 'profile'):
            return False
        return request.user.profile.role in ('owner', 'admin')


class IsEmployee(BasePermission):
    """Only internal staff (Owner, Admin, Employee) can access."""
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if not hasattr(request.user, 'profile'):
            return False
        return request.user.profile.role in ('owner', 'admin', 'employee')


class IsCustomer(BasePermission):
    """Only customers can access."""
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return hasattr(request.user, 'profile') and request.user.profile.role == 'customer'


class ModulePermission(BasePermission):
    """
    Check if admin user has access to a specific module.
    Owner always has access to all modules.
    Admin has access only to their allowed_modules.
    Employee has limited access (set per-view).
    """
    module_name = None

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if not hasattr(request.user, 'profile'):
            return False

        role = request.user.profile.role

        # Owner can do everything
        if role == 'owner':
            return True

        # Admin can only access allowed modules
        if role == 'admin':
            if not self.module_name:
                return True
            return self.module_name in request.user.profile.allowed_modules

        # Employee — read-only on safe methods for allowed views
        if role == 'employee':
            return request.method in ('GET', 'HEAD', 'OPTIONS')

        return False


def module_permission(module_name):
    """Factory function to create module-specific permission classes."""
    class DynamicModulePermission(ModulePermission):
        pass
    DynamicModulePermission.module_name = module_name
    DynamicModulePermission.__name__ = f'{module_name.title()}ModulePermission'
    return DynamicModulePermission

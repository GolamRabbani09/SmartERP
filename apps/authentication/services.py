from django.contrib.auth.models import User
from django.contrib.auth import authenticate


class AuthService:
    @staticmethod
    def get_user_profile(user: User):
        role = 'employee'
        allowed_modules = []
        if hasattr(user, 'profile'):
            role = user.profile.role
            allowed_modules = user.profile.allowed_modules

        return {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser,
            "role": role,
            "allowed_modules": allowed_modules,
        }

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.models import User
from rest_framework import serializers
from core.models import UserProfile


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Custom JWT serializer that includes user role and profile data in token response."""

    def validate(self, attrs):
        data = super().validate(attrs)

        # Add user info to response
        data['username'] = self.user.username
        data['email'] = self.user.email
        data['first_name'] = self.user.first_name
        data['last_name'] = self.user.last_name
        data['is_superuser'] = self.user.is_superuser

        # Add role from UserProfile
        if hasattr(self.user, 'profile'):
            data['role'] = self.user.profile.role
            data['allowed_modules'] = self.user.profile.allowed_modules
        else:
            data['role'] = 'owner' if self.user.is_superuser else 'employee'
            data['allowed_modules'] = []

        return data


class UserSerializer(serializers.ModelSerializer):
    role = serializers.CharField(source='profile.role', read_only=True)
    allowed_modules = serializers.JSONField(source='profile.allowed_modules', read_only=True)

    class Meta:
        model = User
        fields = (
            'id', 'username', 'email', 'first_name', 'last_name',
            'is_staff', 'is_superuser', 'role', 'allowed_modules', 'is_active'
        )


class UserManagementSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(
        choices=['owner', 'admin', 'employee', 'customer'],
        required=False,
        default='employee'
    )
    allowed_modules = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        default=list
    )
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = (
            'id', 'username', 'email', 'first_name', 'last_name',
            'password', 'role', 'allowed_modules', 'is_active'
        )

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        current_role = 'employee'
        if request and request.user and request.user.is_authenticated:
            if hasattr(request.user, 'profile'):
                current_role = request.user.profile.role
            elif request.user.is_superuser:
                current_role = 'owner'

        if hasattr(instance, 'profile'):
            target_role = instance.profile.role
            data['role'] = target_role
            data['allowed_modules'] = instance.profile.allowed_modules
            
            # Hierarchical password visibility:
            # 1. Owner sees everyone's password
            # 2. Admin sees employee and customer passwords
            # 3. Employee sees customer passwords
            can_see_password = False
            if current_role == 'owner':
                can_see_password = True
            elif current_role == 'admin' and target_role in ['employee', 'customer']:
                can_see_password = True
            elif current_role == 'employee' and target_role == 'customer':
                can_see_password = True

            data['initial_password'] = instance.profile.initial_password if can_see_password else '••••••••'
        else:
            data['role'] = 'owner' if instance.is_superuser else 'employee'
            data['allowed_modules'] = []
            data['initial_password'] = 'admin' if current_role == 'owner' else '••••••••'

        return data

    def create(self, validated_data):
        from datetime import date
        from apps.employees.models import Employee, Department, Designation

        role = validated_data.pop('role', 'employee')
        allowed_modules = validated_data.pop('allowed_modules', [])
        password = validated_data.pop('password', None)

        user = User.objects.create(**validated_data)
        if password:
            user.set_password(password)
            user.save()

        # Update or create profile
        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile.role = role
        profile.allowed_modules = allowed_modules
        if password:
            profile.initial_password = password
        profile.save()

        # Auto-create or sync corresponding Employee record if internal team
        if role in ['admin', 'employee', 'owner']:
            default_dept = Department.objects.first()
            default_desig = Designation.objects.first()
            emp_id = f"EMP-{user.id:04d}"
            Employee.objects.get_or_create(
                user=user,
                defaults={
                    'employee_id': emp_id,
                    'first_name': user.first_name or user.username,
                    'last_name': user.last_name or 'Staff',
                    'email': user.email or f"{user.username}@smarterp.com",
                    'department': default_dept,
                    'designation': default_desig,
                    'date_joined': date.today(),
                    'status': 'active',
                    'basic_salary': 35000.00
                }
            )

        return user

    def update(self, instance, validated_data):
        from apps.employees.models import Employee

        role = validated_data.pop('role', None)
        allowed_modules = validated_data.pop('allowed_modules', None)
        password = validated_data.pop('password', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)
        instance.save()

        if hasattr(instance, 'profile'):
            profile = instance.profile
            if role is not None:
                profile.role = role
            if allowed_modules is not None:
                profile.allowed_modules = allowed_modules
            if password:
                profile.initial_password = password
            profile.save()

        # Sync Employee record name/email if exists
        emp = Employee.objects.filter(user=instance).first()
        if emp:
            if instance.first_name:
                emp.first_name = instance.first_name
            if instance.last_name:
                emp.last_name = instance.last_name
            if instance.email:
                emp.email = instance.email
            emp.save()

        return instance



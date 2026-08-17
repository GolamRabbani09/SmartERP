from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver
import uuid


class BaseModel(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        'auth.User', 
        null=True, 
        blank=True, 
        on_delete=models.SET_NULL,
        related_name="%(app_label)s_%(class)s_created"
    )
    updated_by = models.ForeignKey(
        'auth.User', 
        null=True, 
        blank=True, 
        on_delete=models.SET_NULL,
        related_name="%(app_label)s_%(class)s_updated"
    )

    class Meta:
        abstract = True


class UserProfile(models.Model):
    """Extends Django User with role-based access control."""
    ROLE_CHOICES = [
        ('owner', 'Owner'),
        ('admin', 'Admin'),
        ('employee', 'Employee'),
        ('customer', 'Customer'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='employee')
    phone = models.CharField(max_length=20, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)

    # Module-level permissions for admin role
    allowed_modules = models.JSONField(
        default=list, blank=True,
        help_text="List of module slugs this admin can access, e.g. ['employees','sales','inventory']"
    )
    initial_password = models.CharField(max_length=128, blank=True, default='')

    def __str__(self):
        return f'{self.user.username} ({self.get_role_display()})'

    class Meta:
        ordering = ['user__username']


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """Auto-create a UserProfile when a new User is created."""
    if created:
        role = 'owner' if instance.is_superuser else 'employee'
        UserProfile.objects.create(user=instance, role=role)


@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    """Auto-save UserProfile when User is saved."""
    if hasattr(instance, 'profile'):
        instance.profile.save()


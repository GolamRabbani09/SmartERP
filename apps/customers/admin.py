from django.contrib import admin
from .models import Customer


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = (
        'customer_id',
        'name',
        'email',
        'phone',
        'city',
        'credit_limit',
        'current_balance',
        'is_active',
    )
    list_filter = ('is_active', 'city')
    search_fields = ('customer_id', 'name', 'email', 'phone')

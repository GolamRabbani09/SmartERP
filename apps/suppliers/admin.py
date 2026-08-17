from django.contrib import admin
from .models import Supplier


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = (
        'supplier_id',
        'name',
        'email',
        'phone',
        'city',
        'payment_terms',
        'current_balance',
        'is_active',
    )
    list_filter = ('is_active', 'city')
    search_fields = ('supplier_id', 'name', 'email', 'phone')

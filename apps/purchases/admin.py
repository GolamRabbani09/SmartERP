from django.contrib import admin
from .models import PurchaseOrder, PurchaseItem


class PurchaseItemInline(admin.TabularInline):
    model = PurchaseItem
    extra = 1


@admin.register(PurchaseOrder)
class PurchaseOrderAdmin(admin.ModelAdmin):
    list_display = (
        'po_number',
        'supplier',
        'order_date',
        'status',
        'total_amount',
        'created_at',
    )
    list_filter = ('status', 'order_date')
    search_fields = ('po_number', 'supplier__name')
    inlines = [PurchaseItemInline]


@admin.register(PurchaseItem)
class PurchaseItemAdmin(admin.ModelAdmin):
    list_display = ('purchase_order', 'product', 'quantity', 'unit_price', 'total_price')
    search_fields = ('purchase_order__po_number', 'product__name')

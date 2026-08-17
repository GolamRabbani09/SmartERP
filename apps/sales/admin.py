from django.contrib import admin
from .models import SalesOrder, SalesItem

class SalesItemInline(admin.TabularInline):
    model = SalesItem
    extra = 1

@admin.register(SalesOrder)
class SalesOrderAdmin(admin.ModelAdmin):
    list_display = ('so_number', 'customer', 'order_date', 'status', 'total_amount', 'created_at')
    list_filter = ('status', 'order_date')
    search_fields = ('so_number', 'customer__name')
    inlines = [SalesItemInline]

@admin.register(SalesItem)
class SalesItemAdmin(admin.ModelAdmin):
    list_display = ('sales_order', 'product', 'quantity', 'unit_price', 'total_price')

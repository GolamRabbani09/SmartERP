from django.contrib import admin
from .models import POSTransaction, POSItem

class POSItemInline(admin.TabularInline):
    model = POSItem
    extra = 1

@admin.register(POSTransaction)
class POSTransactionAdmin(admin.ModelAdmin):
    list_display = ('transaction_id', 'total_amount', 'payment_method', 'created_at')
    list_filter = ('payment_method', 'created_at')
    search_fields = ('transaction_id',)
    inlines = [POSItemInline]

@admin.register(POSItem)
class POSItemAdmin(admin.ModelAdmin):
    list_display = ('transaction', 'product', 'quantity', 'price')

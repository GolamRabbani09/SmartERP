from django.contrib import admin
from .models import Invoice

@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ('invoice_number', 'customer', 'sales_order', 'issue_date', 'due_date', 'total_amount', 'amount_paid', 'status')
    list_filter = ('status', 'issue_date')
    search_fields = ('invoice_number', 'customer__name')

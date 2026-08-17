from django.contrib import admin
from .models import SalaryStructure, PayrollRecord


@admin.register(SalaryStructure)
class SalaryStructureAdmin(admin.ModelAdmin):
    list_display = (
        'employee',
        'basic_salary',
        'house_rent',
        'medical',
        'transport',
        'effective_from',
        'is_active',
    )
    list_filter = ('is_active',)
    search_fields = ('employee__first_name', 'employee__last_name', 'employee__employee_id')


@admin.register(PayrollRecord)
class PayrollRecordAdmin(admin.ModelAdmin):
    list_display = (
        'employee',
        'month',
        'year',
        'basic_salary',
        'net_salary',
        'status',
        'payment_date',
    )
    list_filter = ('status', 'year', 'month')
    search_fields = ('employee__first_name', 'employee__last_name', 'employee__employee_id')

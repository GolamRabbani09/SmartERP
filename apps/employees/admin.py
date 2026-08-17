from django.contrib import admin
from .models import Department, Designation, Employee


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'description', 'created_at')
    search_fields = ('name', 'description')


@admin.register(Designation)
class DesignationAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'department', 'description')
    list_filter = ('department',)
    search_fields = ('name', 'description')


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = (
        'employee_id',
        'first_name',
        'last_name',
        'email',
        'department',
        'designation',
        'status',
        'basic_salary',
    )
    list_filter = ('status', 'department', 'designation', 'gender')
    search_fields = ('employee_id', 'first_name', 'last_name', 'email', 'phone')

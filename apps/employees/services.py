from django.db import transaction
from .models import Employee, Department, Designation
from core.exceptions import ApplicationError

class EmployeeService:
    @staticmethod
    def create_employee(data):
        with transaction.atomic():
            employee_id = data.get('employee_id')
            if Employee.objects.filter(employee_id=employee_id).exists():
                raise ApplicationError(detail="Employee ID already exists", status_code=400)
            
            employee = Employee.objects.create(**data)
            return employee

    @staticmethod
    def update_employee(employee, data):
        with transaction.atomic():
            for key, value in data.items():
                setattr(employee, key, value)
            employee.save()
            return employee

    @staticmethod
    def terminate_employee(employee):
        employee.status = 'terminated'
        employee.is_active = False
        employee.save()
        return employee

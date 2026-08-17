from django.db import models
from core.models import BaseModel
from apps.employees.models import Employee

class SalaryStructure(BaseModel):
    employee = models.ForeignKey(
        Employee, on_delete=models.CASCADE, related_name='salary_structures'
    )
    basic_salary = models.DecimalField(max_digits=12, decimal_places=2)
    house_rent = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    medical = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    transport = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax_deduction = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    provident_fund = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    effective_from = models.DateField()

    @property
    def gross_salary(self):
        return self.basic_salary + self.house_rent + self.medical + self.transport

    @property
    def net_salary(self):
        return self.gross_salary - self.tax_deduction - self.provident_fund

    def __str__(self):
        return f'{self.employee} - Salary Structure'

    class Meta:
        ordering = ['-effective_from']

class PayrollRecord(BaseModel):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('processed', 'Processed'),
        ('paid', 'Paid'),
    ]

    employee = models.ForeignKey(
        Employee, on_delete=models.CASCADE, related_name='payroll_records'
    )
    month = models.PositiveIntegerField()
    year = models.PositiveIntegerField()
    basic_salary = models.DecimalField(max_digits=12, decimal_places=2)
    allowances = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    deductions = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    net_salary = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    payment_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f'{self.employee} - {self.month}/{self.year}'

    class Meta:
        ordering = ['-year', '-month']
        unique_together = ['employee', 'month', 'year']

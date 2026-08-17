from django.db import models
from core.models import BaseModel
from apps.employees.models import Employee

class LeaveType(BaseModel):
    name = models.CharField(max_length=100)
    max_days = models.PositiveIntegerField(default=10)
    is_paid = models.BooleanField(default=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']

class LeaveRequest(BaseModel):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('cancelled', 'Cancelled'),
    ]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='leave_requests')
    leave_type = models.ForeignKey(LeaveType, on_delete=models.CASCADE, related_name='requests')
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    approved_by = models.ForeignKey(
        Employee,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_leaves',
    )

    @property
    def days(self):
        return (self.end_date - self.start_date).days + 1

    def __str__(self):
        return f'{self.employee} - {self.leave_type}'

    class Meta:
        ordering = ['-created_at']

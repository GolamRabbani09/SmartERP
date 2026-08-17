from django.db import models
from core.models import BaseModel
from apps.employees.models import Employee

class Attendance(BaseModel):
    STATUS_CHOICES = [
        ('present', 'Present'),
        ('absent', 'Absent'),
        ('late', 'Late'),
        ('half_day', 'Half Day'),
        ('on_leave', 'On Leave'),
    ]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='attendances')
    date = models.DateField()
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='present')
    note = models.TextField(blank=True)

    def __str__(self):
        return f'{self.employee} - {self.date}'

    class Meta:
        ordering = ['-date']
        unique_together = ['employee', 'date']

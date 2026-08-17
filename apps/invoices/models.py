from django.db import models
from core.models import BaseModel
from apps.sales.models import SalesOrder
from apps.customers.models import Customer

class Invoice(BaseModel):
    STATUS_CHOICES = [('unpaid','Unpaid'),('partial','Partially Paid'),('paid','Paid')]
    invoice_number = models.CharField(max_length=30, unique=True)
    sales_order = models.ForeignKey(SalesOrder, on_delete=models.SET_NULL, null=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT)
    issue_date = models.DateField()
    due_date = models.DateField()
    total_amount = models.DecimalField(max_digits=14, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='unpaid')
    def __str__(self): return self.invoice_number
    class Meta: ordering = ['-created_at']

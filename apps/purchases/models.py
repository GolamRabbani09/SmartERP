from django.db import models
from core.models import BaseModel
from apps.suppliers.models import Supplier
from apps.products.models import Product

class PurchaseOrder(BaseModel):
    STATUS_CHOICES = [('pending','Pending'),('confirmed','Confirmed'),('received','Received'),('cancelled','Cancelled')]
    po_number = models.CharField(max_length=30, unique=True)
    supplier = models.ForeignKey(Supplier, on_delete=models.PROTECT)
    order_date = models.DateField()
    expected_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    total_amount = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    note = models.TextField(blank=True)
    def __str__(self): return self.po_number
    class Meta: ordering = ['-created_at']

class PurchaseItem(BaseModel):
    purchase_order = models.ForeignKey(PurchaseOrder, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    total_price = models.DecimalField(max_digits=14, decimal_places=2)
    def save(self, *args, **kwargs):
        self.total_price = self.quantity * self.unit_price
        super().save(*args, **kwargs)
    def __str__(self): return f'{self.purchase_order} - {self.product}'

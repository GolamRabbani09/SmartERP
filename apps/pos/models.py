from django.db import models
from core.models import BaseModel
from apps.products.models import Product

class POSTransaction(BaseModel):
    transaction_id = models.CharField(max_length=50, unique=True)
    total_amount = models.DecimalField(max_digits=14, decimal_places=2)
    payment_method = models.CharField(max_length=50, default='cash')
    def __str__(self): return self.transaction_id
    class Meta: ordering = ['-created_at']

class POSItem(BaseModel):
    transaction = models.ForeignKey(POSTransaction, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=12, decimal_places=2)

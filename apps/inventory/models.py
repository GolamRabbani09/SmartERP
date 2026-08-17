from django.db import models
from core.models import BaseModel
from apps.products.models import Product

class StockRecord(BaseModel):
    product = models.OneToOneField(Product, on_delete=models.CASCADE, related_name='stock')
    quantity = models.IntegerField(default=0)
    def __str__(self): return f'{self.product.name} - {self.quantity}'

class StockMovement(BaseModel):
    TYPE_CHOICES = [('in','Stock In'),('out','Stock Out'),('adjustment','Adjustment')]
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    movement_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    quantity = models.IntegerField()
    note = models.TextField(blank=True)
    reference = models.CharField(max_length=100, blank=True)
    def __str__(self): return f'{self.product} - {self.movement_type} - {self.quantity}'
    class Meta: ordering = ['-created_at']

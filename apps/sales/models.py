from django.db import models
from core.models import BaseModel
from apps.customers.models import Customer
from apps.products.models import Product

class SalesOrder(BaseModel):
    STATUS_CHOICES = [('pending','Pending'),('confirmed','Confirmed'),('shipped','Shipped'),('delivered','Delivered'),('cancelled','Cancelled')]
    PAYMENT_CHOICES = [('cash','Cash on Delivery'),('bkash','bKash / Nagad / Rocket'),('card','Credit / Debit Card'),('bank','Bank Transfer')]
    so_number = models.CharField(max_length=30, unique=True)
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT)
    order_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_method = models.CharField(max_length=30, choices=PAYMENT_CHOICES, default='cash')
    shipping_address = models.TextField(blank=True)
    total_amount = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    
    def __str__(self): return self.so_number
    class Meta: ordering = ['-created_at']

class SalesItem(BaseModel):
    sales_order = models.ForeignKey(SalesOrder, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    total_price = models.DecimalField(max_digits=14, decimal_places=2)
    
    def save(self, *args, **kwargs):
        self.total_price = self.quantity * self.unit_price
        super().save(*args, **kwargs)

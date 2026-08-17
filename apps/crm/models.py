from django.db import models
from core.models import BaseModel

class Lead(BaseModel):
    STATUS_CHOICES = [('new','New'),('contacted','Contacted'),('qualified','Qualified'),('lost','Lost'),('converted','Converted')]
    name = models.CharField(max_length=200)
    company = models.CharField(max_length=200, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    notes = models.TextField(blank=True)
    def __str__(self): return self.name
    class Meta: ordering = ['-created_at']

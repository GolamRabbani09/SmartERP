from django.db import models
from core.models import BaseModel

class CompanyInfo(BaseModel):
    name = models.CharField(max_length=200)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    website = models.URLField(blank=True)
    logo = models.ImageField(upload_to='company/', null=True, blank=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Company Info'
        verbose_name_plural = 'Company Info'

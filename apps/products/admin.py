from django.contrib import admin
from .models import Category, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'description')
    search_fields = ('name',)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        'product_code',
        'name',
        'category',
        'unit',
        'cost_price',
        'selling_price',
        'reorder_level',
        'is_active',
    )
    list_filter = ('is_active', 'category', 'unit')
    search_fields = ('product_code', 'name', 'description')

from rest_framework import serializers
from .models import Category, Product
from apps.inventory.models import StockRecord


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source='products.count', read_only=True)

    class Meta:
        model = Category
        fields = ('id', 'name', 'description', 'icon', 'product_count')


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    categories_details = CategorySerializer(source='categories', many=True, read_only=True)
    categories = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Category.objects.all(), required=False
    )
    stock_quantity = serializers.IntegerField(required=False, default=0)
    profit_margin = serializers.DecimalField(max_digits=6, decimal_places=2, read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'product_code', 'name', 'category', 'category_name',
            'categories', 'categories_details', 'description', 'image',
            'image_url', 'unit', 'cost_price', 'selling_price',
            'reorder_level', 'rating', 'is_featured', 'tags',
            'profit_margin', 'stock_quantity', 'created_at', 'updated_at'
        )

    def create(self, validated_data):
        categories = validated_data.pop('categories', None)
        stock_qty = validated_data.pop('stock_quantity', 0)
        
        product = Product.objects.create(**validated_data)
        
        if categories is not None:
            product.categories.set(categories)

        # Set manual stock quantity directly
        stock, _ = StockRecord.objects.get_or_create(product=product)
        stock.quantity = stock_qty
        stock.save()

        return product

    def update(self, instance, validated_data):
        categories = validated_data.pop('categories', None)
        stock_qty = validated_data.pop('stock_quantity', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if categories is not None:
            instance.categories.set(categories)

        # Update manual stock quantity if provided
        if stock_qty is not None:
            stock, _ = StockRecord.objects.get_or_create(product=instance)
            stock.quantity = stock_qty
            stock.save()

        return instance

    def to_representation(self, instance):
        data = super().to_representation(instance)
        
        # Populate actual stock quantity
        if hasattr(instance, 'stock'):
            data['stock_quantity'] = instance.stock.quantity
        else:
            data['stock_quantity'] = 0

        # If an uploaded image file exists, use its URL as image_url
        if instance.image:
            request = self.context.get('request')
            if request:
                data['image_url'] = request.build_absolute_uri(instance.image.url)
            else:
                data['image_url'] = f"http://127.0.0.1:8000{instance.image.url}"

        return data

from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import SalesOrder, SalesItem
from .serializers import SalesOrderSerializer, SalesItemSerializer


class SalesOrderViewSet(viewsets.ModelViewSet):
    queryset = SalesOrder.objects.select_related('customer').all().order_by('-created_at')
    serializer_class = SalesOrderSerializer
    permission_classes = [AllowAny]
    search_fields = ['so_number', 'customer__name', 'status']


class SalesItemViewSet(viewsets.ModelViewSet):
    queryset = SalesItem.objects.select_related('product', 'sales_order').all().order_by('-created_at')
    serializer_class = SalesItemSerializer
    permission_classes = [AllowAny]



from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, F
from core.responses import api_response
from apps.employees.models import Employee
from apps.sales.models import SalesOrder
from apps.products.models import Product
from apps.customers.models import Customer
from apps.suppliers.models import Supplier
from apps.purchases.models import PurchaseOrder
from apps.inventory.models import StockRecord


class DashboardStatsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Calculate key business metrics
        total_employees = Employee.objects.filter(is_active=True).count()
        total_sales_count = SalesOrder.objects.count()
        total_revenue = SalesOrder.objects.aggregate(total=Sum('total_amount'))['total'] or 0
        total_products = Product.objects.filter(is_active=True).count()
        total_customers = Customer.objects.filter(is_active=True).count()
        total_suppliers = Supplier.objects.filter(is_active=True).count()
        total_purchases = PurchaseOrder.objects.aggregate(total=Sum('total_amount'))['total'] or 0

        # Low stock products
        low_stock_records = StockRecord.objects.filter(quantity__lte=5).select_related('product')[:5]
        low_stock_items = [
            {
                'name': record.product.name,
                'quantity': record.quantity,
                'code': record.product.product_code
            }
            for record in low_stock_records
        ]

        # Recent sales
        recent_sales = list(
            SalesOrder.objects.select_related('customer')
            .order_by('-created_at')[:5]
            .values('so_number', 'customer__name', 'total_amount', 'status', 'created_at')
        )

        stats = {
            "total_employees": total_employees,
            "total_sales": total_sales_count,
            "total_revenue": float(total_revenue),
            "total_products": total_products,
            "total_customers": total_customers,
            "total_suppliers": total_suppliers,
            "total_purchases": float(total_purchases),
            "low_stock_count": len(low_stock_items),
            "low_stock_items": low_stock_items,
            "recent_sales": recent_sales
        }
        return api_response(True, "Dashboard stats", data=stats)

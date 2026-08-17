"""SmartERP URL Configuration"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def api_root(request):
    return JsonResponse({"status": "SmartERP API is running", "version": "1.0", "docs": "Access endpoints under /api/v1/"})

urlpatterns = [
    path('', api_root, name='api_root'),
    path('admin/', admin.site.urls),
    path('api/v1/auth/', include('apps.authentication.urls', namespace='authentication')),
    path('api/v1/dashboard/', include('apps.dashboard.urls', namespace='dashboard')),
    path('api/v1/employees/', include('apps.employees.urls', namespace='employees')),
    path('api/v1/hr/', include('apps.hr.urls', namespace='hr')),
    path('api/v1/attendance/', include('apps.attendance.urls', namespace='attendance')),
    path('api/v1/leaves/', include('apps.leaves.urls', namespace='leaves')),
    path('api/v1/payroll/', include('apps.payroll.urls', namespace='payroll')),
    path('api/v1/customers/', include('apps.customers.urls', namespace='customers')),
    path('api/v1/suppliers/', include('apps.suppliers.urls', namespace='suppliers')),
    path('api/v1/products/', include('apps.products.urls', namespace='products')),
    path('api/v1/inventory/', include('apps.inventory.urls', namespace='inventory')),
    path('api/v1/purchases/', include('apps.purchases.urls', namespace='purchases')),
    path('api/v1/sales/', include('apps.sales.urls', namespace='sales')),
    path('api/v1/invoices/', include('apps.invoices.urls', namespace='invoices')),
    path('api/v1/pos/', include('apps.pos.urls', namespace='pos')),
    path('api/v1/crm/', include('apps.crm.urls', namespace='crm')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

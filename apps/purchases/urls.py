from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'purchases'

router = DefaultRouter()
router.register(r'purchaseorders', views.PurchaseOrderViewSet)
router.register(r'purchaseitems', views.PurchaseItemViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

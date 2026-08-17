from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'sales'

router = DefaultRouter()
router.register(r'salesorders', views.SalesOrderViewSet)
router.register(r'salesitems', views.SalesItemViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

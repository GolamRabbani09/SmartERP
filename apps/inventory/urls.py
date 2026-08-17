from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'inventory'

router = DefaultRouter()
router.register(r'stockrecords', views.StockRecordViewSet)
router.register(r'stockmovements', views.StockMovementViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'pos'

router = DefaultRouter()
router.register(r'postransactions', views.POSTransactionViewSet)
router.register(r'positems', views.POSItemViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

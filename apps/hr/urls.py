from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'hr'

router = DefaultRouter()
router.register(r'company-info', views.CompanyInfoViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

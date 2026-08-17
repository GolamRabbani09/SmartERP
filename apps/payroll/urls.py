from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'payroll'

router = DefaultRouter()
router.register(r'salary-structures', views.SalaryStructureViewSet)
router.register(r'records', views.PayrollRecordViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

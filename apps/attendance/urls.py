from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'attendance'

router = DefaultRouter()
router.register(r'records', views.AttendanceViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

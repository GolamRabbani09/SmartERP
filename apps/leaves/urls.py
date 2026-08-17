from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'leaves'

router = DefaultRouter()
router.register(r'types', views.LeaveTypeViewSet)
router.register(r'requests', views.LeaveRequestViewSet)

urlpatterns = [
    path('', include(router.urls)),
]

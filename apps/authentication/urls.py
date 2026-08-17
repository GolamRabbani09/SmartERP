from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView
from . import views

app_name = 'authentication'

router = DefaultRouter()
router.register(r'users', views.UserManagementViewSet, basename='users')

urlpatterns = [
    path('login/', views.LoginAPIView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('me/', views.UserProfileAPIView.as_view(), name='user_profile'),
    path('customer-register/', views.CustomerRegisterAPIView.as_view(), name='customer_register'),
    path('customer-orders/', views.CustomerOrdersAPIView.as_view(), name='customer_orders'),
    path('social-login/', views.SocialLoginAPIView.as_view(), name='social_login'),
    path('', include(router.urls)),
]




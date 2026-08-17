from rest_framework.views import APIView
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from .serializers import CustomTokenObtainPairSerializer, UserSerializer, UserManagementSerializer
from .services import AuthService
from core.responses import api_response
from core.permissions import IsOwner
from core.models import UserProfile
from apps.customers.models import Customer
from apps.sales.models import SalesOrder


class LoginAPIView(TokenObtainPairView):
    permission_classes = (AllowAny,)
    serializer_class = CustomTokenObtainPairSerializer


class UserProfileAPIView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        user_profile = AuthService.get_user_profile(request.user)
        return api_response(
            success=True,
            message="User profile retrieved successfully",
            data=user_profile
        )


class CustomerRegisterAPIView(APIView):
    """Public customer registration for storefront shoppers."""
    permission_classes = (AllowAny,)

    def post(self, request):
        name = request.data.get('name', '').strip()
        email = request.data.get('email', '').strip().lower()
        phone = request.data.get('phone', '').strip()
        password = request.data.get('password', '').strip()
        address = request.data.get('address', '').strip()

        if not email or not password or not name:
            return api_response(False, "Name, Email, and Password are required", errors="Missing fields", status_code=400)

        if User.objects.filter(email=email).exists():
            return api_response(False, "An account with this email already exists. Please log in.", errors="Email exists", status_code=400)

        username = email.split('@')[0]
        base_username = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1

        # Create User
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=name
        )

        # Assign Customer Role
        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile.role = 'customer'
        profile.phone = phone
        profile.save()

        # Link to Customer model
        customer_id = f"CUST-{user.id:04d}"
        customer, _ = Customer.objects.get_or_create(
            email=email,
            defaults={
                'customer_id': customer_id,
                'name': name,
                'phone': phone,
                'address': address
            }
        )

        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        tokens = {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'username': user.username,
            'email': user.email,
            'name': name,
            'role': 'customer',
            'customer_id': customer.id
        }

        return api_response(True, "Customer account created successfully", data=tokens, status_code=201)


class SocialLoginAPIView(APIView):
    """One-click Social Login and Registration for Google and Facebook."""
    permission_classes = (AllowAny,)

    def post(self, request):
        provider = request.data.get('provider', 'google').lower()
        email = request.data.get('email', '').strip().lower()
        name = request.data.get('name', '').strip()
        social_id = request.data.get('social_id', '')

        if not email:
            return api_response(False, "Email is required for social authentication", status_code=400)

        if not name:
            name = email.split('@')[0].capitalize()

        user = User.objects.filter(email=email).first()
        if not user:
            # Automatically create customer user account
            username = email.split('@')[0]
            base_username = username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}{counter}"
                counter += 1

            user = User.objects.create_user(
                username=username,
                email=email,
                first_name=name
            )
            user.set_unusable_password()
            user.save()

            profile, _ = UserProfile.objects.get_or_create(user=user)
            profile.role = 'customer'
            profile.save()

            customer_id = f"CUST-{user.id:04d}"
            Customer.objects.get_or_create(
                email=email,
                defaults={
                    'customer_id': customer_id,
                    'name': name,
                    'phone': '',
                    'address': ''
                }
            )
        else:
            profile, _ = UserProfile.objects.get_or_create(user=user)
            if not profile.role:
                profile.role = 'customer'
                profile.save()

        # Issue JWT tokens
        refresh = RefreshToken.for_user(user)
        tokens = {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'username': user.username,
            'email': user.email,
            'name': user.get_full_name() or user.first_name or user.username,
            'role': profile.role or 'customer',
            'provider': provider
        }

        return api_response(
            True,
            f"Successfully authenticated via {provider.capitalize()}",
            data=tokens,
            status_code=200
        )


class CustomerOrdersAPIView(APIView):
    """Retrieve personal order history for logged-in customer."""
    permission_classes = (AllowAny,)

    def get(self, request):
        email = None
        if request.user and request.user.is_authenticated and request.user.email:
            email = request.user.email
        if not email:
            email = request.query_params.get('email')
        
        if not email:
            return api_response(True, "No customer email provided", data=[])

        customer = Customer.objects.filter(email__iexact=email).first()
        if not customer:
            return api_response(True, "No customer record found", data=[])

        orders = SalesOrder.objects.filter(customer=customer).prefetch_related('items__product').order_by('-created_at')
        orders_data = []
        for order in orders:
            items_data = [
                {
                    'product_name': item.product.name,
                    'quantity': item.quantity,
                    'unit_price': float(item.unit_price),
                    'total_price': float(item.total_price)
                }
                for item in order.items.all()
            ]
            orders_data.append({
                'id': order.id,
                'so_number': order.so_number,
                'order_date': str(order.order_date),
                'total_amount': float(order.total_amount),
                'payment_method': order.payment_method or 'Cash on Delivery',
                'status': order.status,
                'items': items_data,
                'created_at': order.created_at.strftime("%b %d, %Y %I:%M %p")
            })

        return api_response(True, "Customer orders retrieved", data=orders_data)



class UserManagementViewSet(viewsets.ModelViewSet):
    """Hierarchical User and Role Management:
       - Owner: sees all accounts (owner, admin, employee, customer)
       - Admin/Manager: sees employee and customer accounts
       - Employee: sees customer accounts
    """
    queryset = User.objects.all()
    serializer_class = UserManagementSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ['username', 'email', 'first_name', 'last_name']

    def get_queryset(self):
        user = self.request.user
        role = getattr(getattr(user, 'profile', None), 'role', 'employee')
        if user.is_superuser:
            role = 'owner'

        if role == 'owner':
            return User.objects.select_related('profile').all().order_by('-date_joined')
        elif role == 'admin':
            return User.objects.select_related('profile').filter(profile__role__in=['employee', 'customer']).order_by('-date_joined')
        elif role == 'employee':
            return User.objects.select_related('profile').filter(profile__role='customer').order_by('-date_joined')
        return User.objects.none()


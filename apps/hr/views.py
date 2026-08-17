from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import CompanyInfo
from .serializers import CompanyInfoSerializer

class CompanyInfoViewSet(viewsets.ModelViewSet):
    queryset = CompanyInfo.objects.all()
    serializer_class = CompanyInfoSerializer
    permission_classes = [IsAuthenticated]

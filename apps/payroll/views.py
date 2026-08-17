from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import SalaryStructure, PayrollRecord
from .serializers import SalaryStructureSerializer, PayrollRecordSerializer


class SalaryStructureViewSet(viewsets.ModelViewSet):
    """CRUD API for Salary Structures."""
    queryset = SalaryStructure.objects.select_related('employee').all()
    serializer_class = SalaryStructureSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ['employee__first_name', 'employee__last_name']


class PayrollRecordViewSet(viewsets.ModelViewSet):
    """CRUD API for Payroll Records."""
    queryset = PayrollRecord.objects.select_related('employee').all()
    serializer_class = PayrollRecordSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ['employee__first_name', 'employee__last_name', 'status']
    filterset_fields = ['month', 'year', 'status']

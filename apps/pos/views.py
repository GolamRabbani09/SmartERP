from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import POSTransaction, POSItem
from .serializers import POSTransactionSerializer, POSItemSerializer

class POSTransactionViewSet(viewsets.ModelViewSet):
    queryset = POSTransaction.objects.all()
    serializer_class = POSTransactionSerializer
    permission_classes = [IsAuthenticated]

class POSItemViewSet(viewsets.ModelViewSet):
    queryset = POSItem.objects.all()
    serializer_class = POSItemSerializer
    permission_classes = [IsAuthenticated]


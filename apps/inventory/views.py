from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import StockRecord, StockMovement
from .serializers import StockRecordSerializer, StockMovementSerializer

class StockRecordViewSet(viewsets.ModelViewSet):
    queryset = StockRecord.objects.all()
    serializer_class = StockRecordSerializer
    permission_classes = [IsAuthenticated]

class StockMovementViewSet(viewsets.ModelViewSet):
    queryset = StockMovement.objects.all()
    serializer_class = StockMovementSerializer
    permission_classes = [IsAuthenticated]


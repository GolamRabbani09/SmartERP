from rest_framework import serializers
from .models import POSTransaction, POSItem

class POSTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = POSTransaction
        fields = '__all__'

class POSItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = POSItem
        fields = '__all__'


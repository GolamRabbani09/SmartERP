from django.db.models.signals import post_save
from django.dispatch import receiver
from datetime import timedelta


@receiver(post_save, sender='products.Product')
def create_initial_stock(sender, instance, created, **kwargs):
    """Automatically initialize a StockRecord when a new product is added."""
    if created:
        from apps.inventory.models import StockRecord
        StockRecord.objects.get_or_create(product=instance, defaults={'quantity': 0})


@receiver(post_save, sender='sales.SalesItem')
def handle_sales_stock_deduction(sender, instance, created, **kwargs):
    """Automatically deduct inventory and log movement when a sales item is created."""
    if created:
        from apps.inventory.models import StockRecord, StockMovement
        stock, _ = StockRecord.objects.get_or_create(product=instance.product, defaults={'quantity': 0})
        stock.quantity -= instance.quantity
        stock.save()

        StockMovement.objects.create(
            product=instance.product,
            movement_type='out',
            quantity=instance.quantity,
            note=f"Sales Order #{instance.sales_order.so_number}",
            reference=str(instance.sales_order.id)
        )


@receiver(post_save, sender='sales.SalesOrder')
def auto_generate_invoice_for_sales_order(sender, instance, created, **kwargs):
    """Automatically generate an Invoice record when a SalesOrder is created."""
    if created:
        from apps.invoices.models import Invoice
        invoice_num = f"INV-{instance.so_number.replace('SO-', '')}"
        Invoice.objects.get_or_create(
            sales_order=instance,
            defaults={
                'invoice_number': invoice_num,
                'customer': instance.customer,
                'issue_date': instance.order_date,
                'due_date': instance.order_date,
                'total_amount': instance.total_amount,
                'amount_paid': instance.total_amount if instance.payment_method in ['bkash', 'card'] else 0,
                'status': 'paid' if instance.payment_method in ['bkash', 'card'] else 'unpaid'
            }
        )


@receiver(post_save, sender='purchases.PurchaseItem')
def handle_purchase_stock_addition(sender, instance, created, **kwargs):
    """Automatically increment inventory and log movement when a purchase item is created."""
    if created:
        from apps.inventory.models import StockRecord, StockMovement
        stock, _ = StockRecord.objects.get_or_create(product=instance.product, defaults={'quantity': 0})
        stock.quantity += instance.quantity
        stock.save()

        StockMovement.objects.create(
            product=instance.product,
            movement_type='in',
            quantity=instance.quantity,
            note=f"Purchase Order #{instance.purchase_order.po_number}",
            reference=str(instance.purchase_order.id)
        )


@receiver(post_save, sender='leaves.LeaveRequest')
def handle_leave_approval_attendance(sender, instance, created, **kwargs):
    """Automatically record 'on_leave' attendance for all days when a leave request is approved."""
    if instance.status == 'approved':
        from apps.attendance.models import Attendance
        current_date = instance.start_date
        while current_date <= instance.end_date:
            Attendance.objects.update_or_create(
                employee=instance.employee,
                date=current_date,
                defaults={
                    'status': 'on_leave',
                    'note': f"Approved {instance.leave_type.name} Leave"
                }
            )
            current_date += timedelta(days=1)

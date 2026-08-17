import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Purchases = () => {
  const columns = [
    { key: 'po_number', label: 'PO Number' },
    { key: 'supplier_name', label: 'Supplier' },
    { key: 'order_date', label: 'Order Date' },
    { key: 'total_amount', label: 'Total ($)' },
    { 
      key: 'status', 
      label: 'Status',
      render: (val) => (
        <span style={{
          textTransform: 'uppercase',
          fontSize: '0.75rem',
          fontWeight: 600,
          padding: '2px 8px',
          borderRadius: '4px',
          backgroundColor: val === 'received' ? '#dcfce7' : val === 'confirmed' ? '#e0e7ff' : '#fef3c7',
          color: val === 'received' ? '#166534' : val === 'confirmed' ? '#3730a3' : '#92400e'
        }}>
          {val}
        </span>
      )
    }
  ];

  const fields = [
    { name: 'po_number', label: 'PO Number', type: 'text', required: true },
    { 
      name: 'supplier', 
      label: 'Supplier', 
      endpoint: '/suppliers/suppliers/', 
      labelKey: 'name', 
      valueKey: 'id', 
      required: true 
    },
    { name: 'order_date', label: 'Order Date', type: 'date', required: true },
    { name: 'total_amount', label: 'Total Amount ($)', type: 'number', required: true },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      options: [
        { value: 'pending', label: 'Pending' },
        { value: 'confirmed', label: 'Confirmed' },
        { value: 'received', label: 'Received (Increases Stock)' },
        { value: 'cancelled', label: 'Cancelled' }
      ] 
    },
    { name: 'note', label: 'Notes', type: 'textarea' }
  ];

  return (
    <CrudPage 
      title="Purchase Orders"
      endpoint="/purchases/purchaseorders/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Purchases;

import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Sales = () => {
  const columns = [
    { key: 'so_number', label: 'SO Number' },
    { key: 'customer_name', label: 'Customer' },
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
          backgroundColor: val === 'delivered' ? '#dcfce7' : val === 'confirmed' ? '#e0e7ff' : '#fef3c7',
          color: val === 'delivered' ? '#166534' : val === 'confirmed' ? '#3730a3' : '#92400e'
        }}>
          {val}
        </span>
      )
    }
  ];

  const fields = [
    { name: 'so_number', label: 'Sales Order Number', type: 'text', required: true },
    { 
      name: 'customer', 
      label: 'Customer', 
      endpoint: '/customers/customers/', 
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
        { value: 'confirmed', label: 'Confirmed (Deducts Stock)' },
        { value: 'shipped', label: 'Shipped' },
        { value: 'delivered', label: 'Delivered' },
        { value: 'cancelled', label: 'Cancelled' }
      ] 
    }
  ];

  return (
    <CrudPage 
      title="Sales Orders"
      endpoint="/sales/salesorders/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Sales;

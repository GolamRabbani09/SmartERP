import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Invoices = () => {
  const columns = [
    { key: 'invoice_number', label: 'Invoice No' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'issue_date', label: 'Issue Date' },
    { key: 'due_date', label: 'Due Date' },
    { key: 'total_amount', label: 'Total ($)' },
    { key: 'amount_paid', label: 'Paid ($)' },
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
          backgroundColor: val === 'paid' ? '#dcfce7' : val === 'partial' ? '#fef3c7' : '#fee2e2',
          color: val === 'paid' ? '#166534' : val === 'partial' ? '#92400e' : '#991b1b'
        }}>
          {val}
        </span>
      )
    }
  ];

  const fields = [
    { name: 'invoice_number', label: 'Invoice Number', type: 'text', required: true },
    { 
      name: 'customer', 
      label: 'Customer', 
      endpoint: '/customers/customers/', 
      labelKey: 'name', 
      valueKey: 'id', 
      required: true 
    },
    { 
      name: 'sales_order', 
      label: 'Sales Order (Optional)', 
      endpoint: '/sales/salesorders/', 
      labelKey: 'so_number', 
      valueKey: 'id' 
    },
    { name: 'issue_date', label: 'Issue Date', type: 'date', required: true },
    { name: 'due_date', label: 'Due Date', type: 'date', required: true },
    { name: 'total_amount', label: 'Total Amount ($)', type: 'number', required: true },
    { name: 'amount_paid', label: 'Amount Paid ($)', type: 'number' },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      options: [
        { value: 'unpaid', label: 'Unpaid' },
        { value: 'partial', label: 'Partially Paid' },
        { value: 'paid', label: 'Paid' },
        { value: 'overdue', label: 'Overdue' }
      ] 
    }
  ];

  return (
    <CrudPage 
      title="Invoices & Billing"
      endpoint="/invoices/invoices/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Invoices;

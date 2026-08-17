import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const POS = () => {
  const columns = [
    { key: 'transaction_id', label: 'Transaction ID' },
    { key: 'total_amount', label: 'Total ($)' },
    { 
      key: 'payment_method', 
      label: 'Payment',
      render: (val) => (
        <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>
          {val === 'cash' ? '💵 Cash' : val === 'card' ? '💳 Card' : '📱 Mobile'}
        </span>
      )
    },
    { key: 'created_at', label: 'Date & Time' }
  ];

  const fields = [
    { name: 'transaction_id', label: 'Transaction ID', type: 'text', required: true },
    { name: 'total_amount', label: 'Total Amount ($)', type: 'number', required: true },
    { 
      name: 'payment_method', 
      label: 'Payment Method', 
      type: 'select', 
      options: [
        { value: 'cash', label: 'Cash' },
        { value: 'card', label: 'Credit/Debit Card' },
        { value: 'mobile', label: 'Mobile Banking' }
      ],
      required: true 
    }
  ];

  return (
    <CrudPage 
      title="POS Terminal Records"
      endpoint="/pos/postransactions/"
      columns={columns}
      fields={fields}
    />
  );
};

export default POS;

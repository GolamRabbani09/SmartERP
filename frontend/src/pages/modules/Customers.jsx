import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Customers = () => {
  const columns = [
    { key: 'customer_id', label: 'Customer ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' }
  ];

  const fields = [
    { name: 'customer_id', label: 'Customer ID', type: 'text', required: true },
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Phone', type: 'text' },
    { name: 'address', label: 'Address', type: 'textarea' }
  ];

  return (
    <CrudPage 
      title="Customer Management"
      endpoint="/customers/customers/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Customers;

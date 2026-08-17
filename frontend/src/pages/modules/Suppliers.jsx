import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Suppliers = () => {
  const columns = [
    { key: 'supplier_id', label: 'Supplier ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' }
  ];

  const fields = [
    { name: 'supplier_id', label: 'Supplier ID', type: 'text', required: true },
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Phone', type: 'text' },
    { name: 'address', label: 'Address', type: 'textarea' }
  ];

  return (
    <CrudPage 
      title="Supplier Management"
      endpoint="/suppliers/suppliers/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Suppliers;

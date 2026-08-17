import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const HR = () => {
  const columns = [
    { key: 'name', label: 'Department Name' },
    { key: 'description', label: 'Description' }
  ];

  const fields = [
    { name: 'name', label: 'Department Name', type: 'text', required: true },
    { name: 'description', label: 'Description', type: 'textarea' }
  ];

  return (
    <CrudPage 
      title="Departments"
      endpoint="/employees/departments/"
      columns={columns}
      fields={fields}
    />
  );
};

export default HR;

import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const CRM = () => {
  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'company', label: 'Company' },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status' }
  ];

  const fields = [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'first_name', label: 'First Name', type: 'text', required: true },
    { name: 'last_name', label: 'Last Name', type: 'text', required: true },
    { name: 'company', label: 'Company', type: 'text' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'status', label: 'Status', type: 'select', options: [{value:'new',label:'New'},{value:'contacted',label:'Contacted'},{value:'qualified',label:'Qualified'},{value:'lost',label:'Lost'}] }
  ];

  return (
    <CrudPage 
      title="Leads"
      endpoint="/crm/leads/"
      columns={columns}
      fields={fields}
    />
  );
};

export default CRM;

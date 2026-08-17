import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Payroll = () => {
  const columns = [
    { key: 'employee_name', label: 'Employee' },
    { key: 'month', label: 'Month' },
    { key: 'year', label: 'Year' },
    { key: 'basic_salary', label: 'Basic Salary ($)' },
    { key: 'allowances', label: 'Allowances ($)' },
    { key: 'deductions', label: 'Deductions ($)' },
    { key: 'net_salary', label: 'Net Salary ($)' },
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
          backgroundColor: val === 'paid' ? '#dcfce7' : val === 'processed' ? '#e0e7ff' : '#fef3c7',
          color: val === 'paid' ? '#166534' : val === 'processed' ? '#3730a3' : '#92400e'
        }}>
          {val}
        </span>
      )
    }
  ];

  const fields = [
    { 
      name: 'employee', 
      label: 'Employee', 
      endpoint: '/employees/employees/', 
      labelKey: 'first_name', 
      valueKey: 'id', 
      required: true 
    },
    { name: 'month', label: 'Month (1-12)', type: 'number', required: true },
    { name: 'year', label: 'Year (e.g. 2026)', type: 'number', required: true },
    { name: 'basic_salary', label: 'Basic Salary', type: 'number', required: true },
    { name: 'allowances', label: 'Allowances', type: 'number' },
    { name: 'deductions', label: 'Deductions', type: 'number' },
    { name: 'net_salary', label: 'Net Salary', type: 'number', required: true },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      options: [
        { value: 'draft', label: 'Draft' },
        { value: 'processed', label: 'Processed' },
        { value: 'paid', label: 'Paid' }
      ] 
    },
    { name: 'payment_date', label: 'Payment Date', type: 'date' }
  ];

  return (
    <CrudPage 
      title="Payroll Records"
      endpoint="/payroll/records/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Payroll;

import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Employees = () => {
  const columns = [
    { key: 'employee_id', label: 'ID' },
    { key: 'first_name', label: 'First Name' },
    { key: 'last_name', label: 'Last Name' },
    { key: 'department_name', label: 'Department' },
    { key: 'designation_name', label: 'Designation' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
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
          backgroundColor: val === 'active' ? '#dcfce7' : '#fee2e2',
          color: val === 'active' ? '#166534' : '#991b1b'
        }}>
          {val || 'active'}
        </span>
      )
    }
  ];

  const fields = [
    { name: 'employee_id', label: 'Employee ID', type: 'text', required: true },
    { name: 'first_name', label: 'First Name', type: 'text', required: true },
    { name: 'last_name', label: 'Last Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'phone', label: 'Phone', type: 'text' },
    { 
      name: 'department', 
      label: 'Department', 
      endpoint: '/employees/departments/', 
      labelKey: 'name', 
      valueKey: 'id' 
    },
    { 
      name: 'designation', 
      label: 'Designation', 
      endpoint: '/employees/designations/', 
      labelKey: 'name', 
      valueKey: 'id' 
    },
    { name: 'date_joined', label: 'Date Joined', type: 'date', required: true },
    { name: 'basic_salary', label: 'Basic Salary', type: 'number' },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'terminated', label: 'Terminated' }
      ],
      required: true 
    }
  ];

  return (
    <CrudPage 
      title="Employee Management"
      endpoint="/employees/employees/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Employees;

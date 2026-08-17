import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Leaves = () => {
  const columns = [
    { key: 'employee_name', label: 'Employee' },
    { key: 'leave_type_name', label: 'Leave Type' },
    { key: 'start_date', label: 'Start Date' },
    { key: 'end_date', label: 'End Date' },
    { key: 'days', label: 'Days' },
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
          backgroundColor: val === 'approved' ? '#dcfce7' : val === 'pending' ? '#fef3c7' : '#fee2e2',
          color: val === 'approved' ? '#166534' : val === 'pending' ? '#92400e' : '#991b1b'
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
    { 
      name: 'leave_type', 
      label: 'Leave Type', 
      endpoint: '/leaves/types/', 
      labelKey: 'name', 
      valueKey: 'id', 
      required: true 
    },
    { name: 'start_date', label: 'Start Date', type: 'date', required: true },
    { name: 'end_date', label: 'End Date', type: 'date', required: true },
    { name: 'reason', label: 'Reason', type: 'textarea', required: true },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      options: [
        { value: 'pending', label: 'Pending' },
        { value: 'approved', label: 'Approved' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'cancelled', label: 'Cancelled' }
      ] 
    }
  ];

  return (
    <CrudPage 
      title="Leave Requests"
      endpoint="/leaves/requests/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Leaves;

import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Attendance = () => {
  const columns = [
    { key: 'employee_name', label: 'Employee' },
    { key: 'date', label: 'Date' },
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
          backgroundColor: val === 'present' ? '#dcfce7' : val === 'late' ? '#fef3c7' : '#fee2e2',
          color: val === 'present' ? '#166534' : val === 'late' ? '#92400e' : '#991b1b'
        }}>
          {val}
        </span>
      )
    },
    { key: 'check_in', label: 'Check In' },
    { key: 'check_out', label: 'Check Out' }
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
    { name: 'date', label: 'Date', type: 'date', required: true },
    { 
      name: 'status', 
      label: 'Status', 
      type: 'select', 
      options: [
        { value: 'present', label: 'Present' },
        { value: 'absent', label: 'Absent' },
        { value: 'late', label: 'Late' },
        { value: 'half_day', label: 'Half Day' },
        { value: 'on_leave', label: 'On Leave' }
      ],
      required: true
    },
    { name: 'check_in', label: 'Check In Time', type: 'time' },
    { name: 'check_out', label: 'Check Out Time', type: 'time' },
    { name: 'note', label: 'Note', type: 'textarea' }
  ];

  return (
    <CrudPage 
      title="Attendance Records"
      endpoint="/attendance/records/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Attendance;

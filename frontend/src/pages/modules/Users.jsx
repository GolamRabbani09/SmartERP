import React, { useState } from 'react';
import CrudPage from '../../components/common/CrudPage';
import { Eye, EyeOff, Key, Shield, User, Mail } from 'lucide-react';

const PasswordCell = ({ value }) => {
  const [show, setShow] = useState(false);

  if (!value || value === '••••••••') {
    return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Protected</span>;
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#f1f5f9', padding: '3px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
      <Key size={13} color="#64748b" />
      <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>
        {show ? value : '••••••••'}
      </span>
      <button 
        type="button" 
        onClick={(e) => { e.stopPropagation(); setShow(!show); }}
        style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '0 2px', display: 'flex', alignItems: 'center', color: '#64748b' }}
        title={show ? "Hide Password" : "Show Password"}
      >
        {show ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
    </div>
  );
};

const Users = () => {
  const columns = [
    { 
      key: 'username', 
      label: 'Login Username',
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem' }}>
            {val ? val[0].toUpperCase() : 'U'}
          </div>
          <strong style={{ color: '#0f172a' }}>{val}</strong>
        </div>
      )
    },
    { 
      key: 'email', 
      label: 'Login Email Address',
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569' }}>
          <Mail size={14} color="#94a3b8" />
          <span>{val || 'N/A'}</span>
        </div>
      )
    },
    { 
      key: 'initial_password', 
      label: 'Password / Access Key',
      render: (val) => <PasswordCell value={val} />
    },
    {
      key: 'first_name',
      label: 'Full Name',
      render: (val, row) => `${row.first_name || ''} ${row.last_name || ''}`.trim() || '—'
    },
    { 
      key: 'role', 
      label: 'Assigned Role',
      render: (val) => {
        const isOwner = val === 'owner';
        const isAdmin = val === 'admin';
        const isEmployee = val === 'employee';
        const isCustomer = val === 'customer';

        return (
          <span style={{
            textTransform: 'uppercase',
            fontWeight: 800,
            fontSize: '0.72rem',
            padding: '4px 10px',
            borderRadius: '20px',
            backgroundColor: isOwner ? '#fee2e2' : isAdmin ? '#e0e7ff' : isEmployee ? '#dcfce7' : '#fef3c7',
            color: isOwner ? '#991b1b' : isAdmin ? '#3730a3' : isEmployee ? '#166534' : '#92400e',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            {isOwner && '👑 Owner'}
            {isAdmin && '👔 Admin / Manager'}
            {isEmployee && '👨‍💼 Employee'}
            {isCustomer && '🛍️ Customer'}
          </span>
        );
      }
    }
  ];

  const fields = [
    { name: 'username', label: 'Login Username', type: 'text', required: true },
    { name: 'first_name', label: 'First Name', type: 'text' },
    { name: 'last_name', label: 'Last Name', type: 'text' },
    { name: 'email', label: 'Login Email', type: 'email', required: true },
    { name: 'password', label: 'Account Password', type: 'password' },
    { 
      name: 'role', 
      label: 'Internal Role', 
      type: 'select', 
      options: [
        { value: 'owner', label: '👑 Owner (Super Admin / Full Control)' },
        { value: 'admin', label: '👔 Admin (Manager / Operations Lead)' },
        { value: 'employee', label: '👨‍💼 Employee (Staff / Self-Service)' }
      ],
      required: true 
    }
  ];

  return (
    <CrudPage 
      title="Team & User Management"
      endpoint="/auth/users/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Users;

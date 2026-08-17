import React from 'react';
import CrudPage from '../../components/common/CrudPage';

const Inventory = () => {
  const columns = [
    { key: 'product_name', label: 'Product' },
    { 
      key: 'quantity', 
      label: 'Stock Quantity',
      render: (val) => (
        <span style={{
          fontWeight: 700,
          color: Number(val) <= 5 ? '#ef4444' : '#10b981'
        }}>
          {val} {Number(val) <= 5 ? '⚠️ Low Stock' : '✅ In Stock'}
        </span>
      )
    },
    { key: 'updated_at', label: 'Last Updated' }
  ];

  const fields = [
    { 
      name: 'product', 
      label: 'Product', 
      endpoint: '/products/products/', 
      labelKey: 'name', 
      valueKey: 'id', 
      required: true 
    },
    { name: 'quantity', label: 'Stock Quantity', type: 'number', required: true }
  ];

  return (
    <CrudPage 
      title="Inventory & Stock Records"
      endpoint="/inventory/stockrecords/"
      columns={columns}
      fields={fields}
    />
  );
};

export default Inventory;

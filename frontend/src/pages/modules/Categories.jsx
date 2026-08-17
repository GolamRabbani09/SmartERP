import React from 'react';
import CrudPage from '../../components/common/CrudPage';
import { Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

const Categories = () => {
  const columns = [
    { key: 'name', label: 'Category Name' },
    { key: 'description', label: 'Description' },
    { 
      key: 'product_count', 
      label: 'Products Assigned',
      render: (val) => (
        <span style={{ fontWeight: 700, background: '#eff6ff', color: '#1d4ed8', padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem' }}>
          {val ?? 0} Product(s)
        </span>
      )
    }
  ];

  const fields = [
    { name: 'name', label: 'Category Name (e.g. Smart Watch, Shoes, Software)', type: 'text', required: true },
    { name: 'description', label: 'Category Description', type: 'textarea' },
    { name: 'icon', label: 'Icon Name (Optional, e.g. Smartphone, Package, Tag)', type: 'text' }
  ];

  return (
    <div>
      <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
        <Link to="/products" className="btn-primary" style={{ textDecoration: 'none', background: '#475569', fontSize: '0.85rem' }}>
          ← Back to Products Catalog
        </Link>
      </div>
      <CrudPage 
        title="Product Categories"
        endpoint="/products/categorys/"
        columns={columns}
        fields={fields}
      />
    </div>
  );
};

export default Categories;

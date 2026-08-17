import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, Plus } from 'lucide-react';
import CrudPage from '../../components/common/CrudPage';

const Products = () => {
  const columns = [
    { 
      key: 'image_url', 
      label: 'Photo',
      render: (val, row) => (
        val ? (
          <img 
            src={val} 
            alt={row.name} 
            style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }} 
          />
        ) : (
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            No Pic
          </div>
        )
      )
    },
    { key: 'product_code', label: 'SKU Code' },
    { key: 'name', label: 'Product Name' },
    { 
      key: 'categories_details', 
      label: 'Categories',
      render: (val, row) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {val && val.length > 0 ? (
            val.map(c => (
              <span key={c.id} style={{ fontSize: '0.7rem', background: '#eff6ff', color: '#1d4ed8', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                {c.name}
              </span>
            ))
          ) : (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.category_name || 'Uncategorized'}</span>
          )}
        </div>
      )
    },
    { key: 'selling_price', label: 'Selling ($)' },
    { key: 'cost_price', label: 'Cost ($)' },
    { 
      key: 'stock_quantity', 
      label: 'Stock Quantity',
      render: (val) => (
        <span style={{ 
          fontWeight: 800, 
          padding: '3px 8px',
          borderRadius: '6px',
          backgroundColor: Number(val) <= 5 ? '#fee2e2' : '#dcfce7',
          color: Number(val) <= 5 ? '#991b1b' : '#166534' 
        }}>
          {val} {Number(val) <= 5 ? '⚠️ Low' : '✅ In Stock'}
        </span>
      )
    },
    { 
      key: 'is_featured', 
      label: 'Featured',
      render: (val) => (val ? '⭐ Yes' : 'No')
    }
  ];

  const fields = [
    { name: 'product_code', label: 'Product SKU Code', type: 'text', required: true },
    { name: 'name', label: 'Product Name', type: 'text', required: true },
    { 
      name: 'category', 
      label: 'Primary Category', 
      endpoint: '/products/categorys/', 
      labelKey: 'name', 
      valueKey: 'id' 
    },
    { 
      name: 'stock_quantity', 
      label: 'Stock Quantity (Type how many units are in stock)', 
      type: 'number',
      required: false
    },
    { 
      name: 'image', 
      label: 'Upload Product Photo (File from PC)', 
      type: 'file' 
    },
    { 
      name: 'image_url', 
      label: 'OR Product Photo Direct Link (Web Image URL)', 
      type: 'text' 
    },
    { name: 'cost_price', label: 'Cost Price ($)', type: 'number', required: true },
    { name: 'selling_price', label: 'Selling Price ($)', type: 'number', required: true },
    { 
      name: 'unit', 
      label: 'Unit', 
      type: 'select', 
      options: [
        { value: 'pcs', label: 'Pieces (pcs)' },
        { value: 'kg', label: 'Kilogram (kg)' },
        { value: 'ltr', label: 'Liter (ltr)' },
        { value: 'box', label: 'Box' },
        { value: 'set', label: 'Set' }
      ] 
    },
    { name: 'reorder_level', label: 'Low Stock Alert Warning Level (e.g. 5)', type: 'number' },
    { name: 'tags', label: 'Tags (e.g. Apple, Electronics, Trending)', type: 'text' },
    { name: 'is_featured', label: 'Feature on Storefront Top Banner', type: 'checkbox' },
    { name: 'description', label: 'Full Product Description', type: 'textarea' }
  ];

  return (
    <div>
      <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <Link 
          to="/categories" 
          className="btn-primary" 
          style={{ 
            textDecoration: 'none', 
            background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <Layers size={18} /> Manage / Add Categories
        </Link>
      </div>

      <CrudPage 
        title="Product Catalog & Inventory Items"
        endpoint="/products/products/"
        columns={columns}
        fields={fields}
      />
    </div>
  );
};

export default Products;

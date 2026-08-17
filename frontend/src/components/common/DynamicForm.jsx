import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

const DynamicForm = ({ fields, initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({});
  const [asyncOptions, setAsyncOptions] = useState({});
  const [filePreviews, setFilePreviews] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      // If there's an existing image URL, set preview
      fields.forEach(field => {
        if ((field.type === 'file' || field.type === 'image') && initialData[field.name]) {
          setFilePreviews(prev => ({ ...prev, [field.name]: initialData[field.name] }));
        }
      });
    } else {
      const defaultData = {};
      fields.forEach(field => {
        defaultData[field.name] = field.type === 'checkbox' ? false : '';
      });
      setFormData(defaultData);
      setFilePreviews({});
    }
  }, [initialData, fields]);

  // Fetch async options for fields with endpoint
  useEffect(() => {
    fields.forEach(async (field) => {
      if (field.endpoint) {
        try {
          const res = await api.get(field.endpoint);
          const rawList = res.data.results || res.data || [];
          const options = rawList.map(item => {
            const label = item[field.labelKey || 'name'] || 
                          (item.first_name ? `${item.first_name} ${item.last_name || ''}` : '') ||
                          item.order_number || item.po_number || item.invoice_number || item.title || item.id;
            return {
              value: item[field.valueKey || 'id'],
              label: label || item.id
            };
          });
          setAsyncOptions(prev => ({ ...prev, [field.name]: options }));
        } catch (err) {
          console.error(`Error loading options for ${field.name}:`, err);
        }
      }
    });
  }, [fields]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (field, e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        [field.name]: file
      }));
      const previewUrl = URL.createObjectURL(file);
      setFilePreviews(prev => ({
        ...prev,
        [field.name]: previewUrl
      }));
    }
  };

  const handleRemoveFile = (field) => {
    setFormData(prev => ({
      ...prev,
      [field.name]: null
    }));
    setFilePreviews(prev => ({
      ...prev,
      [field.name]: null
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form className="dynamic-form" onSubmit={handleSubmit}>
      {fields.map((field) => {
        const selectOptions = field.endpoint ? (asyncOptions[field.name] || []) : (field.options || []);

        return (
          <div key={field.name} className="form-group">
            <label htmlFor={field.name}>{field.label}</label>
            
            {field.type === 'file' || field.type === 'image' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {filePreviews[field.name] ? (
                  <div style={{ position: 'relative', width: 'fit-content' }}>
                    <img 
                      src={filePreviews[field.name]} 
                      alt="Preview" 
                      style={{ 
                        width: '120px', 
                        height: '120px', 
                        objectFit: 'cover', 
                        borderRadius: '10px', 
                        border: '1px solid var(--border-color)',
                        boxShadow: 'var(--shadow-sm)'
                      }} 
                    />
                    <button 
                      type="button" 
                      onClick={() => handleRemoveFile(field)}
                      style={{
                        position: 'absolute',
                        top: '-8px',
                        right: '-8px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Remove image"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label style={{
                    border: '2px dashed var(--border-color)',
                    borderRadius: '10px',
                    padding: '1.2rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: 'var(--bg-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.2s'
                  }}>
                    <UploadCloud size={28} color="var(--primary-color)" />
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      Click to choose image file from computer
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      PNG, JPG, WEBP up to 5MB
                    </span>
                    <input 
                      type="file" 
                      id={field.name}
                      name={field.name}
                      accept="image/*"
                      onChange={(e) => handleFileChange(field, e)}
                      style={{ display: 'none' }}
                      required={field.required && !formData[field.name]}
                    />
                  </label>
                )}
              </div>
            ) : field.type === 'select' || field.endpoint ? (
              <select
                id={field.name}
                name={field.name}
                value={formData[field.name] || ''}
                onChange={handleChange}
                required={field.required}
              >
                <option value="">Select {field.label}</option>
                {selectOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea
                id={field.name}
                name={field.name}
                value={formData[field.name] || ''}
                onChange={handleChange}
                required={field.required}
                rows={3}
              />
            ) : (
              <input
                type={field.type || 'text'}
                id={field.name}
                name={field.name}
                value={formData[field.name] ?? ''}
                onChange={handleChange}
                required={field.required}
                checked={field.type === 'checkbox' ? formData[field.name] : undefined}
              />
            )}
          </div>
        );
      })}

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          Save
        </button>
      </div>
    </form>
  );
};

export default DynamicForm;

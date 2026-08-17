import React, { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import api from '../../services/api';
import DataTable from './DataTable';
import Modal from './Modal';
import DynamicForm from './DynamicForm';
import '../../styles/Crud.css';

const CrudPage = ({ title, endpoint, columns, fields }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const query = searchQuery ? `?search=${searchQuery}` : '';
      const response = await api.get(`${endpoint}${query}`);
      setData(response.data.results || response.data || []);
    } catch (error) {
      console.error(`Error fetching ${title}:`, error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [endpoint, searchQuery]);

  const handleAdd = () => {
    setEditingRecord(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (record) => {
    if (window.confirm(`Are you sure you want to delete this ${title}?`)) {
      try {
        await api.delete(`${endpoint}${record.id}/`);
        fetchData(); // Refresh list
      } catch (error) {
        console.error(`Error deleting ${title}:`, error);
        alert('Failed to delete record.');
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      // Check if formData contains File objects for multipart upload
      const hasFile = Object.values(formData).some(val => val instanceof File);

      let payload = formData;
      let config = {};

      if (hasFile) {
        payload = new FormData();
        Object.keys(formData).forEach(key => {
          if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
            if (Array.isArray(formData[key])) {
              formData[key].forEach(item => payload.append(key, item));
            } else {
              payload.append(key, formData[key]);
            }
          }
        });
        config.headers = { 'Content-Type': 'multipart/form-data' };
      }

      if (editingRecord) {
        await api.put(`${endpoint}${editingRecord.id}/`, payload, config);
      } else {
        await api.post(endpoint, payload, config);
      }
      setIsModalOpen(false);
      fetchData(); // Refresh list
    } catch (error) {
      console.error(`Error saving ${title}:`, error);
      alert('Failed to save record. Check console for details.');
    }
  };

  return (
    <div className="crud-container">
      <div className="crud-header">
        <h2>{title}</h2>
        <button className="btn-primary" onClick={handleAdd}>
          <Plus size={20} /> Add New
        </button>
      </div>

      <div className="data-table-container">
        <div className="table-header-actions">
          <div className="search-box">
            <Search className="icon" size={18} />
            <input 
              type="text" 
              placeholder={`Search ${title}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>
        ) : (
          <DataTable 
            data={data} 
            columns={columns} 
            onEdit={handleEdit} 
            onDelete={handleDelete} 
          />
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingRecord ? `Edit ${title}` : `Add New ${title}`}
      >
        <DynamicForm 
          fields={fields} 
          initialData={editingRecord} 
          onSubmit={handleSubmit}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default CrudPage;

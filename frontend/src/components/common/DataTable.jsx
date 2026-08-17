import React from 'react';
import { Edit, Trash2 } from 'lucide-react';

const DataTable = ({ data, columns, onEdit, onDelete }) => {
  return (
    <div className="data-table-wrapper" style={{ overflowX: 'auto' }}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + 1} style={{ textAlign: 'center', padding: '2rem' }}>
                No records found.
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr key={row.id || index}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
                <td className="actions-cell">
                  <button className="action-btn edit" onClick={() => onEdit(row)} title="Edit">
                    <Edit size={16} />
                  </button>
                  <button className="action-btn delete" onClick={() => onDelete(row)} title="Delete">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;

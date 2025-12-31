import React, { useState } from 'react';
import '../AdminConfig.css';

/**
 * Reusable CRUD Table Component
 * Displays data in a table with add, edit, delete operations
 */
const CRUDTable = ({
    items = [],
    columns = [],
    onAdd,
    onEdit,
    onDelete,
    loading = false,
    title = 'Manage Items',
    addButtonText = 'Add New'
}) => {
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({});

    const handleAdd = () => {
        setEditingItem(null);
        setFormData({});
        setShowModal(true);
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData(item);
        setShowModal(true);
    };

    const handleDelete = (item) => {
        if (window.confirm(`Are you sure you want to delete "${item[columns[0].key]}"?`)) {
            onDelete(item.id);
        }
    };

    const handleSave = () => {
        if (editingItem) {
            onEdit(editingItem.id, formData);
        } else {
            onAdd(formData);
        }
        setShowModal(false);
        setFormData({});
        setEditingItem(null);
    };

    const handleCancel = () => {
        setShowModal(false);
        setFormData({});
        setEditingItem(null);
    };

    const handleInputChange = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="crud-table-container">
            <div className="crud-header">
                <h3>{title}</h3>
                <button onClick={handleAdd} className="btn-add">
                    {addButtonText}
                </button>
            </div>

            <table className="crud-table">
                <thead>
                    <tr>
                        {columns.map(col => (
                            <th key={col.key}>{col.label}</th>
                        ))}
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length + 1} className="no-data">
                                No items found. Click "{addButtonText}" to create one.
                            </td>
                        </tr>
                    ) : (
                        items.map(item => (
                            <tr key={item.id}>
                                {columns.map(col => (
                                    <td key={col.key}>
                                        {col.render ? col.render(item[col.key], item) : item[col.key]}
                                    </td>
                                ))}
                                <td className="actions">
                                    <button onClick={() => handleEdit(item)} className="btn-edit-small">
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(item)} className="btn-delete-small">
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {showModal && (
                <div className="modal-overlay" onClick={handleCancel}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
                        <div className="modal-body">
                            {columns.map(col => (
                                <div key={col.key} className="form-group">
                                    <label>{col.label}</label>
                                    {col.type === 'select' ? (
                                        <select
                                            value={formData[col.key] || ''}
                                            onChange={(e) => handleInputChange(col.key, e.target.value)}
                                        >
                                            <option value="">Select...</option>
                                            {col.options?.map(opt => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    ) : col.type === 'checkbox' ? (
                                        <input
                                            type="checkbox"
                                            checked={formData[col.key] || false}
                                            onChange={(e) => handleInputChange(col.key, e.target.checked)}
                                        />
                                    ) : (
                                        <input
                                            type={col.type || 'text'}
                                            value={formData[col.key] || ''}
                                            onChange={(e) => handleInputChange(col.key, e.target.value)}
                                            placeholder={col.placeholder}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                        <div className="modal-footer">
                            <button onClick={handleSave} className="btn-primary">
                                {editingItem ? 'Update' : 'Add'}
                            </button>
                            <button onClick={handleCancel} className="btn-secondary">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CRUDTable;

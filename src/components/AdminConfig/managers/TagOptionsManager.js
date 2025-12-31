import React from 'react';
import CRUDTable from '../shared/CRUDTable';
import useCRUDOperations from '../hooks/useCRUDOperations';

const defaultTagOptions = [
    { id: 1, code: 'YELLOW', name: 'Yellow', tagCount: 1, description: 'Single yellow tag', displayOrder: 1, isActive: true },
    { id: 2, code: 'DOUBLE_YELLOW', name: 'Double Yellow', tagCount: 2, description: 'Two yellow tags', displayOrder: 2, isActive: true },
    { id: 3, code: 'RED', name: 'Red', tagCount: 1, description: 'Single red tag', displayOrder: 3, isActive: true },
    { id: 4, code: 'BLUE', name: 'Blue', tagCount: 1, description: 'Single blue tag', displayOrder: 4, isActive: true }
];

const columns = [
    { key: 'code', label: 'Code', type: 'text', placeholder: 'e.g., YELLOW' },
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Tag name' },
    { key: 'tagCount', label: 'Tag Count', type: 'number', placeholder: 'Number of tags' },
    { key: 'description', label: 'Description', type: 'text', placeholder: 'Description' },
    { key: 'displayOrder', label: 'Display Order', type: 'number', placeholder: 'Order' },
    { key: 'isActive', label: 'Active', type: 'checkbox', render: (value) => (value ? '✓' : '✗') }
];

const TagOptionsManager = () => {
    const { items, loading, addItem, updateItem, deleteItem } =
        useCRUDOperations('tagOptions', defaultTagOptions);

    return (
        <CRUDTable
            items={items}
            columns={columns}
            onAdd={addItem}
            onEdit={updateItem}
            onDelete={deleteItem}
            loading={loading}
            title="Tag Options"
            addButtonText="Add Tag Option"
        />
    );
};

export default TagOptionsManager;

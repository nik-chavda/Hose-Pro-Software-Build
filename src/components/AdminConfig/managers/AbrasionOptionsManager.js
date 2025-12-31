import React from 'react';
import CRUDTable from '../shared/CRUDTable';
import useCRUDOperations from '../hooks/useCRUDOperations';

const defaultAbrasionOptions = [
    { id: 1, code: 'BURST', name: 'Burst Protection', description: 'Burst protection sleeve', displayOrder: 1, isActive: true },
    { id: 2, code: 'FIRE', name: 'Fire Sleeve', description: 'Fire resistant sleeve', displayOrder: 2, isActive: true },
    { id: 3, code: 'NYLON', name: 'Nylon Sleeve', description: 'Nylon protective sleeve', displayOrder: 3, isActive: true },
    { id: 4, code: 'SPIRAL', name: 'Spiral Wrap', description: 'Spiral wrap protection', displayOrder: 4, isActive: true },
    { id: 5, code: 'SPIRAL_LIGHT', name: 'Spiral Wrap Light', description: 'Light duty spiral wrap', displayOrder: 5, isActive: true },
    { id: 6, code: 'SPRING', name: 'Spring Guard', description: 'Spring guard protection', displayOrder: 6, isActive: true },
    { id: 7, code: 'STAINLESS', name: 'Stainless Steel Braid', description: 'Stainless steel braid protection', displayOrder: 7, isActive: true }
];

const columns = [
    { key: 'code', label: 'Code', type: 'text', placeholder: 'e.g., BURST' },
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Option name' },
    { key: 'description', label: 'Description', type: 'text', placeholder: 'Description' },
    { key: 'displayOrder', label: 'Display Order', type: 'number', placeholder: 'Order' },
    { key: 'isActive', label: 'Active', type: 'checkbox', render: (value) => (value ? '✓' : '✗') }
];

const AbrasionOptionsManager = () => {
    const { items, loading, addItem, updateItem, deleteItem } =
        useCRUDOperations('abrasionOptions', defaultAbrasionOptions);

    return (
        <CRUDTable
            items={items}
            columns={columns}
            onAdd={addItem}
            onEdit={updateItem}
            onDelete={deleteItem}
            loading={loading}
            title="Abrasion Protection Options"
            addButtonText="Add Abrasion Option"
        />
    );
};

export default AbrasionOptionsManager;

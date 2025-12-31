import React from 'react';
import CRUDTable from '../shared/CRUDTable';
import useCRUDOperations from '../hooks/useCRUDOperations';

const defaultHoseTypes = [
    { id: 1, code: 'SAE 100R12', name: 'SAE 100R12', description: 'High pressure', displayOrder: 1, isActive: true },
    { id: 2, code: 'SAE 100R14', name: 'SAE 100R14', description: 'Wire braid', displayOrder: 2, isActive: true },
    { id: 3, code: 'SAE 100R15', name: 'SAE 100R15', description: 'Wire braid', displayOrder: 3, isActive: true },
    { id: 4, code: 'SAE 100R16', name: 'SAE 100R16', description: 'Spiral wire', displayOrder: 4, isActive: true },
    { id: 5, code: 'SAE 100R17', name: 'SAE 100R17', description: 'Compact spiral', displayOrder: 5, isActive: true },
    { id: 6, code: '1000/0300', name: 'HP Hose', description: 'High pressure hose', displayOrder: 6, isActive: true },
    { id: 7, code: '1000/0200', name: 'LP Hose', description: 'Low pressure hose', displayOrder: 7, isActive: true }
];

const columns = [
    { key: 'code', label: 'Code', type: 'text', placeholder: 'e.g., SAE 100R12' },
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Hose type name' },
    { key: 'description', label: 'Description', type: 'text', placeholder: 'Description' },
    { key: 'displayOrder', label: 'Display Order', type: 'number', placeholder: 'Order' },
    { key: 'isActive', label: 'Active', type: 'checkbox', render: (value) => (value ? '✓' : '✗') }
];

const HoseTypesManager = () => {
    const { items, loading, addItem, updateItem, deleteItem } =
        useCRUDOperations('hoseTypes', defaultHoseTypes);

    return (
        <CRUDTable
            items={items}
            columns={columns}
            onAdd={addItem}
            onEdit={updateItem}
            onDelete={deleteItem}
            loading={loading}
            title="Hose Types"
            addButtonText="Add Hose Type"
        />
    );
};

export default HoseTypesManager;

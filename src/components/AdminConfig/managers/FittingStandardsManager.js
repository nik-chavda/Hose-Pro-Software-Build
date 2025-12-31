import React from 'react';
import CRUDTable from '../shared/CRUDTable';
import useCRUDOperations from '../hooks/useCRUDOperations';

const defaultStandards = [
    { id: 1, code: 'BSP', name: 'BSP', description: 'British Standard Pipe', displayOrder: 1, isActive: true },
    { id: 2, code: 'ORFS', name: 'ORFS', description: 'O-Ring Face Seal', displayOrder: 2, isActive: true },
    { id: 3, code: 'METRIC', name: 'METRIC', description: 'Metric fittings', displayOrder: 3, isActive: true },
    { id: 4, code: 'JIC', name: 'JIC', description: 'Joint Industry Council', displayOrder: 4, isActive: true },
    { id: 5, code: 'NPT', name: 'NPT', description: 'National Pipe Thread', displayOrder: 5, isActive: true }
];

const columns = [
    { key: 'code', label: 'Code', type: 'text', placeholder: 'e.g., ORFS' },
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Standard name' },
    { key: 'description', label: 'Description', type: 'text', placeholder: 'Description' },
    { key: 'displayOrder', label: 'Display Order', type: 'number', placeholder: 'Order' },
    { key: 'isActive', label: 'Active', type: 'checkbox', render: (value) => (value ? '✓' : '✗') }
];

const FittingStandardsManager = () => {
    const { items, loading, addItem, updateItem, deleteItem } =
        useCRUDOperations('fittingStandards', defaultStandards);

    return (
        <CRUDTable
            items={items}
            columns={columns}
            onAdd={addItem}
            onEdit={updateItem}
            onDelete={deleteItem}
            loading={loading}
            title="Fitting Standards"
            addButtonText="Add Fitting Standard"
        />
    );
};

export default FittingStandardsManager;

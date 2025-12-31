import React from 'react';
import CRUDTable from '../shared/CRUDTable';
import useCRUDOperations from '../hooks/useCRUDOperations';

const defaultShapes = [
    { id: 1, code: 'STRAIGHT', name: 'Straight', angle: 0, displayOrder: 1, isActive: true },
    { id: 2, code: '45', name: '45°', angle: 45, displayOrder: 2, isActive: true },
    { id: 3, code: '90', name: '90°', angle: 90, displayOrder: 3, isActive: true },
    { id: 4, code: '45_LONG', name: '45° Long', angle: 45, displayOrder: 4, isActive: true },
    { id: 5, code: 'CUSTOM', name: 'Custom', angle: null, displayOrder: 5, isActive: true }
];

const columns = [
    { key: 'code', label: 'Code', type: 'text', placeholder: 'e.g., 90' },
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Shape name' },
    { key: 'angle', label: 'Angle', type: 'number', placeholder: 'Degrees' },
    { key: 'displayOrder', label: 'Display Order', type: 'number', placeholder: 'Order' },
    { key: 'isActive', label: 'Active', type: 'checkbox', render: (value) => (value ? '✓' : '✗') }
];

const FittingShapesManager = () => {
    const { items, loading, addItem, updateItem, deleteItem } =
        useCRUDOperations('fittingShapes', defaultShapes);

    return (
        <CRUDTable
            items={items}
            columns={columns}
            onAdd={addItem}
            onEdit={updateItem}
            onDelete={deleteItem}
            loading={loading}
            title="Fitting Shapes"
            addButtonText="Add Fitting Shape"
        />
    );
};

export default FittingShapesManager;

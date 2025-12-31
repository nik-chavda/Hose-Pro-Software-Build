import React from 'react';
import CRUDTable from '../shared/CRUDTable';
import useCRUDOperations from '../hooks/useCRUDOperations';

// Default dash sizes data
const defaultDashSizes = [
    { id: 1, size: '-2', displayOrder: 1, isActive: true },
    { id: 2, size: '-3', displayOrder: 2, isActive: true },
    { id: 3, size: '-4', displayOrder: 3, isActive: true },
    { id: 4, size: '-5', displayOrder: 4, isActive: true },
    { id: 5, size: '-6', displayOrder: 5, isActive: true },
    { id: 6, size: '-7', displayOrder: 6, isActive: true },
    { id: 7, size: '-8', displayOrder: 7, isActive: true },
    { id: 8, size: '-10', displayOrder: 8, isActive: true },
    { id: 9, size: '-12', displayOrder: 9, isActive: true },
    { id: 10, size: '-14', displayOrder: 10, isActive: true },
    { id: 11, size: '-16', displayOrder: 11, isActive: true },
    { id: 12, size: '-18', displayOrder: 12, isActive: true },
    { id: 13, size: '-20', displayOrder: 13, isActive: true },
    { id: 14, size: '-24', displayOrder: 14, isActive: true },
    { id: 15, size: '-32', displayOrder: 15, isActive: true },
    { id: 16, size: '-40', displayOrder: 16, isActive: true },
    { id: 17, size: '-48', displayOrder: 17, isActive: true },
    { id: 18, size: '-56', displayOrder: 18, isActive: true },
    { id: 19, size: '-64', displayOrder: 19, isActive: true }
];

// Column configuration for the table
const columns = [
    {
        key: 'size',
        label: 'Dash Size',
        type: 'text',
        placeholder: 'e.g., -4'
    },
    {
        key: 'displayOrder',
        label: 'Display Order',
        type: 'number',
        placeholder: 'Order'
    },
    {
        key: 'isActive',
        label: 'Active',
        type: 'checkbox',
        render: (value) => (value ? '✓' : '✗')
    }
];

const DashSizesManager = () => {
    const {
        items,
        loading,
        addItem,
        updateItem,
        deleteItem
    } = useCRUDOperations('dashSizes', defaultDashSizes);

    return (
        <CRUDTable
            items={items}
            columns={columns}
            onAdd={addItem}
            onEdit={updateItem}
            onDelete={deleteItem}
            loading={loading}
            title="Dash Sizes"
            addButtonText="Add Dash Size"
        />
    );
};

export default DashSizesManager;

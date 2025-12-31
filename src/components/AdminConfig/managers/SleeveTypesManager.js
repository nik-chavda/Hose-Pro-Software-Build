import React from 'react';
import CRUDTable from '../shared/CRUDTable';
import useCRUDOperations from '../hooks/useCRUDOperations';

const defaultSleeveTypes = [
    { id: 1, code: 'BURST_PROTECTION', name: 'Burst Protection Sleeve', description: 'Protection against burst', displayOrder: 1, isActive: true },
    { id: 2, code: 'FIRE_SLEEVE', name: 'Fire Sleeve', description: 'Fire resistant', displayOrder: 2, isActive: true },
    { id: 3, code: 'NYLON_SLEEVE', name: 'Nylon Sleeve', description: 'Nylon abrasion sleeve', displayOrder: 3, isActive: true },
    { id: 4, code: 'SPIRAL_WRAP', name: 'Spiral Wrap', description: 'Spiral wrap protection', displayOrder: 4, isActive: true },
    { id: 5, code: 'SPIRAL_WRAP_LIGHT', name: 'Spiral Wrap Light', description: 'Light duty spiral wrap', displayOrder: 5, isActive: true },
    { id: 6, code: 'SPRING_GUARD', name: 'Spring Guard', description: 'Spring guard protection', displayOrder: 6, isActive: true },
    { id: 7, code: 'SS_BRAID', name: 'Stainless Steel Braid', description: 'SS braided sleeve', displayOrder: 7, isActive: true }
];

const columns = [
    { key: 'code', label: 'Code', type: 'text', placeholder: 'e.g., FIRE_SLEEVE' },
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Sleeve type name' },
    { key: 'description', label: 'Description', type: 'text', placeholder: 'Description' },
    { key: 'displayOrder', label: 'Display Order', type: 'number', placeholder: 'Order' },
    { key: 'isActive', label: 'Active', type: 'checkbox', render: (value) => (value ? '✓' : '✗') }
];

const SleeveTypesManager = () => {
    const { items, loading, addItem, updateItem, deleteItem } =
        useCRUDOperations('sleeveTypes', defaultSleeveTypes);

    return (
        <CRUDTable
            items={items}
            columns={columns}
            onAdd={addItem}
            onEdit={updateItem}
            onDelete={deleteItem}
            loading={loading}
            title="Sleeve Types"
            addButtonText="Add Sleeve Type"
        />
    );
};

export default SleeveTypesManager;

import React, { useState } from 'react';
import './AdminConfig.css';

// Import all manager components
import DashSizesManager from './managers/DashSizesManager';
import HoseTypesManager from './managers/HoseTypesManager';
import FittingStandardsManager from './managers/FittingStandardsManager';
import FittingShapesManager from './managers/FittingShapesManager';
import SleeveTypesManager from './managers/SleeveTypesManager';
import TagOptionsManager from './managers/TagOptionsManager';
import AbrasionOptionsManager from './managers/AbrasionOptionsManager';

/**
 * Main AdminConfig Container
 * Manages tab navigation for all configuration managers
 */
const AdminConfig = () => {
    const [activeTab, setActiveTab] = useState('dashSizes');

    // Tab configuration
    const tabs = [
        { id: 'dashSizes', label: 'Dash Sizes', component: DashSizesManager },
        { id: 'hoseTypes', label: 'Hose Types', component: HoseTypesManager },
        { id: 'fittingStandards', label: 'Fitting Standards', component: FittingStandardsManager },
        { id: 'fittingShapes', label: 'Fitting Shapes', component: FittingShapesManager },
        { id: 'sleeveTypes', label: 'Sleeve Types', component: SleeveTypesManager },
        { id: 'tagOptions', label: 'Tag Options', component: TagOptionsManager },
        { id: 'abrasionOptions', label: 'Abrasion Options', component: AbrasionOptionsManager }
    ];

    // Get active component
    const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

    return (
        <div className="admin-config">
            <div className="admin-header">
                <h2>Admin Configuration</h2>
                <p>Manage master data and system configuration</p>
            </div>

            {/* Tab Navigation */}
            <div className="tab-navigation">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {ActiveComponent && <ActiveComponent />}
            </div>
        </div>
    );
};

export default AdminConfig;

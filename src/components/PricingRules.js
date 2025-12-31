import React, { useState, useEffect } from 'react';
import './AdminConfig/AdminConfig.css'; // Reuse table styles from new location

const PricingRules = () => {
    const [rules, setRules] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingRule, setEditingRule] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        ruleType: 'HOSE', // HOSE, FITTING, ASSEMBLY, SLEEVE, TAG
        partType: '',     // R1AT, BSP, etc.
        partSize: '',     // -4, -6 etc.
        costPrice: '',
        marginPercent: '',
        fixedPrice: '',
        isActive: true
    });

    useEffect(() => {
        fetchRules();
    }, []);

    const fetchRules = async () => {
        try {
            setLoading(true);
            const data = await window.electron.getAllPriceRules();
            setRules(data);
        } catch (error) {
            console.error('Error fetching rules:', error);
            alert('Failed to load pricing rules');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);

            const payload = {
                ...formData,
                costPrice: formData.costPrice ? parseFloat(formData.costPrice) : undefined,
                marginPercent: formData.marginPercent ? parseFloat(formData.marginPercent) : undefined,
                fixedPrice: formData.fixedPrice ? parseFloat(formData.fixedPrice) : undefined,
            };

            if (editingRule) {
                await window.electron.updatePriceRule(editingRule.id, payload);
            } else {
                await window.electron.createPriceRule(payload);
            }

            await fetchRules();
            closeModal();
            alert('Rule saved successfully!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to save rule');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this rule?')) return;
        try {
            await window.electron.deletePriceRule(id);
            fetchRules();
        } catch (error) {
            console.error('Delete error:', error);
            alert('Failed to delete rule');
        }
    };

    const openAddModal = () => {
        setEditingRule(null);
        setFormData({
            ruleType: 'HOSE',
            partType: '',
            partSize: '',
            costPrice: '',
            marginPercent: '',
            fixedPrice: '',
            isActive: true
        });
        setShowModal(true);
    };

    const openEditModal = (rule) => {
        setEditingRule(rule);
        setFormData({
            ruleType: rule.ruleType,
            partType: rule.partType || '',
            partSize: rule.partSize || '',
            costPrice: rule.costPrice || '',
            marginPercent: rule.marginPercent || '',
            fixedPrice: rule.fixedPrice || '',
            isActive: rule.isActive
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingRule(null);
    };

    return (
        <div className="admin-config">
            <div className="config-header">
                <h2>Pricing Rules Manager</h2>
                <button onClick={openAddModal} className="btn-primary">+ Add New Rule</button>
            </div>

            <div className="admin-table">
                <table>
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Part Detail</th>
                            <th>Size</th>
                            <th>Cost Price</th>
                            <th>Margin %</th>
                            <th>Fixed Price</th>
                            <th>Selling Price (Est)</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rules.map(rule => {
                            const cost = rule.costPrice || 0;
                            const margin = rule.marginPercent || 0;
                            const selling = rule.fixedPrice || (cost * (1 + margin / 100));

                            return (
                                <tr key={rule.id}>
                                    <td><span className={`badge ${rule.ruleType.toLowerCase()}`}>{rule.ruleType}</span></td>
                                    <td>{rule.partType || '-'}</td>
                                    <td>{rule.partSize || '-'}</td>
                                    <td>{rule.costPrice ? `$${rule.costPrice.toFixed(2)}` : '-'}</td>
                                    <td>{rule.marginPercent ? `${rule.marginPercent}%` : '-'}</td>
                                    <td>{rule.fixedPrice ? `$${rule.fixedPrice.toFixed(2)}` : '-'}</td>
                                    <td style={{ fontWeight: 'bold' }}>${selling.toFixed(2)}</td>
                                    <td>{rule.isActive ? '✅ Active' : '❌ Inactive'}</td>
                                    <td>
                                        <button onClick={() => openEditModal(rule)} className="btn-edit">Edit</button>
                                        <button onClick={() => handleDelete(rule.id)} className="btn-delete">Delete</button>
                                    </td>
                                </tr>
                            );
                        })}
                        {rules.length === 0 && !loading && (
                            <tr><td colSpan="9" style={{ textAlign: 'center' }}>No pricing rules found. Add one to start.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{editingRule ? 'Edit Rule' : 'Add Pricing Rule'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Rule Type</label>
                                <select name="ruleType" value={formData.ruleType} onChange={handleInputChange}>
                                    <option value="HOSE">Hose</option>
                                    <option value="FITTING">Fitting</option>
                                    <option value="ASSEMBLY">Assembly (Labor)</option>
                                    <option value="SLEEVE">Sleeve</option>
                                    <option value="TAG">Tag</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Part Type / Code (e.g. R1AT, BSP)</label>
                                <input
                                    name="partType"
                                    value={formData.partType}
                                    onChange={handleInputChange}
                                    disabled={formData.ruleType === 'TAG'}
                                    placeholder={formData.ruleType === 'HOSE' ? 'Hose Type (e.g. R1AT)' : 'Fitting Type'}
                                />
                            </div>

                            <div className="form-group">
                                <label>Part Size (e.g. -4)</label>
                                <input
                                    name="partSize"
                                    value={formData.partSize}
                                    onChange={handleInputChange}
                                    placeholder="-4, -6, etc."
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Cost Price ($)</label>
                                    <input
                                        type="number" step="0.01"
                                        name="costPrice"
                                        value={formData.costPrice}
                                        onChange={handleInputChange}
                                        disabled={!!formData.fixedPrice}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Margin (%)</label>
                                    <input
                                        type="number" step="0.1"
                                        name="marginPercent"
                                        value={formData.marginPercent}
                                        onChange={handleInputChange}
                                        disabled={!!formData.fixedPrice}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>OR Fixed Selling Price ($)</label>
                                <input
                                    type="number" step="0.01"
                                    name="fixedPrice"
                                    value={formData.fixedPrice}
                                    onChange={handleInputChange}
                                    placeholder="Overrides Cost + Margin"
                                    disabled={!!formData.costPrice || !!formData.marginPercent}
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleInputChange} />
                                    Active
                                </label>
                            </div>

                            <div className="modal-actions">
                                <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary" disabled={loading}>Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PricingRules;

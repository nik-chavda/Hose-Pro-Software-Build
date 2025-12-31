import React, { useState, useEffect } from 'react';
import { PricingService, DrawingService } from '../services';

const PricingEngine = () => {
  const [pricingRules, setPricingRules] = useState([]);
  const [hoseDrawings, setHoseDrawings] = useState([]);
  const [selectedHose, setSelectedHose] = useState(null);
  const [priceBreakdown, setPriceBreakdown] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  
  const [ruleFormData, setRuleFormData] = useState({
    name: '',
    hoseType: '',
    boreSize: '',
    pricePerMeter: '',
    fittingType: '',
    fittingSize: '',
    fittingPrice: '',
    sleevePrice: '',
    assemblyCost: '',
    marginPercent: '',
    isActive: true
  });

  const pricingService = new PricingService();
  const drawingService = new DrawingService();

  useEffect(() => {
    loadPricingData();
    loadHoseDrawings();
  }, []);

  const loadPricingData = async () => {
    try {
      setLoading(true);
      const rules = await window.electron.getAllPriceRules();
      setPricingRules(rules);
    } catch (err) {
      setError('Failed to load pricing rules');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadHoseDrawings = async () => {
    try {
      const drawings = await window.electron.getAllHoseDrawings();
      setHoseDrawings(drawings);
    } catch (err) {
      setError('Failed to load hose drawings');
      console.error(err);
    }
  };

  const handleRuleInputChange = (field, value) => {
    setRuleFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddRule = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const ruleData = {
        ...ruleFormData,
        boreSize: ruleFormData.boreSize ? parseInt(ruleFormData.boreSize) : null,
        pricePerMeter: ruleFormData.pricePerMeter ? parseFloat(ruleFormData.pricePerMeter) : null,
        fittingPrice: ruleFormData.fittingPrice ? parseFloat(ruleFormData.fittingPrice) : null,
        sleevePrice: ruleFormData.sleevePrice ? parseFloat(ruleFormData.sleevePrice) : null,
        assemblyCost: ruleFormData.assemblyCost ? parseFloat(ruleFormData.assemblyCost) : null,
        marginPercent: ruleFormData.marginPercent ? parseFloat(ruleFormData.marginPercent) : null,
        isActive: ruleFormData.isActive
      };
      
      await window.electron.createPriceRule(ruleData);
      await loadPricingData();
      resetRuleForm();
      setError(null);
    } catch (err) {
      setError('Failed to add pricing rule');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRule = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const ruleData = {
        ...ruleFormData,
        boreSize: ruleFormData.boreSize ? parseInt(ruleFormData.boreSize) : null,
        pricePerMeter: ruleFormData.pricePerMeter ? parseFloat(ruleFormData.pricePerMeter) : null,
        fittingPrice: ruleFormData.fittingPrice ? parseFloat(ruleFormData.fittingPrice) : null,
        sleevePrice: ruleFormData.sleevePrice ? parseFloat(ruleFormData.sleevePrice) : null,
        assemblyCost: ruleFormData.assemblyCost ? parseFloat(ruleFormData.assemblyCost) : null,
        marginPercent: ruleFormData.marginPercent ? parseFloat(ruleFormData.marginPercent) : null,
        isActive: ruleFormData.isActive
      };
      
      await window.electron.updatePriceRule(editingRule.id, ruleData);
      await loadPricingData();
      resetRuleForm();
      setError(null);
    } catch (err) {
      setError('Failed to update pricing rule');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRule = async (id) => {
    if (window.confirm('Are you sure you want to delete this pricing rule?')) {
      try {
        setLoading(true);
        await window.electron.deletePriceRule(id);
        await loadPricingData();
        setError(null);
      } catch (err) {
        setError('Failed to delete pricing rule');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleToggleRuleStatus = async (id, isActive) => {
    try {
      setLoading(true);
      await pricingService.togglePricingRuleStatus(id, !isActive);
      await loadPricingData();
      setError(null);
    } catch (err) {
      setError('Failed to update pricing rule status');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditRule = (rule) => {
    setEditingRule(rule);
    setRuleFormData({
      name: rule.name,
      hoseType: rule.hoseType || '',
      boreSize: rule.boreSize || '',
      pricePerMeter: rule.pricePerMeter || '',
      fittingType: rule.fittingType || '',
      fittingSize: rule.fittingSize || '',
      fittingPrice: rule.fittingPrice || '',
      sleevePrice: rule.sleevePrice || '',
      assemblyCost: rule.assemblyCost || '',
      marginPercent: rule.marginPercent || '',
      isActive: rule.isActive
    });
    setShowAddForm(true);
  };

  const handleCalculatePrice = async (hoseId) => {
    try {
      setLoading(true);
      const hose = hoseDrawings.find(d => d.id === hoseId);
      if (!hose) {
        throw new Error('Hose drawing not found');
      }
      
      const breakdown = await pricingService.calculateHosePrice(hose);
      setPriceBreakdown(breakdown);
      setSelectedHose(hose);
      setError(null);
    } catch (err) {
      setError('Failed to calculate price');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetRuleForm = () => {
    setRuleFormData({
      name: '',
      hoseType: '',
      boreSize: '',
      pricePerMeter: '',
      fittingType: '',
      fittingSize: '',
      fittingPrice: '',
      sleevePrice: '',
      assemblyCost: '',
      marginPercent: '',
      isActive: true
    });
    setEditingRule(null);
    setShowAddForm(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="pricing-engine">
      <h2>Pricing Engine</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      {/* Price Calculation Section */}
      <div className="calculation-section">
        <h3>Price Calculation</h3>
        
        <div className="calculation-controls">
          <div className="form-group">
            <label>Select Hose Drawing:</label>
            <select 
              value={selectedHose?.id || ''}
              onChange={(e) => handleCalculatePrice(parseInt(e.target.value))}
              disabled={loading}
            >
              <option value="">Select a hose drawing</option>
              {hoseDrawings.map(drawing => (
                <option key={drawing.id} value={drawing.id}>
                  {drawing.hoseCode} - {drawing.hoseType} -{Math.abs(drawing.boreSize)} ({drawing.length}mm)
                </option>
              ))}
            </select>
          </div>
          
          {priceBreakdown && (
            <div className="price-breakdown">
              <h4>Price Breakdown for {selectedHose?.hoseCode}</h4>
              
              <div className="breakdown-details">
                <div className="price-row">
                  <span className="label">Hose ({selectedHose?.length}mm):</span>
                  <span className="value">{formatCurrency(priceBreakdown.hosePrice)}</span>
                </div>
                
                <div className="price-row">
                  <span className="label">End A Fitting:</span>
                  <span className="value">{formatCurrency(priceBreakdown.fittingAPrice)}</span>
                </div>
                
                <div className="price-row">
                  <span className="label">End B Fitting:</span>
                  <span className="value">{formatCurrency(priceBreakdown.fittingBPrice)}</span>
                </div>
                
                {priceBreakdown.sleevePrice > 0 && (
                  <div className="price-row">
                    <span className="label">Sleeve/Protection:</span>
                    <span className="value">{formatCurrency(priceBreakdown.sleevePrice)}</span>
                  </div>
                )}
                
                <div className="price-row">
                  <span className="label">Assembly Cost:</span>
                  <span className="value">{formatCurrency(priceBreakdown.assemblyCost)}</span>
                </div>
                
                <div className="price-row subtotal">
                  <span className="label">Subtotal:</span>
                  <span className="value">{formatCurrency(priceBreakdown.subtotal)}</span>
                </div>
                
                <div className="price-row">
                  <span className="label">Margin ({priceBreakdown.marginPercent}%):</span>
                  <span className="value">{formatCurrency(priceBreakdown.marginAmount)}</span>
                </div>
                
                <div className="price-row total">
                  <span className="label">Final Price:</span>
                  <span className="value">{formatCurrency(priceBreakdown.finalPrice)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Pricing Rules Section */}
      <div className="rules-section">
        <div className="section-header">
          <h3>Pricing Rules</h3>
          <button onClick={() => setShowAddForm(true)}>Add Rule</button>
        </div>
        
        {showAddForm && (
          <div className="form-container">
            <h4>{editingRule ? 'Edit Pricing Rule' : 'Add Pricing Rule'}</h4>
            <form onSubmit={editingRule ? handleUpdateRule : handleAddRule}>
              <div className="form-group">
                <label>Rule Name:</label>
                <input
                  type="text"
                  value={ruleFormData.name}
                  onChange={(e) => handleRuleInputChange('name', e.target.value)}
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Hose Type (optional):</label>
                  <select
                    value={ruleFormData.hoseType}
                    onChange={(e) => handleRuleInputChange('hoseType', e.target.value)}
                  >
                    <option value="">Any Hose Type</option>
                    <option value="R1">R1</option>
                    <option value="R2">R2</option>
                    <option value="R3">R3</option>
                    <option value="R4">R4</option>
                    <option value="R5">R5</option>
                    <option value="R6">R6</option>
                    <option value="R12">R12</option>
                    <option value="R13">R13</option>
                    <option value="R14">R14</option>
                    <option value="R15">R15</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Bore Size (optional):</label>
                  <select
                    value={ruleFormData.boreSize}
                    onChange={(e) => handleRuleInputChange('boreSize', e.target.value)}
                  >
                    <option value="">Any Bore Size</option>
                    {[...Array(61)].map((_, i) => {
                      const size = -(i + 4);
                      return <option key={size} value={size}>{size}</option>;
                    })}
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label>Price Per Meter ($):</label>
                <input
                  type="number"
                  step="0.01"
                  value={ruleFormData.pricePerMeter}
                  onChange={(e) => handleRuleInputChange('pricePerMeter', e.target.value)}
                  placeholder="Leave blank if not applicable"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Fitting Type (optional):</label>
                  <select
                    value={ruleFormData.fittingType}
                    onChange={(e) => handleRuleInputChange('fittingType', e.target.value)}
                  >
                    <option value="">Any Fitting Type</option>
                    <option value="JIC">JIC</option>
                    <option value="ORFS">ORFS</option>
                    <option value="BSP">BSP</option>
                    <option value="NPT">NPT</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Fitting Size (optional):</label>
                  <select
                    value={ruleFormData.fittingSize}
                    onChange={(e) => handleRuleInputChange('fittingSize', e.target.value)}
                  >
                    <option value="">Any Fitting Size</option>
                    <option value="4">4</option>
                    <option value="6">6</option>
                    <option value="8">8</option>
                    <option value="10">10</option>
                    <option value="12">12</option>
                    <option value="16">16</option>
                    <option value="20">20</option>
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label>Fitting Price ($):</label>
                <input
                  type="number"
                  step="0.01"
                  value={ruleFormData.fittingPrice}
                  onChange={(e) => handleRuleInputChange('fittingPrice', e.target.value)}
                  placeholder="Leave blank if not applicable"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Sleeve Price ($):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={ruleFormData.sleevePrice}
                    onChange={(e) => handleRuleInputChange('sleevePrice', e.target.value)}
                    placeholder="Leave blank if not applicable"
                  />
                </div>
                
                <div className="form-group">
                  <label>Assembly Cost ($):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={ruleFormData.assemblyCost}
                    onChange={(e) => handleRuleInputChange('assemblyCost', e.target.value)}
                    placeholder="Leave blank if not applicable"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Margin Percentage (%):</label>
                <input
                  type="number"
                  step="0.1"
                  value={ruleFormData.marginPercent}
                  onChange={(e) => handleRuleInputChange('marginPercent', e.target.value)}
                  placeholder="Leave blank if not applicable"
                />
              </div>
              
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={ruleFormData.isActive}
                    onChange={(e) => handleRuleInputChange('isActive', e.target.checked)}
                  />
                  Active Rule
                </label>
              </div>
              
              <div className="form-actions">
                <button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editingRule ? 'Update' : 'Add')}
                </button>
                <button type="button" onClick={resetRuleForm} disabled={loading}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
        
        {loading && <div className="loading">Loading pricing rules...</div>}
        
        <div className="rules-list">
          {pricingRules.map(rule => (
            <div key={rule.id} className={`rule-card ${rule.isActive ? 'active' : 'inactive'}`}>
              <div className="rule-header">
                <h4>{rule.name}</h4>
                <div className="rule-status">
                  <span className={`status-indicator ${rule.isActive ? 'active' : 'inactive'}`}>
                    {rule.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              
              <div className="rule-details">
                {rule.hoseType && (
                  <div className="detail-row">
                    <span className="label">Hose Type:</span>
                    <span className="value">{rule.hoseType}</span>
                  </div>
                )}
                
                {rule.boreSize && (
                  <div className="detail-row">
                    <span className="label">Bore Size:</span>
                    <span className="value">-{Math.abs(rule.boreSize)}</span>
                  </div>
                )}
                
                {rule.pricePerMeter && (
                  <div className="detail-row">
                    <span className="label">Price/Meter:</span>
                    <span className="value">{formatCurrency(rule.pricePerMeter)}</span>
                  </div>
                )}
                
                {rule.fittingType && (
                  <div className="detail-row">
                    <span className="label">Fitting:</span>
                    <span className="value">{rule.fittingType} {rule.fittingSize || ''}</span>
                  </div>
                )}
                
                {rule.fittingPrice && (
                  <div className="detail-row">
                    <span className="label">Fitting Price:</span>
                    <span className="value">{formatCurrency(rule.fittingPrice)}</span>
                  </div>
                )}
                
                {(rule.sleevePrice || rule.assemblyCost || rule.marginPercent) && (
                  <div className="additional-prices">
                    {rule.sleevePrice && (
                      <div className="detail-row">
                        <span className="label">Sleeve:</span>
                        <span className="value">{formatCurrency(rule.sleevePrice)}</span>
                      </div>
                    )}
                    
                    {rule.assemblyCost && (
                      <div className="detail-row">
                        <span className="label">Assembly:</span>
                        <span className="value">{formatCurrency(rule.assemblyCost)}</span>
                      </div>
                    )}
                    
                    {rule.marginPercent && (
                      <div className="detail-row">
                        <span className="label">Margin:</span>
                        <span className="value">{rule.marginPercent}%</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="rule-actions">
                <button onClick={() => handleToggleRuleStatus(rule.id, rule.isActive)}>
                  {rule.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button onClick={() => handleEditRule(rule)}>Edit</button>
                <button onClick={() => handleDeleteRule(rule.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PricingEngine;
import React, { useState, useEffect } from 'react';
import { ValidationService, DrawingService } from '../services';

const ValidationEngine = () => {
  const [hoseDrawings, setHoseDrawings] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedHose, setSelectedHose] = useState(null);
  const [validationResults, setValidationResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showCustomRuleForm, setShowCustomRuleForm] = useState(false);
  
  const [customRuleData, setCustomRuleData] = useState({
    id: '',
    name: '',
    description: '',
    severity: 'warning'
  });

  const validationService = new ValidationService();
  const drawingService = new DrawingService();

  useEffect(() => {
    loadHoseDrawings();
    loadTemplates();
  }, []);

  const loadHoseDrawings = async () => {
    try {
      setLoading(true);
      const drawings = await window.electron.getAllHoseDrawings();
      setHoseDrawings(drawings);
    } catch (err) {
      setError('Failed to load hose drawings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      const data = await window.electron.getAllHoseTemplates();
      setTemplates(data);
    } catch (err) {
      setError('Failed to load templates');
      console.error(err);
    }
  };

  const handleValidateHose = async (hoseId) => {
    try {
      setLoading(true);
      const hose = hoseDrawings.find(d => d.id === hoseId);
      if (!hose) {
        throw new Error('Hose drawing not found');
      }
      
      const template = templates.find(t => t.id === hose.templateId);
      const results = await window.electron.validateHoseDrawing(hose);
      
      setValidationResults(results);
      setSelectedHose(hose);
      setError(null);
    } catch (err) {
      setError('Failed to validate hose drawing');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomRuleInputChange = (field, value) => {
    setCustomRuleData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddCustomRule = (e) => {
    e.preventDefault();
    try {
      const ruleDefinition = {
        name: customRuleData.name,
        description: customRuleData.description,
        severity: customRuleData.severity
      };
      
      validationService.addValidationRule(customRuleData.id, ruleDefinition);
      setShowCustomRuleForm(false);
      setCustomRuleData({
        id: '',
        name: '',
        description: '',
        severity: 'warning'
      });
    } catch (err) {
      setError('Failed to add custom rule');
      console.error(err);
    }
  };

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'error': return 'error';
      case 'warning': return 'warning';
      default: return 'info';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'error': return '❌';
      case 'warning': return '⚠️';
      default: return 'ℹ️';
    }
  };

  return (
    <div className="validation-engine">
      <h2>Validation & Engineering Rules</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      {/* Validation Controls */}
      <div className="validation-controls">
        <div className="form-group">
          <label>Select Hose Drawing to Validate:</label>
          <select 
            value={selectedHose?.id || ''}
            onChange={(e) => handleValidateHose(parseInt(e.target.value))}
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
        
        <button 
          onClick={() => setShowCustomRuleForm(!showCustomRuleForm)}
          className="custom-rule-btn"
        >
          {showCustomRuleForm ? 'Cancel' : 'Add Custom Rule'}
        </button>
      </div>
      
      {/* Custom Rule Form */}
      {showCustomRuleForm && (
        <div className="form-container">
          <h3>Add Custom Validation Rule</h3>
          <form onSubmit={handleAddCustomRule}>
            <div className="form-row">
              <div className="form-group">
                <label>Rule ID:</label>
                <input
                  type="text"
                  value={customRuleData.id}
                  onChange={(e) => handleCustomRuleInputChange('id', e.target.value)}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Rule Name:</label>
                <input
                  type="text"
                  value={customRuleData.name}
                  onChange={(e) => handleCustomRuleInputChange('name', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Description:</label>
              <textarea
                value={customRuleData.description}
                onChange={(e) => handleCustomRuleInputChange('description', e.target.value)}
                rows="3"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Severity:</label>
              <select
                value={customRuleData.severity}
                onChange={(e) => handleCustomRuleInputChange('severity', e.target.value)}
              >
                <option value="warning">Warning</option>
                <option value="error">Error</option>
                <option value="info">Info</option>
              </select>
            </div>
            
            <div className="form-actions">
              <button type="submit">Add Rule</button>
              <button type="button" onClick={() => setShowCustomRuleForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
      
      {/* Validation Results */}
      {validationResults.length > 0 && (
        <div className="validation-results">
          <h3>Validation Results for {selectedHose?.hoseCode}</h3>
          
          <div className="results-summary">
            <div className="passed-count">
              ✅ Passed: {validationResults.filter(r => r.passed).length}
            </div>
            <div className="failed-count">
              ❌ Failed: {validationResults.filter(r => !r.passed).length}
            </div>
          </div>
          
          <div className="results-list">
            {validationResults.map((result, index) => (
              <div 
                key={index} 
                className={`result-card ${result.passed ? 'passed' : 'failed'} ${getSeverityClass(result.rule.severity)}`}
              >
                <div className="result-header">
                  <span className="rule-icon">{getSeverityIcon(result.rule.severity)}</span>
                  <h4>{result.rule.name}</h4>
                  <span className={`status-badge ${result.passed ? 'passed' : 'failed'}`}>
                    {result.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
                
                <div className="result-message">
                  <p>{result.message}</p>
                </div>
                
                {result.details && (
                  <div className="result-details">
                    {Object.entries(result.details).map(([key, value]) => (
                      <div key={key} className="detail-item">
                        <span className="detail-key">{key}:</span>
                        <span className="detail-value">{value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Current Rules */}
      <div className="rules-section">
        <h3>Current Validation Rules</h3>
        
        <div className="rules-list">
          {Object.entries(validationService.getValidationRules()).map(([ruleId, rule]) => (
            <div key={ruleId} className={`rule-card ${getSeverityClass(rule.severity)}`}>
              <div className="rule-header">
                <span className="rule-icon">{getSeverityIcon(rule.severity)}</span>
                <h4>{rule.name}</h4>
                <span className={`severity-badge ${getSeverityClass(rule.severity)}`}>
                  {rule.severity.toUpperCase()}
                </span>
              </div>
              
              <div className="rule-description">
                <p>{rule.description}</p>
              </div>
              
              <div className="rule-id">
                <small>Rule ID: {ruleId}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ValidationEngine;
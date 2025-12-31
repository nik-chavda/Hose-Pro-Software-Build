import React from 'react';
import { calculateSleeveCoverage } from '../utils/partNameGenerator';

const SleeveConfiguration = ({
  formData,
  abrasionOptions,
  onSleeveChange,
  onAddSleeve,
  onRemoveSleeve
}) => {
  const coverage = calculateSleeveCoverage(formData);

  return (
    <div className="sleeves-config">
      <div className="sleeves-header">
        <h4>Sleeve Configuration</h4>
        <button onClick={onAddSleeve} className="btn-add" type="button">+ Add Sleeve</button>
      </div>

      {formData.sleeves.length > 0 && formData.lengthMm && (
        <div className={`coverage-summary ${coverage.exceeds ? 'warning' : ''}`}>
          <strong>Coverage Summary:</strong>
          <span>Total: {coverage.total}mm ({coverage.percentage}% of hose length)</span>
          {coverage.exceeds && (
            <span className="warning-text">⚠️ Warning: Total sleeve coverage exceeds hose length!</span>
          )}
        </div>
      )}

      {formData.sleeves.map((sleeve, index) => (
        <div key={sleeve.id} className="sleeve-item">
          <div className="sleeve-header">
            <h5>Sleeve {index + 1}</h5>
            <button
              onClick={() => onRemoveSleeve(sleeve.id)}
              className="btn-remove"
              type="button"
            >
              × Remove
            </button>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Sleeve Type *</label>
              <select
                value={sleeve.sleeveTypeId}
                onChange={(e) => onSleeveChange(sleeve.id, 'sleeveTypeId', e.target.value)}
              >
                <option value="">Select type</option>
                {abrasionOptions.filter(opt => opt.isActive).map(option => (
                  <option key={option.id} value={option.id}>{option.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Coverage Type</label>
              <select
                value={sleeve.coverageType}
                onChange={(e) => onSleeveChange(sleeve.id, 'coverageType', e.target.value)}
              >
                <option value="FULL">Full Length</option>
                <option value="CUSTOM">Custom</option>
              </select>
            </div>
          </div>

          {sleeve.coverageType === 'CUSTOM' && (
            <div className="form-row custom-coverage">
              <div className="form-group">
                <label>Start Reference</label>
                <select
                  value={sleeve.startReference}
                  onChange={(e) => onSleeveChange(sleeve.id, 'startReference', e.target.value)}
                >
                  <option value="END_A">From End A</option>
                  <option value="END_B">From End B</option>
                </select>
              </div>

              <div className="form-group">
                <label>Offset (mm)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Enter offset"
                  value={sleeve.offsetMm}
                  onChange={(e) => onSleeveChange(sleeve.id, 'offsetMm', e.target.value)}
                  onWheel={(e) => e.target.blur()}
                />
              </div>

              <div className="form-group">
                <label>Length (mm)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Enter length"
                  value={sleeve.lengthMm}
                  onChange={(e) => onSleeveChange(sleeve.id, 'lengthMm', e.target.value)}
                  onWheel={(e) => e.target.blur()}
                />
              </div>
            </div>
          )}
        </div>
      ))}

      {formData.sleeves.length === 0 && (
        <p className="empty-message">No sleeves added. Click "Add Sleeve" to add protection.</p>
      )}
    </div>
  );
};

export default SleeveConfiguration;

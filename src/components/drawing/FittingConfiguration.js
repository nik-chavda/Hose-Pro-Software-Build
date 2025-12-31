import React from 'react';

const FittingConfiguration = ({ formData, config, onChange, onCheckboxChange }) => {
  const { dashSizes, fittingStandards, fittingShapes } = config;

  const shouldShowPhaseAngle = () => {
    return formData.endAFittingShape && formData.endBFittingShape &&
           formData.endAFittingShape !== 'STRAIGHT' && formData.endBFittingShape !== 'STRAIGHT';
  };

  return (
    <>
      {/* Fitting Ends Configuration - Side by Side */}
      <section className="config-section">
        <h3>Fitting Configuration</h3>
        
        <div className="ends-container">
          {/* End A Configuration */}
          <div className="end-config">
            <h4>End A</h4>
            
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.endAUseSameSize}
                  onChange={() => onCheckboxChange('endAUseSameSize')}
                />
                Use same size as hose
              </label>
            </div>

            <div className="form-group">
              <label>Dash Size *</label>
              <select
                value={formData.endADashSize}
                onChange={(e) => onChange('endADashSize', e.target.value)}
                disabled={formData.endAUseSameSize}
              >
                <option value="">Select size</option>
                {dashSizes.filter(d => d.isActive).map(size => (
                  <option key={size.id} value={size.size}>{size.size}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fitting Standard *</label>
              <select
                value={formData.endAFittingStd}
                onChange={(e) => onChange('endAFittingStd', e.target.value)}
              >
                <option value="">Select standard</option>
                {fittingStandards.filter(f => f.isActive).map(std => (
                  <option key={std.id} value={std.code}>{std.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fitting Shape *</label>
              <select
                value={formData.endAFittingShape}
                onChange={(e) => onChange('endAFittingShape', e.target.value)}
              >
                <option value="">Select shape</option>
                {fittingShapes.filter(f => f.isActive).map(shape => (
                  <option key={shape.id} value={shape.code}>{shape.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fitting Sex</label>
              <select
                value={formData.endAFittingSex}
                onChange={(e) => onChange('endAFittingSex', e.target.value)}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
          </div>

          {/* End B Configuration */}
          <div className="end-config">
            <h4>End B</h4>
            
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.endBUseSameSize}
                  onChange={() => onCheckboxChange('endBUseSameSize')}
                />
                Use same size as hose
              </label>
            </div>

            <div className="form-group">
              <label>Dash Size *</label>
              <select
                value={formData.endBDashSize}
                onChange={(e) => onChange('endBDashSize', e.target.value)}
                disabled={formData.endBUseSameSize}
              >
                <option value="">Select size</option>
                {dashSizes.filter(d => d.isActive).map(size => (
                  <option key={size.id} value={size.size}>{size.size}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fitting Standard *</label>
              <select
                value={formData.endBFittingStd}
                onChange={(e) => onChange('endBFittingStd', e.target.value)}
              >
                <option value="">Select standard</option>
                {fittingStandards.filter(f => f.isActive).map(std => (
                  <option key={std.id} value={std.code}>{std.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fitting Shape *</label>
              <select
                value={formData.endBFittingShape}
                onChange={(e) => onChange('endBFittingShape', e.target.value)}
              >
                <option value="">Select shape</option>
                {fittingShapes.filter(f => f.isActive).map(shape => (
                  <option key={shape.id} value={shape.code}>{shape.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fitting Sex</label>
              <select
                value={formData.endBFittingSex}
                onChange={(e) => onChange('endBFittingSex', e.target.value)}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Phase Angle */}
      {shouldShowPhaseAngle() && (
        <section className="config-section">
          <h3>Phase Angle</h3>
          <div className="form-group">
            <label>Phase Angle (0-360°) *</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Enter angle (required)"
              value={formData.phaseAngle}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || (/^\d+$/.test(value) && parseInt(value) >= 0 && parseInt(value) <= 360)) {
                  onChange('phaseAngle', value);
                }
              }}
            />
            <span className="help-text">Enter 0 if there is no phase angle between fittings</span>
          </div>
        </section>
      )}
    </>
  );
};

export default FittingConfiguration;

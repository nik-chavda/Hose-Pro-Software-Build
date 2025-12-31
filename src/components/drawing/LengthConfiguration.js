import React from 'react';

const LengthConfiguration = ({ formData, onChange }) => {
  return (
    <section className="config-section">
      <h3>Hose Length</h3>

      <div className="form-row">
        <div className="form-group">
          <label>Length (mm) *</label>
          <input
            type="number"
            min="0"
            step="any"
            placeholder="Enter length in mm"
            value={formData.lengthMm}
            onChange={(e) => onChange('lengthMm', e.target.value)}
            onWheel={(e) => e.target.blur()} // Prevent scroll value change
          />
        </div>
      </div>
    </section>
  );
};

export default LengthConfiguration;

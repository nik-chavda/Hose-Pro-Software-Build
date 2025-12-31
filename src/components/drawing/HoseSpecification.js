import React from 'react';

const HoseSpecification = ({ formData, config, onChange }) => {
  const { dashSizes, hoseTypes } = config;

  return (
    <section className="config-section">
      <h3>Hose Specification</h3>
      
      <div className="form-row">
        <div className="form-group">
          <label>Hose Dash Size *</label>
          <select
            value={formData.hoseDashSize}
            onChange={(e) => onChange('hoseDashSize', e.target.value)}
          >
            <option value="">Select size</option>
            {dashSizes.filter(d => d.isActive).map(size => (
              <option key={size.id} value={size.size}>{size.size}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Hose Type *</label>
          <select
            value={formData.hoseTypeId}
            onChange={(e) => onChange('hoseTypeId', e.target.value)}
          >
            <option value="">Select type</option>
            {hoseTypes.filter(t => t.isActive).map(type => (
              <option key={type.id} value={type.id}>
                {type.name} ({type.code})
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
};

export default HoseSpecification;

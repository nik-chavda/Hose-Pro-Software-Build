import React from 'react';

const TagConfiguration = ({ formData, tagOptions, onChange }) => {
  return (
    <section className="config-section">
      <h3>Tag Marking</h3>
      
      <div className="form-group">
        <label>Tag Option</label>
        <select
          value={formData.tagOptionId}
          onChange={(e) => onChange('tagOptionId', e.target.value)}
        >
          <option value="">No tag</option>
          {tagOptions.filter(t => t.isActive).map(tag => (
            <option key={tag.id} value={tag.id}>{tag.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Additional Notes</label>
        <textarea
          rows="4"
          placeholder="Enter any additional notes or specifications"
          value={formData.notes}
          onChange={(e) => onChange('notes', e.target.value)}
        />
      </div>
    </section>
  );
};

export default TagConfiguration;

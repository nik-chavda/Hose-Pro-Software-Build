import React, { useState, useEffect } from 'react';

const TemplateManager = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    boreSizeMin: -4,
    boreSizeMax: -64,
    hoseType: 'R1',
    minWorkingPressure: 150,
    minBendRadius: 100
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await window.electron.getAllHoseTemplates();
      setTemplates(data);
    } catch (err) {
      setError('Failed to load templates');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDefaultTemplates = async () => {
    try {
      setLoading(true);
      // This would need to be implemented in main process
      await loadTemplates();
    } catch (err) {
      setError('Failed to create default templates');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Size') || name.includes('Pressure') || name.includes('Radius') 
        ? parseInt(value) 
        : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await window.electron.updateHoseTemplate(editingTemplate.id, formData);
      } else {
        await window.electron.createHoseTemplate(formData);
      }
      await loadTemplates();
      resetForm();
    } catch (err) {
      setError('Failed to save template');
      console.error(err);
    }
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      boreSizeMin: template.boreSizeMin,
      boreSizeMax: template.boreSizeMax,
      hoseType: template.hoseType,
      minWorkingPressure: template.minWorkingPressure,
      minBendRadius: template.minBendRadius
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      try {
        await window.electron.deleteHoseTemplate(id);
        await loadTemplates();
      } catch (err) {
        setError('Failed to delete template');
        console.error(err);
      }
    }
  };

  const resetForm = () => {
    setEditingTemplate(null);
    setFormData({
      name: '',
      boreSizeMin: -4,
      boreSizeMax: -64,
      hoseType: 'R1',
      minWorkingPressure: 150,
      minBendRadius: 100
    });
    setShowForm(false);
  };

  if (loading) {
    return <div className="template-manager">Loading templates...</div>;
  }

  return (
    <div className="template-manager">
      <div className="header">
        <h2>Hose Templates</h2>
        <div className="actions">
          <button onClick={() => setShowForm(true)}>Add Template</button>
          <button onClick={handleCreateDefaultTemplates}>Create Default Templates</button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <div className="form-container">
          <h3>{editingTemplate ? 'Edit Template' : 'Add New Template'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name:</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Bore Size Min:</label>
                <input
                  type="number"
                  name="boreSizeMin"
                  value={formData.boreSizeMin}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Bore Size Max:</label>
                <input
                  type="number"
                  name="boreSizeMax"
                  value={formData.boreSizeMax}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Hose Type:</label>
              <select
                name="hoseType"
                value={formData.hoseType}
                onChange={handleInputChange}
              >
                <option value="R1">R1</option>
                <option value="R2">R2</option>
                <option value="R3">R3</option>
                <option value="R4">R4</option>
                <option value="R5">R5</option>
                <option value="R6">R6</option>
                <option value="R7">R7</option>
                <option value="R8">R8</option>
                <option value="R9">R9</option>
                <option value="R10">R10</option>
                <option value="R12">R12</option>
                <option value="R13">R13</option>
                <option value="R14">R14</option>
                <option value="R15">R15</option>
                <option value="R16">R16</option>
                <option value="R17">R17</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Min Working Pressure (bar):</label>
                <input
                  type="number"
                  name="minWorkingPressure"
                  value={formData.minWorkingPressure}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Min Bend Radius (mm):</label>
                <input
                  type="number"
                  name="minBendRadius"
                  value={formData.minBendRadius}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit">Save</button>
              <button type="button" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="templates-list">
        <h3>Available Templates</h3>
        {templates.length === 0 ? (
          <p>No templates found. Create some templates to get started.</p>
        ) : (
          <div className="templates-grid">
            {templates.map(template => (
              <div key={template.id} className="template-card">
                <h4>{template.name}</h4>
                <div className="template-details">
                  <p><strong>Bore Size:</strong> {template.boreSizeMin} to {template.boreSizeMax}</p>
                  <p><strong>Hose Type:</strong> {template.hoseType}</p>
                  <p><strong>Min Pressure:</strong> {template.minWorkingPressure} bar</p>
                  <p><strong>Min Bend Radius:</strong> {template.minBendRadius} mm</p>
                </div>
                <div className="template-actions">
                  <button onClick={() => handleEdit(template)}>Edit</button>
                  <button onClick={() => handleDelete(template.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplateManager;
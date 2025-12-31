import React, { useState, useEffect, useRef } from 'react';
import DrawingService from '../services/drawing.service';

const DrawingEditor = () => {
  const canvasRef = useRef(null);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [drawingData, setDrawingData] = useState({
    templateId: '',
    boreSize: -4,
    hoseType: 'R1',
    length: 100,
    endAFitting: {
      type: 'JIC',
      size: '6',
      angle: 0,
      gender: 'Male'
    },
    endBFitting: {
      type: 'JIC',
      size: '6',
      angle: 0,
      gender: 'Male'
    },
    sleeve: '',
    pressureRating: 150
  });
  const [calculatedProperties, setCalculatedProperties] = useState(null);
  const [savedDrawings, setSavedDrawings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const drawingService = new DrawingService();

  useEffect(() => {
    loadTemplates();
    loadSavedDrawings();
  }, []);

  const loadTemplates = async () => {
    try {
      const data = await window.electron.getAllHoseTemplates();
      setTemplates(data);
      if (data.length > 0) {
        setSelectedTemplate(data[0]);
        setDrawingData(prev => ({
          ...prev,
          templateId: data[0].id
        }));
      }
    } catch (err) {
      setError('Failed to load templates');
      console.error(err);
    }
  };

  const loadSavedDrawings = async () => {
    try {
      const data = await window.electron.getAllHoseDrawings();
      setSavedDrawings(data);
    } catch (err) {
      setError('Failed to load saved drawings');
      console.error(err);
    }
  };

  const handleTemplateChange = (e) => {
    const templateId = parseInt(e.target.value);
    const template = templates.find(t => t.id === templateId);
    setSelectedTemplate(template);
    setDrawingData(prev => ({
      ...prev,
      templateId: templateId
    }));
  };

  const handleInputChange = (section, field, value) => {
    if (section) {
      setDrawingData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    } else {
      setDrawingData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleCalculateProperties = () => {
    const properties = drawingService.calculateBaseProperties(drawingData);
    setCalculatedProperties(properties);
  };

  const handleSaveDrawing = async () => {
    try {
      setLoading(true);
      // Generate SVG representation of the drawing
      const svgData = generateSVGRepresentation();
      
      const dataToSave = {
        ...drawingData,
        drawingSvg: svgData
      };
      
      await drawingService.createHoseDrawing(dataToSave);
      await loadSavedDrawings();
      setError(null);
    } catch (err) {
      setError('Failed to save drawing');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateSVGRepresentation = () => {
    // This is a simplified SVG generation
    // In a real implementation, this would create a proper 2D visualization
    return `<svg width="400" height="200" xmlns="http://www.w3.org/2000/svg">
      <rect x="50" y="50" width="${drawingData.length}" height="20" fill="#4a90e2" rx="10"/>
      <circle cx="50" cy="60" r="15" fill="#333"/>
      <circle cx="${50 + drawingData.length}" cy="60" r="15" fill="#333"/>
      <text x="200" y="30" text-anchor="middle" font-family="Arial" font-size="14">
        ${drawingData.hoseType} -${Math.abs(drawingData.boreSize)} | ${drawingData.length}mm
      </text>
    </svg>`;
  };

  const renderCanvas = () => {
    if (!canvasRef.current) return;
    
    // In a real implementation, this would render the actual 2D drawing
    // For now, we'll just show a placeholder
  };

  return (
    <div className="drawing-editor">
      <h2>Hose Drawing Editor</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="editor-container">
        <div className="controls-panel">
          <div className="control-group">
            <h3>Template Selection</h3>
            <div className="form-group">
              <label>Template:</label>
              <select 
                value={drawingData.templateId} 
                onChange={handleTemplateChange}
              >
                {templates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="control-group">
            <h3>Hose Parameters</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Bore Size:</label>
                <select 
                  value={drawingData.boreSize}
                  onChange={(e) => handleInputChange(null, 'boreSize', parseInt(e.target.value))}
                >
                  {[...Array(61)].map((_, i) => {
                    const size = -(i + 4);
                    return <option key={size} value={size}>{size}</option>;
                  })}
                </select>
              </div>
              
              <div className="form-group">
                <label>Hose Type:</label>
                <select 
                  value={drawingData.hoseType}
                  onChange={(e) => handleInputChange(null, 'hoseType', e.target.value)}
                >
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
            </div>
            
            <div className="form-group">
              <label>Length (mm):</label>
              <input 
                type="number" 
                value={drawingData.length}
                onChange={(e) => handleInputChange(null, 'length', parseFloat(e.target.value))}
                min="10"
                max="10000"
              />
            </div>
          </div>
          
          <div className="control-group">
            <h3>End Fittings</h3>
            <div className="fitting-controls">
              <div className="fitting-section">
                <h4>End A</h4>
                <div className="form-group">
                  <label>Type:</label>
                  <select 
                    value={drawingData.endAFitting.type}
                    onChange={(e) => handleInputChange('endAFitting', 'type', e.target.value)}
                  >
                    <option value="JIC">JIC</option>
                    <option value="ORFS">ORFS</option>
                    <option value="BSP">BSP</option>
                    <option value="NPT">NPT</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Size:</label>
                  <select 
                    value={drawingData.endAFitting.size}
                    onChange={(e) => handleInputChange('endAFitting', 'size', e.target.value)}
                  >
                    <option value="4">4</option>
                    <option value="6">6</option>
                    <option value="8">8</option>
                    <option value="10">10</option>
                    <option value="12">12</option>
                    <option value="16">16</option>
                    <option value="20">20</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Angle:</label>
                  <select 
                    value={drawingData.endAFitting.angle}
                    onChange={(e) => handleInputChange('endAFitting', 'angle', parseInt(e.target.value))}
                  >
                    <option value="0">0°</option>
                    <option value="45">45°</option>
                    <option value="90">90°</option>
                    <option value="180">180°</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Gender:</label>
                  <select 
                    value={drawingData.endAFitting.gender}
                    onChange={(e) => handleInputChange('endAFitting', 'gender', e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>
              
              <div className="fitting-section">
                <h4>End B</h4>
                <div className="form-group">
                  <label>Type:</label>
                  <select 
                    value={drawingData.endBFitting.type}
                    onChange={(e) => handleInputChange('endBFitting', 'type', e.target.value)}
                  >
                    <option value="JIC">JIC</option>
                    <option value="ORFS">ORFS</option>
                    <option value="BSP">BSP</option>
                    <option value="NPT">NPT</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Size:</label>
                  <select 
                    value={drawingData.endBFitting.size}
                    onChange={(e) => handleInputChange('endBFitting', 'size', e.target.value)}
                  >
                    <option value="4">4</option>
                    <option value="6">6</option>
                    <option value="8">8</option>
                    <option value="10">10</option>
                    <option value="12">12</option>
                    <option value="16">16</option>
                    <option value="20">20</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Angle:</label>
                  <select 
                    value={drawingData.endBFitting.angle}
                    onChange={(e) => handleInputChange('endBFitting', 'angle', parseInt(e.target.value))}
                  >
                    <option value="0">0°</option>
                    <option value="45">45°</option>
                    <option value="90">90°</option>
                    <option value="180">180°</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Gender:</label>
                  <select 
                    value={drawingData.endBFitting.gender}
                    onChange={(e) => handleInputChange('endBFitting', 'gender', e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          
          <div className="control-group">
            <h3>Additional Options</h3>
            <div className="form-group">
              <label>Sleeve/Protection:</label>
              <input 
                type="text" 
                value={drawingData.sleeve}
                onChange={(e) => handleInputChange(null, 'sleeve', e.target.value)}
                placeholder="e.g., Spiral Wrap, Braided Sleeve"
              />
            </div>
            
            <div className="form-group">
              <label>Pressure Rating (bar):</label>
              <input 
                type="number" 
                value={drawingData.pressureRating}
                onChange={(e) => handleInputChange(null, 'pressureRating', parseInt(e.target.value))}
                min="50"
                max="1000"
              />
            </div>
          </div>
          
          <div className="actions">
            <button onClick={handleCalculateProperties}>Calculate Properties</button>
            <button onClick={handleSaveDrawing} disabled={loading}>
              {loading ? 'Saving...' : 'Save Drawing'}
            </button>
          </div>
        </div>
        
        <div className="canvas-panel">
          <h3>Drawing Preview</h3>
          <div className="canvas-container">
            <div className="placeholder-canvas">
              <p>2D Drawing Visualization</p>
              <p>Hose: {drawingData.hoseType} -{Math.abs(drawingData.boreSize)}</p>
              <p>Length: {drawingData.length}mm</p>
              <p>End A: {drawingData.endAFitting.type} {drawingData.endAFitting.size} ({drawingData.endAFitting.angle}°)</p>
              <p>End B: {drawingData.endBFitting.type} {drawingData.endBFitting.size} ({drawingData.endBFitting.angle}°)</p>
            </div>
          </div>
          
          {calculatedProperties && (
            <div className="properties-display">
              <h3>Calculated Properties</h3>
              <div className="properties-grid">
                <div className="property-item">
                  <span className="label">Total Length:</span>
                  <span className="value">{calculatedProperties.totalLength} mm</span>
                </div>
                <div className="property-item">
                  <span className="label">Volume:</span>
                  <span className="value">{calculatedProperties.volume} cm³</span>
                </div>
                <div className="property-item">
                  <span className="label">Estimated Weight:</span>
                  <span className="value">{calculatedProperties.weight} kg</span>
                </div>
                <div className="property-item">
                  <span className="label">Pressure Rating:</span>
                  <span className="value">{calculatedProperties.pressureRating} bar</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="saved-drawings">
        <h3>Saved Drawings</h3>
        {savedDrawings.length === 0 ? (
          <p>No saved drawings yet.</p>
        ) : (
          <div className="drawings-list">
            {savedDrawings.map(drawing => (
              <div key={drawing.id} className="drawing-item">
                <div className="drawing-info">
                  <h4>{drawing.hoseCode}</h4>
                  <p>{drawing.hoseType} -{Math.abs(drawing.boreSize)} | {drawing.length}mm</p>
                  <p>Created: {new Date(drawing.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="drawing-actions">
                  <button>View</button>
                  <button>Clone</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DrawingEditor;
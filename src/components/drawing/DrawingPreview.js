import React, { useState, useEffect } from 'react';
import { shouldShowPhaseAngle } from '../utils/validationUtils';

const DrawingPreview = ({ formData, config, partName }) => {
  const { hoseTypes, fittingShapes } = config;
  const [renderKey, setRenderKey] = useState(0);

  // Force re-render when formData changes
  useEffect(() => {
    setRenderKey(prev => prev + 1);
  }, [
    formData.hoseDashSize,
    formData.hoseTypeId,
    formData.lengthMm,
    formData.endADashSize,
    formData.endAFittingStd,
    formData.endAFittingShape,
    formData.endAFittingSex,
    formData.endBDashSize,
    formData.endBFittingStd,
    formData.endBFittingShape,
    formData.endBFittingSex,
    formData.phaseAngle,
    formData.hasAbrasion,
    JSON.stringify(formData.sleeves),
    partName
  ]);

  const generateDrawingVisualization = () => {
    const hoseLength = parseFloat(formData.lengthMm) || 500;
    const scaleFactor = Math.min(800 / hoseLength, 1);
    const displayLength = hoseLength * scaleFactor;
    
    const endAShape = fittingShapes.find(s => s.code === formData.endAFittingShape);
    const endBShape = fittingShapes.find(s => s.code === formData.endBFittingShape);
    const endAAngle = endAShape?.angle || 0;
    const endBAngle = endBShape?.angle || 0;
    
    const hoseColor = '#4a90e2';
    const fittingColor = '#333';
    const sleeveColor = '#ff9800';
    
    return (
      <svg key={renderKey} width="900" height="300" viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" strokeWidth="0.5"/>
          </pattern>
          <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
            <polygon points="0 0, 10 5, 0 10" fill="#666" />
          </marker>
          <marker id="arrowhead-start" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto-start-reverse">
            <polygon points="0 0, 10 5, 0 10" fill="#666" />
          </marker>
        </defs>
        
        <rect width="900" height="300" fill="url(#grid)" />
        
        <g>
          {/* Hose center line */}
          <line x1="50" y1="150" x2={50 + displayLength} y2="150" stroke="#ccc" strokeWidth="1" strokeDasharray="5,5" />
          
          {/* Hose body */}
          <rect x="50" y="140" width={displayLength} height="20" fill={hoseColor} rx="3" opacity="0.7" />
          
          {/* Sleeve overlays */}
          {formData.hasAbrasion && formData.sleeves.map((sleeve, index) => {
            if (sleeve.coverageType === 'FULL') {
              return (
                <rect 
                  key={index}
                  x="50" 
                  y="138" 
                  width={displayLength} 
                  height="24" 
                  fill={sleeveColor} 
                  rx="3"
                  opacity="0.3"
                />
              );
            } else {
              const offset = (parseFloat(sleeve.offsetMm) || 0) * scaleFactor;
              const length = (parseFloat(sleeve.lengthMm) || 0) * scaleFactor;
              const startX = sleeve.startReference === 'END_A' ? 50 + offset : 50 + displayLength - offset - length;
              return (
                <rect 
                  key={index}
                  x={startX} 
                  y="138" 
                  width={length} 
                  height="24" 
                  fill={sleeveColor} 
                  rx="3"
                  opacity="0.3"
                />
              );
            }
          })}
          
          {/* End A Fitting */}
          <g>
            {endAAngle === 0 ? (
              <>
                <rect x="30" y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <circle cx="42" cy="150" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            ) : endAAngle === 45 ? (
              <>
                <rect x="30" y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <rect x="35" y="125" width="10" height="25" fill={fittingColor} rx="2" transform="rotate(-45 40 137.5)" />
                <circle cx="25" cy="130" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            ) : (
              <>
                <rect x="30" y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <rect x="40" y="115" width="10" height="25" fill={fittingColor} rx="2" />
                <circle cx="45" cy="115" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            )}
            <text x="42" y="180" fontSize="12" fill="#666" textAnchor="middle">End A</text>
            <text x="42" y="195" fontSize="10" fill="#999" textAnchor="middle">
              {formData.endAFittingStd} {endAShape?.name}
            </text>
          </g>
          
          {/* End B Fitting */}
          <g>
            {endBAngle === 0 ? (
              <>
                <rect x={50 + displayLength - 5} y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <circle cx={50 + displayLength + 13} cy="150" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            ) : endBAngle === 45 ? (
              <>
                <rect x={50 + displayLength - 5} y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <rect x={50 + displayLength + 5} y="125" width="10" height="25" fill={fittingColor} rx="2" transform={`rotate(45 ${50 + displayLength + 10} 137.5)`} />
                <circle cx={50 + displayLength + 25} cy="130" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            ) : (
              <>
                <rect x={50 + displayLength - 5} y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <rect x={50 + displayLength + 5} y="115" width="10" height="25" fill={fittingColor} rx="2" />
                <circle cx={50 + displayLength + 10} cy="115" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            )}
            <text x={50 + displayLength + 13} y="180" fontSize="12" fill="#666" textAnchor="middle">End B</text>
            <text x={50 + displayLength + 13} y="195" fontSize="10" fill="#999" textAnchor="middle">
              {formData.endBFittingStd} {endBShape?.name}
            </text>
          </g>
          
          {/* Length dimension line */}
          <g>
            <line x1="50" y1="30" x2={50 + displayLength} y2="30" stroke="#666" strokeWidth="1" markerEnd="url(#arrowhead)" markerStart="url(#arrowhead-start)" />
            <text x={50 + displayLength / 2} y="25" fontSize="14" fill="#333" textAnchor="middle" fontWeight="bold">
              {formData.lengthMm} mm
            </text>
          </g>
          
          {/* Hose info label */}
          <g>
            <rect x="350" y="240" width="200" height="50" fill="white" stroke="#ddd" strokeWidth="1" rx="4" />
            <text x="450" y="260" fontSize="12" fill="#333" textAnchor="middle" fontWeight="bold">
              {hoseTypes.find(t => t.id === parseInt(formData.hoseTypeId))?.name || 'N/A'} {formData.hoseDashSize}
            </text>
            <text x="450" y="277" fontSize="10" fill="#666" textAnchor="middle">
              Part Name: {partName}
            </text>
          </g>
        </g>
      </svg>
    );
  };

  return (
    <section className="config-section preview-section">
      <h3>Drawing Preview</h3>
      <div className="drawing-preview">
        {formData.hoseDashSize && formData.hoseTypeId && formData.lengthMm ? (
          generateDrawingVisualization()
        ) : (
          <p className="preview-placeholder">
            Fill in the required fields (Hose Dash Size, Hose Type, Length, and Fittings) to see the drawing preview
          </p>
        )}
      </div>
      <div className="preview-info">
        <p><strong>Part Name:</strong> {partName}</p>
        <p><strong>Hose:</strong> {hoseTypes.find(t => t.id === parseInt(formData.hoseTypeId))?.name || 'N/A'} {formData.hoseDashSize}</p>
        <p><strong>Length:</strong> {formData.lengthMm} mm</p>
        <p><strong>End A:</strong> {formData.endAFittingStd} {formData.endAFittingShape} ({formData.endAFittingSex})</p>
        <p><strong>End B:</strong> {formData.endBFittingStd} {formData.endBFittingShape} ({formData.endBFittingSex})</p>
        {shouldShowPhaseAngle(formData) && <p><strong>Phase Angle:</strong> {formData.phaseAngle}°</p>}
      </div>
    </section>
  );
};

export default DrawingPreview;

import React, { useState, useEffect } from 'react';
import './HoseDrawingConfig.css';

const HoseDrawingConfig = () => {
  // Configuration Options (from database)
  const [dashSizes, setDashSizes] = useState([]);
  const [hoseTypes, setHoseTypes] = useState([]);
  const [fittingStandards, setFittingStandards] = useState([]);
  const [fittingShapes, setFittingShapes] = useState([]);
  const [sleeveTypes, setSleeveTypes] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);
  const [abrasionOptions, setAbrasionOptions] = useState([]);
  const [fieldMappings, setFieldMappings] = useState({});

  // Form State
  const [formData, setFormData] = useState({
    // Hose Configuration
    hoseDashSize: '',
    hoseTypeId: '',
    
    // End A
    endADashSize: '',
    endAUseSameSize: true,
    endAFittingStd: '',
    endAFittingShape: '',
    endAFittingSex: 'FEMALE',
    
    // End B
    endBDashSize: '',
    endBUseSameSize: true,
    endBFittingStd: '',
    endBFittingShape: '',
    endBFittingSex: 'FEMALE',
    
    // Phase Angle
    phaseAngle: 0,
    
    // Hose Length
    lengthMm: '',
    lengthInch: '',
    lengthUnit: 'mm', // For toggle
    
    // Abrasion Protection
    hasAbrasion: false,
    sleeves: [],
    
    // Tag Marking
    tagOptionId: '',
    
    // Additional Notes
    notes: ''
  });

  const [validation, setValidation] = useState({
    errors: [],
    warnings: []
  });

  const [loading, setLoading] = useState(false);
  const [savedDrawings, setSavedDrawings] = useState([]);
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [currentDrawingId, setCurrentDrawingId] = useState(null);
  const [drawingStatus, setDrawingStatus] = useState('DRAFT'); // DRAFT, PENDING_APPROVAL, APPROVED

  // Load configuration options on mount
  useEffect(() => {
    loadConfigurationData();
    loadSavedDrawings();
    loadTemplates();

    // Listen for custom config update event (same window)
    const handleConfigUpdate = () => {
      loadConfigurationData();
    };

    window.addEventListener('configUpdated', handleConfigUpdate);

    return () => {
      window.removeEventListener('configUpdated', handleConfigUpdate);
    };
  }, []);

  // Auto-sync dash sizes when checkbox is checked
  useEffect(() => {
    if (formData.endAUseSameSize) {
      setFormData(prev => ({
        ...prev,
        endADashSize: prev.hoseDashSize
      }));
    }
  }, [formData.hoseDashSize, formData.endAUseSameSize]);

  useEffect(() => {
    if (formData.endBUseSameSize) {
      setFormData(prev => ({
        ...prev,
        endBDashSize: prev.hoseDashSize
      }));
    }
  }, [formData.hoseDashSize, formData.endBUseSameSize]);

  // Convert between mm and inch
  useEffect(() => {
    if (formData.lengthUnit === 'mm' && formData.lengthMm) {
      const inches = (parseFloat(formData.lengthMm) / 25.4).toFixed(2);
      setFormData(prev => ({ ...prev, lengthInch: inches }));
    } else if (formData.lengthUnit === 'inch' && formData.lengthInch) {
      const mm = (parseFloat(formData.lengthInch) * 25.4).toFixed(2);
      setFormData(prev => ({ ...prev, lengthMm: mm }));
    }
  }, [formData.lengthMm, formData.lengthInch, formData.lengthUnit]);

  const loadConfigurationData = async () => {
    try {
      // Load all configuration data from localStorage (managed by Admin Settings)
      const storedDashSizes = localStorage.getItem('dashSizes');
      const storedHoseTypes = localStorage.getItem('hoseTypes');
      const storedFittingStandards = localStorage.getItem('fittingStandards');
      const storedFittingShapes = localStorage.getItem('fittingShapes');
      const storedSleeveTypes = localStorage.getItem('sleeveTypes');
      const storedTagOptions = localStorage.getItem('tagOptions');
      const storedAbrasionOptions = localStorage.getItem('abrasionOptions');
      const storedFieldMappings = localStorage.getItem('fieldMappings');

      if (storedDashSizes) {
        setDashSizes(JSON.parse(storedDashSizes));
      }
      if (storedHoseTypes) {
        setHoseTypes(JSON.parse(storedHoseTypes));
      }
      if (storedFittingStandards) {
        setFittingStandards(JSON.parse(storedFittingStandards));
      }
      if (storedFittingShapes) {
        setFittingShapes(JSON.parse(storedFittingShapes));
      }
      if (storedSleeveTypes) {
        setSleeveTypes(JSON.parse(storedSleeveTypes));
      }
      if (storedTagOptions) {
        setTagOptions(JSON.parse(storedTagOptions));
      }
      if (storedAbrasionOptions) {
        setAbrasionOptions(JSON.parse(storedAbrasionOptions));
      }
      if (storedFieldMappings) {
        setFieldMappings(JSON.parse(storedFieldMappings));
      } else {
        // Default field mappings
        setFieldMappings({ TYPE: 'code', ENDA: 'code', ENDB: 'code', ABRASION: 'code' });
      }
    } catch (error) {
      console.error('Failed to load configuration data:', error);
    }
  };

  const loadSavedDrawings = async () => {
    try {
      // Load saved drawings from database
      setSavedDrawings([]);
    } catch (error) {
      console.error('Failed to load saved drawings:', error);
    }
  };

  const loadTemplates = async () => {
    try {
      // Load available templates
      // For now, load the example template
      const templates = [
        {
          id: 1,
          name: 'BSPP Female Straight to 90° Swivel',
          code: 'BSPP-ST-90-FEM-SWIV',
          description: 'High pressure hose assembly with BSPP female swivel fittings - straight to 90 degree configuration',
          filePath: '/templates/hose-drawing-template-example.json'
        }
      ];
      setAvailableTemplates(templates);
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  };

  const handleLoadTemplate = async (templateId) => {
    try {
      setLoading(true);
      
      // For now, load the hardcoded template
      // In production, this would fetch from file or database
      const template = {
        "hoseConfiguration": {
          "hoseType": "1000/0300",
          "dashSize": "-8",
          "maxWorkingPressure": 4100,
          "lengthMm": 15240,
          "lengthInch": 600
        },
        "endAConfiguration": {
          "dashSize": "-8",
          "useSameAsHoseDash": true,
          "fittingStandard": "BSPP",
          "fittingShape": "STRAIGHT",
          "fittingSex": "FEMALE"
        },
        "endBConfiguration": {
          "dashSize": "-8",
          "useSameAsHoseDash": true,
          "fittingStandard": "BSPP",
          "fittingShape": "90",
          "fittingSex": "FEMALE"
        },
        "phaseAngle": null,
        "abrasionProtection": {
          "hasAbrasion": false,
          "sleeves": []
        },
        "additionalNotes": "Max working pressure: 4100 PSI\nLength (overall): 600 inch"
      };

      // Find the matching hose type ID
      const hoseType = hoseTypes.find(ht => ht.code === template.hoseConfiguration.hoseType);

      // Apply template to form
      setFormData({
        hoseDashSize: template.hoseConfiguration.dashSize,
        hoseTypeId: hoseType ? hoseType.id.toString() : '',
        
        endADashSize: template.endAConfiguration.dashSize,
        endAUseSameSize: template.endAConfiguration.useSameAsHoseDash,
        endAFittingStd: template.endAConfiguration.fittingStandard,
        endAFittingShape: template.endAConfiguration.fittingShape,
        endAFittingSex: template.endAConfiguration.fittingSex,
        
        endBDashSize: template.endBConfiguration.dashSize,
        endBUseSameSize: template.endBConfiguration.useSameAsHoseDash,
        endBFittingStd: template.endBConfiguration.fittingStandard,
        endBFittingShape: template.endBConfiguration.fittingShape,
        endBFittingSex: template.endBConfiguration.fittingSex,
        
        phaseAngle: template.phaseAngle || 0,
        lengthMm: template.hoseConfiguration.lengthMm.toString(),
        lengthInch: template.hoseConfiguration.lengthInch.toString(),
        lengthUnit: 'mm',
        
        hasAbrasion: template.abrasionProtection.hasAbrasion,
        sleeves: template.abrasionProtection.sleeves || [],
        
        tagOptionId: '',
        notes: template.additionalNotes || ''
      });

      setSelectedTemplate(templateId);
      alert('Template loaded successfully! You can now modify the values as needed.');
    } catch (error) {
      console.error('Failed to load template:', error);
      alert('Failed to load template');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    validateForm({ ...formData, [field]: value });
  };

  const handleCheckboxChange = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleAddSleeve = () => {
    const newSleeve = {
      id: Date.now(),
      sleeveTypeId: '',
      coverageType: 'FULL',
      startReference: 'END_A',
      offsetMm: 0,
      lengthMm: parseFloat(formData.lengthMm) || 0
    };
    setFormData(prev => ({
      ...prev,
      sleeves: [...prev.sleeves, newSleeve]
    }));
  };

  const handleRemoveSleeve = (sleeveId) => {
    setFormData(prev => ({
      ...prev,
      sleeves: prev.sleeves.filter(s => s.id !== sleeveId)
    }));
  };

  const handleSleeveChange = (sleeveId, field, value) => {
    setFormData(prev => ({
      ...prev,
      sleeves: prev.sleeves.map(s =>
        s.id === sleeveId ? { ...s, [field]: value } : s
      )
    }));
  };

  // Calculate total sleeve coverage
  const calculateSleeveCoverage = () => {
    const hoseLength = parseFloat(formData.lengthMm) || 0;
    if (hoseLength === 0) return { total: 0, percentage: 0, exceeds: false };

    let totalCoverage = 0;
    formData.sleeves.forEach(sleeve => {
      if (sleeve.coverageType === 'FULL') {
        totalCoverage += hoseLength;
      } else if (sleeve.coverageType === 'CUSTOM') {
        const length = parseFloat(sleeve.lengthMm) || 0;
        totalCoverage += length;
      }
    });

    return {
      total: totalCoverage,
      percentage: Math.round((totalCoverage / hoseLength) * 100),
      exceeds: totalCoverage > hoseLength
    };
  };

  const validateForm = (data = formData) => {
    const errors = [];
    const warnings = [];

    // Required fields validation
    if (!data.hoseDashSize) errors.push('Hose dash size is required');
    if (!data.hoseTypeId) errors.push('Hose type is required');
    if (!data.endAFittingStd) errors.push('End A fitting standard is required');
    if (!data.endAFittingShape) errors.push('End A fitting shape is required');
    if (!data.endBFittingStd) errors.push('End B fitting standard is required');
    if (!data.endBFittingShape) errors.push('End B fitting shape is required');
    if (!data.lengthMm || parseFloat(data.lengthMm) <= 0) errors.push('Valid hose length is required');

    // Sleeve validation
    if (data.hasAbrasion && data.sleeves.length > 0) {
      let totalCoverage = 0;
      data.sleeves.forEach((sleeve, index) => {
        if (!sleeve.sleeveTypeId) {
          errors.push(`Sleeve ${index + 1}: Type is required`);
        }
        if (sleeve.coverageType === 'CUSTOM') {
          if (!sleeve.offsetMm && sleeve.offsetMm !== 0) {
            errors.push(`Sleeve ${index + 1}: Offset is required for custom coverage`);
          }
          if (!sleeve.lengthMm || parseFloat(sleeve.lengthMm) <= 0) {
            errors.push(`Sleeve ${index + 1}: Length is required for custom coverage`);
          }
          // Check if sleeve exceeds hose length
          const sleeveEnd = parseFloat(sleeve.offsetMm) + parseFloat(sleeve.lengthMm);
          if (sleeveEnd > parseFloat(data.lengthMm)) {
            errors.push(`Sleeve ${index + 1}: Coverage exceeds hose length`);
          }
        }
      });
    }

    setValidation({ errors, warnings });
    return errors.length === 0;
  };

  // Check if phase angle should be shown
  const shouldShowPhaseAngle = () => {
    // First check if both ends have been selected
    if (!formData.endAFittingShape || !formData.endBFittingShape) {
      return false; // Hide if either end hasn't been selected yet
    }
    
    const endAShape = fittingShapes.find(s => s.code === formData.endAFittingShape);
    const endBShape = fittingShapes.find(s => s.code === formData.endBFittingShape);
    
    // Show phase angle only if BOTH ends are non-straight
    const endAIsStraight = endAShape?.code === 'STRAIGHT';
    const endBIsStraight = endBShape?.code === 'STRAIGHT';
    
    return !endAIsStraight && !endBIsStraight;
  };

  const handleSaveDrawing = async () => {
    if (!validateForm()) {
      alert('Please fix validation errors before saving');
      return;
    }

    try {
      setLoading(true);
      
      // Generate part name
      const partName = generatePartName();
      
      const dataToSave = {
        ...formData,
        partName,
        status: 'DRAFT',
        source: 'MANUAL'
      };

      // Save via IPC (will be implemented later)
      // const savedDrawing = await window.electron.createHoseDrawing(dataToSave);
      
      console.log('Saving drawing:', dataToSave);
      
      // Simulate saving and getting ID
      const mockId = Date.now();
      setCurrentDrawingId(mockId);
      setDrawingStatus('DRAFT');
      
      alert('Drawing saved as DRAFT successfully! You can now submit for approval.');
      
      // Dispatch dashboard refresh event
      window.dispatchEvent(new Event('dashboardRefresh'));
      
      loadSavedDrawings();
    } catch (error) {
      console.error('Failed to save drawing:', error);
      alert('Failed to save drawing');
    } finally {
      setLoading(false);
    }
  };

  const handleAskForApproval = async () => {
    if (!currentDrawingId) {
      alert('Please save the drawing first before requesting approval');
      return;
    }

    if (!validateForm()) {
      alert('Please fix validation errors before requesting approval');
      return;
    }

    const confirmSubmit = window.confirm(
      'Submit this hose drawing for approval?\n\n' +
      'Once submitted:\n' +
      '- Admin will review it in the Reports tab\n' +
      '- If approved, it will be available in Hose Library for all users\n' +
      '- You cannot edit it until admin reviews it'
    );

    if (!confirmSubmit) return;

    try {
      setLoading(true);

      // Get current user from localStorage
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      
      // Load existing drawings
      const storedDrawings = JSON.parse(localStorage.getItem('hoseDrawings') || '[]');
      const drawingIndex = storedDrawings.findIndex(d => d.id === currentDrawingId);
      
      if (drawingIndex !== -1) {
        // Update existing drawing
        storedDrawings[drawingIndex].status = 'PENDING_APPROVAL';
        storedDrawings[drawingIndex].submittedForApprovalAt = new Date().toISOString();
        storedDrawings[drawingIndex].createdBy = currentUser.id;
      } else {
        // Create new drawing entry
        const newDrawing = {
          ...formData,
          id: currentDrawingId,
          partName: generatePartName(),
          status: 'PENDING_APPROVAL',
          source: 'MANUAL',
          submittedForApprovalAt: new Date().toISOString(),
          createdBy: currentUser.id,
          createdAt: new Date().toISOString(),
          resubmissionCount: 0,
          rejectionCount: 0
        };
        storedDrawings.push(newDrawing);
      }
      
      localStorage.setItem('hoseDrawings', JSON.stringify(storedDrawings));
      
      // Add notification for admin
      const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
      notifications.push({
        id: Date.now(),
        type: 'NEW_SUBMISSION',
        message: `${currentUser.name || currentUser.username} submitted a hose for approval`,
        timestamp: new Date().toISOString(),
        read: false
      });
      localStorage.setItem('notifications', JSON.stringify(notifications));
      
      setDrawingStatus('PENDING_APPROVAL');
      alert('Drawing submitted for approval!\n\nAdmin will review it in the Reports tab.');
      
      // Dispatch dashboard refresh event
      window.dispatchEvent(new Event('dashboardRefresh'));
      
      // Clear form after submission
      resetForm();
      setCurrentDrawingId(null);
    } catch (error) {
      console.error('Failed to submit for approval:', error);
      alert('Failed to submit for approval');
    } finally {
      setLoading(false);
    }
  };

  // Generate 2D drawing visualization
  const generateDrawingVisualization = () => {
    const hoseLength = parseFloat(formData.lengthMm) || 500;
    const scaleFactor = Math.min(800 / hoseLength, 1); // Scale to fit in view
    const displayLength = hoseLength * scaleFactor;
    
    // Get fitting angles
    const endAShape = fittingShapes.find(s => s.code === formData.endAFittingShape);
    const endBShape = fittingShapes.find(s => s.code === formData.endBFittingShape);
    const endAAngle = endAShape?.angle || 0;
    const endBAngle = endBShape?.angle || 0;
    
    const hoseColor = '#4a90e2';
    const fittingColor = '#333';
    const sleeveColor = '#ff9800';
    
    return (
      <svg width="900" height="300" viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">
        {/* Background grid */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="900" height="300" fill="url(#grid)" />
        
        {/* Main hose body */}
        <g>
          {/* Hose center line */}
          <line 
            x1="50" 
            y1="150" 
            x2={50 + displayLength} 
            y2="150" 
            stroke="#ccc" 
            strokeWidth="1" 
            strokeDasharray="5,5"
          />
          
          {/* Hose body */}
          <rect 
            x="50" 
            y="140" 
            width={displayLength} 
            height="20" 
            fill={hoseColor} 
            rx="3"
            opacity="0.7"
          />
          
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
              // Straight fitting
              <>
                <rect x="30" y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <circle cx="42" cy="150" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            ) : endAAngle === 45 ? (
              // 45 degree fitting
              <>
                <rect x="30" y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <rect 
                  x="35" 
                  y="125" 
                  width="10" 
                  height="25" 
                  fill={fittingColor} 
                  rx="2"
                  transform="rotate(-45 40 137.5)"
                />
                <circle cx="25" cy="130" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            ) : (
              // 90 degree fitting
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
              // Straight fitting
              <>
                <rect x={50 + displayLength - 5} y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <circle cx={50 + displayLength + 13} cy="150" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            ) : endBAngle === 45 ? (
              // 45 degree fitting
              <>
                <rect x={50 + displayLength - 5} y="145" width="25" height="10" fill={fittingColor} rx="2" />
                <rect 
                  x={50 + displayLength + 5} 
                  y="125" 
                  width="10" 
                  height="25" 
                  fill={fittingColor} 
                  rx="2"
                  transform={`rotate(45 ${50 + displayLength + 10} 137.5)`}
                />
                <circle cx={50 + displayLength + 25} cy="130" r="8" fill="none" stroke={fittingColor} strokeWidth="2" />
              </>
            ) : (
              // 90 degree fitting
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
              {formData.lengthMm} mm ({formData.lengthInch} inch)
            </text>
          </g>
          
          {/* Arrow markers */}
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
              <polygon points="0 0, 10 5, 0 10" fill="#666" />
            </marker>
            <marker id="arrowhead-start" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto-start-reverse">
              <polygon points="0 0, 10 5, 0 10" fill="#666" />
            </marker>
          </defs>
          
          {/* Hose info label */}
          <g>
            <rect x="350" y="240" width="200" height="50" fill="white" stroke="#ddd" strokeWidth="1" rx="4" />
            <text x="450" y="260" fontSize="12" fill="#333" textAnchor="middle" fontWeight="bold">
              {hoseTypes.find(t => t.id === parseInt(formData.hoseTypeId))?.name || 'N/A'} {formData.hoseDashSize}
            </text>
            <text x="450" y="277" fontSize="10" fill="#666" textAnchor="middle">
              Part Name: {generatePartName()}
            </text>
          </g>
        </g>
      </svg>
    );
  };

  const generatePartName = () => {
    // Get custom format from localStorage
    const customFormat = localStorage.getItem('partNameFormat') || 'HOSE -[DASH] [ENDA] [ENDB] [TYPE] [LENGTH]mm';
      
    // Helper function to get mapped field value
    const getMappedValue = (items, id, mappingKey) => {
      const item = items.find(i => i.id === parseInt(id));
      if (!item) return 'UNK';
        
      const mapping = fieldMappings[mappingKey] || 'code';
      return item[mapping] || item.code || 'UNK';
    };
      
    // Get hose type using field mapping
    const hoseTypeValue = getMappedValue(hoseTypes, formData.hoseTypeId, 'TYPE');
      
    // Get abrasion option using field mapping from first sleeve (if any)
    let abrasionValue = '';
    if (formData.hasAbrasion && formData.sleeves.length > 0 && formData.sleeves[0].sleeveTypeId) {
      abrasionValue = getMappedValue(abrasionOptions, formData.sleeves[0].sleeveTypeId, 'ABRASION');
    }
      
    // Smart fitting standard logic with field mappings:
    // - Use configured field mapping (code, name, or description)
    // - Only show fitting standards (not shapes)
    // - If both ends have same standard, show once
    // - If different, show both (End A first, then End B)
    let fittingStandardString = '';
    if (formData.endAFittingStd && formData.endBFittingStd) {
      // Get mapped values for fitting standards
      const endAStd = fittingStandards.find(f => f.code === formData.endAFittingStd);
      const endBStd = fittingStandards.find(f => f.code === formData.endBFittingStd);
        
      const endAMapping = fieldMappings.ENDA || 'code';
      const endBMapping = fieldMappings.ENDB || 'code';
        
      const endAValue = endAStd ? (endAStd[endAMapping] || endAStd.code) : formData.endAFittingStd;
      const endBValue = endBStd ? (endBStd[endBMapping] || endBStd.code) : formData.endBFittingStd;
        
      if (formData.endAFittingStd === formData.endBFittingStd && endAMapping === endBMapping) {
        // Same standard on both ends and same mapping - show once
        fittingStandardString = endAValue;
      } else {
        // Different standards or different mappings - show both (A then B)
        fittingStandardString = `${endAValue} ${endBValue}`;
      }
    } else if (formData.endAFittingStd) {
      const endAStd = fittingStandards.find(f => f.code === formData.endAFittingStd);
      const endAMapping = fieldMappings.ENDA || 'code';
      fittingStandardString = endAStd ? (endAStd[endAMapping] || endAStd.code) : formData.endAFittingStd;
    } else if (formData.endBFittingStd) {
      const endBStd = fittingStandards.find(f => f.code === formData.endBFittingStd);
      const endBMapping = fieldMappings.ENDB || 'code';
      fittingStandardString = endBStd ? (endBStd[endBMapping] || endBStd.code) : formData.endBFittingStd;
    }
      
    // Build End A and End B strings (with shapes for backward compatibility)
    const endAString = `${formData.endAFittingStd}${formData.endAFittingShape}`;
    const endBString = `${formData.endBFittingStd}${formData.endBFittingShape}`;
      
    // Replace tags with actual values
    let partName = customFormat
      .replace('[DASH]', formData.hoseDashSize.replace('-', ''))
      .replace('[TYPE]', hoseTypeValue)
      .replace('[LENGTH]', Math.round(formData.lengthMm).toString())
      .replace('[PHASE]', formData.phaseAngle ? formData.phaseAngle.toString() : '0')
      .replace('[ABRASION]', abrasionValue);
      
    // Replace [ENDA] and [ENDB] with smart fitting standard
    // If format has both [ENDA] and [ENDB], replace them with the smart string
    if (partName.includes('[ENDA]') && partName.includes('[ENDB]')) {
      // Replace [ENDA] with fitting standard(s) and remove [ENDB]
      partName = partName.replace('[ENDA]', fittingStandardString).replace('[ENDB]', '').replace(/\s+/g, ' ').trim();
    } else if (partName.includes('[ENDA]')) {
      partName = partName.replace('[ENDA]', endAString);
    } else if (partName.includes('[ENDB]')) {
      partName = partName.replace('[ENDB]', endBString);
    }
      
    return partName;
  };

  const resetForm = () => {
    setFormData({
      hoseDashSize: '',
      hoseTypeId: '',
      endADashSize: '',
      endAUseSameSize: true,
      endAFittingStd: '',
      endAFittingShape: '',
      endAFittingSex: 'FEMALE',
      endBDashSize: '',
      endBUseSameSize: true,
      endBFittingStd: '',
      endBFittingShape: '',
      endBFittingSex: 'FEMALE',
      phaseAngle: 0,
      lengthMm: '',
      lengthInch: '',
      lengthUnit: 'mm',
      hasAbrasion: false,
      sleeves: [],
      tagOptionId: '',
      notes: ''
    });
    setSelectedTemplate(null);
  };

  return (
    <div className="hose-drawing-config">
      <div className="config-header">
        <h2>Create Hose Drawing</h2>
        <div className="header-actions">
          {drawingStatus === 'PENDING_APPROVAL' && (
            <span className="status-badge pending">⏳ Pending Approval</span>
          )}
          {drawingStatus === 'APPROVED' && (
            <span className="status-badge approved">✓ Approved</span>
          )}
          <button onClick={resetForm} className="btn-secondary">Reset</button>
          <button 
            onClick={handleSaveDrawing} 
            disabled={loading || drawingStatus === 'PENDING_APPROVAL'} 
            className="btn-primary"
          >
            {loading ? 'Saving...' : 'Save as Draft'}
          </button>
          {currentDrawingId && drawingStatus === 'DRAFT' && (
            <button 
              onClick={handleAskForApproval} 
              disabled={loading} 
              className="btn-approval"
            >
              📤 Ask for Approval
            </button>
          )}
        </div>
      </div>

      {/* Validation Messages */}
      {validation.errors.length > 0 && (
        <div className="validation-errors">
          <h4>⚠ Errors:</h4>
          <ul>
            {validation.errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {validation.warnings.length > 0 && (
        <div className="validation-warnings">
          <h4>⚡ Warnings:</h4>
          <ul>
            {validation.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="config-content">
        {/* Hose Configuration Section */}
        <section className="config-section">
          <h3>Hose Configuration</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Hose Dash Size *</label>
              <select
                value={formData.hoseDashSize}
                onChange={(e) => handleInputChange('hoseDashSize', e.target.value)}
              >
                <option value="">Select dash size</option>
                {dashSizes.filter(d => d.isActive).map(size => (
                  <option key={size.id} value={size.size}>{size.size}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Hose Type *</label>
              <select
                value={formData.hoseTypeId}
                onChange={(e) => handleInputChange('hoseTypeId', e.target.value)}
              >
                <option value="">Select hose type</option>
                {hoseTypes.filter(t => t.isActive).map(type => (
                  <option key={type.id} value={type.id}>{type.name} ({type.code})</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Hose Ends Section */}
        <section className="config-section">
          <h3>Hose Ends Configuration</h3>
          <div className="ends-container">
            {/* End A */}
            <div className="end-config">
              <h4>End A</h4>
              
              <div className="form-group">
                <label>Dash Size</label>
                <div className="dash-size-group">
                  <select
                    value={formData.endADashSize}
                    onChange={(e) => handleInputChange('endADashSize', e.target.value)}
                    disabled={formData.endAUseSameSize}
                  >
                    <option value="">Select size</option>
                    {dashSizes.filter(d => d.isActive).map(size => (
                      <option key={size.id} value={size.size}>{size.size}</option>
                    ))}
                  </select>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.endAUseSameSize}
                      onChange={() => handleCheckboxChange('endAUseSameSize')}
                    />
                    Same as hose dash
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Fitting Standard *</label>
                <select
                  value={formData.endAFittingStd}
                  onChange={(e) => handleInputChange('endAFittingStd', e.target.value)}
                >
                  <option value="">Select standard</option>
                  {fittingStandards.filter(s => s.isActive).map(std => (
                    <option key={std.id} value={std.code}>{std.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Fitting Shape *</label>
                <select
                  value={formData.endAFittingShape}
                  onChange={(e) => handleInputChange('endAFittingShape', e.target.value)}
                >
                  <option value="">Select shape</option>
                  {fittingShapes.filter(s => s.isActive).map(shape => (
                    <option key={shape.id} value={shape.code}>{shape.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Fitting Sex</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="endAFittingSex"
                      value="MALE"
                      checked={formData.endAFittingSex === 'MALE'}
                      onChange={(e) => handleInputChange('endAFittingSex', e.target.value)}
                    />
                    Male
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="endAFittingSex"
                      value="FEMALE"
                      checked={formData.endAFittingSex === 'FEMALE'}
                      onChange={(e) => handleInputChange('endAFittingSex', e.target.value)}
                    />
                    Female
                  </label>
                </div>
              </div>
            </div>

            {/* End B */}
            <div className="end-config">
              <h4>End B</h4>
              
              <div className="form-group">
                <label>Dash Size</label>
                <div className="dash-size-group">
                  <select
                    value={formData.endBDashSize}
                    onChange={(e) => handleInputChange('endBDashSize', e.target.value)}
                    disabled={formData.endBUseSameSize}
                  >
                    <option value="">Select size</option>
                    {dashSizes.filter(d => d.isActive).map(size => (
                      <option key={size.id} value={size.size}>{size.size}</option>
                    ))}
                  </select>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.endBUseSameSize}
                      onChange={() => handleCheckboxChange('endBUseSameSize')}
                    />
                    Same as hose dash
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Fitting Standard *</label>
                <select
                  value={formData.endBFittingStd}
                  onChange={(e) => handleInputChange('endBFittingStd', e.target.value)}
                >
                  <option value="">Select standard</option>
                  {fittingStandards.filter(s => s.isActive).map(std => (
                    <option key={std.id} value={std.code}>{std.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Fitting Shape *</label>
                <select
                  value={formData.endBFittingShape}
                  onChange={(e) => handleInputChange('endBFittingShape', e.target.value)}
                >
                  <option value="">Select shape</option>
                  {fittingShapes.filter(s => s.isActive).map(shape => (
                    <option key={shape.id} value={shape.code}>{shape.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Fitting Sex</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="endBFittingSex"
                      value="MALE"
                      checked={formData.endBFittingSex === 'MALE'}
                      onChange={(e) => handleInputChange('endBFittingSex', e.target.value)}
                    />
                    Male
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="endBFittingSex"
                      value="FEMALE"
                      checked={formData.endBFittingSex === 'FEMALE'}
                      onChange={(e) => handleInputChange('endBFittingSex', e.target.value)}
                    />
                    Female
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Phase Angle */}
          {shouldShowPhaseAngle() && (
            <div className="form-group phase-angle-group">
              <label>Phase Angle (0° - 360°)</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Enter angle (0-360)"
                value={formData.phaseAngle}
                onChange={(e) => {
                  const value = e.target.value;
                  // Allow only integers
                  if (value === '' || /^\d*$/.test(value)) {
                    const numValue = value === '' ? 0 : parseInt(value);
                    if (numValue >= 0 && numValue <= 360) {
                      handleInputChange('phaseAngle', numValue);
                    }
                  }
                }}
              />
              <span className="help-text">Required when both ends are non-straight</span>
            </div>
          )}
        </section>

        {/* Hose Length Section */}
        <section className="config-section">
          <h3>Hose Length</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Length (mm) *</label>
              <input
                type="text"
                inputMode="decimal"
                pattern="[0-9]*\.?[0-9]*"
                placeholder="Enter length in mm"
                value={formData.lengthMm}
                onChange={(e) => {
                  const value = e.target.value;
                  // Allow only numbers and decimal point
                  if (value === '' || /^\d*\.?\d*$/.test(value)) {
                    handleInputChange('lengthMm', value);
                  }
                }}
                disabled={formData.lengthUnit === 'inch'}
              />
            </div>
            <div className="form-group">
              <label>Length (inch)</label>
              <input
                type="text"
                inputMode="decimal"
                pattern="[0-9]*\.?[0-9]*"
                placeholder="Enter length in inches"
                value={formData.lengthInch}
                onChange={(e) => {
                  const value = e.target.value;
                  // Allow only numbers and decimal point
                  if (value === '' || /^\d*\.?\d*$/.test(value)) {
                    handleInputChange('lengthInch', value);
                  }
                }}
                disabled={formData.lengthUnit === 'mm'}
              />
            </div>
            <div className="form-group">
              <label>Unit</label>
              <select
                value={formData.lengthUnit}
                onChange={(e) => handleInputChange('lengthUnit', e.target.value)}
              >
                <option value="mm">Millimeters</option>
                <option value="inch">Inches</option>
              </select>
            </div>
          </div>
        </section>

        {/* Abrasion Protection Section */}
        <section className="config-section">
          <h3>Abrasion / Sleeve Protection</h3>
          
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.hasAbrasion}
                onChange={() => handleCheckboxChange('hasAbrasion')}
              />
              Add Sleeve Configuration
            </label>
          </div>

          {formData.hasAbrasion && (
            <div className="sleeves-config">
              <div className="sleeves-header">
                <h4>Sleeve Configuration</h4>
                <button onClick={handleAddSleeve} className="btn-add" type="button">+ Add Sleeve</button>
              </div>

              {formData.sleeves.length > 0 && formData.lengthMm && (
                <div className={`coverage-summary ${calculateSleeveCoverage().exceeds ? 'warning' : ''}`}>
                  <strong>Coverage Summary:</strong>
                  <span>Total: {calculateSleeveCoverage().total}mm ({calculateSleeveCoverage().percentage}% of hose length)</span>
                  {calculateSleeveCoverage().exceeds && (
                    <span className="warning-text">⚠️ Warning: Total sleeve coverage exceeds hose length!</span>
                  )}
                </div>
              )}

              {formData.sleeves.map((sleeve, index) => (
                <div key={sleeve.id} className="sleeve-item">
                  <div className="sleeve-header">
                    <h5>Sleeve {index + 1}</h5>
                    <button
                      onClick={() => handleRemoveSleeve(sleeve.id)}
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
                        onChange={(e) => handleSleeveChange(sleeve.id, 'sleeveTypeId', e.target.value)}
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
                        onChange={(e) => handleSleeveChange(sleeve.id, 'coverageType', e.target.value)}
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
                          onChange={(e) => handleSleeveChange(sleeve.id, 'startReference', e.target.value)}
                        >
                          <option value="END_A">From End A</option>
                          <option value="END_B">From End B</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Offset (mm)</label>
                        <input
                          type="text"
                          inputMode="decimal"
                          pattern="[0-9]*\.?[0-9]*"
                          placeholder="Enter offset"
                          value={sleeve.offsetMm}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                              handleSleeveChange(sleeve.id, 'offsetMm', value);
                            }
                          }}
                        />
                      </div>

                      <div className="form-group">
                        <label>Length (mm)</label>
                        <input
                          type="text"
                          inputMode="decimal"
                          pattern="[0-9]*\.?[0-9]*"
                          placeholder="Enter length"
                          value={sleeve.lengthMm}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                              handleSleeveChange(sleeve.id, 'lengthMm', value);
                            }
                          }}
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
          )}
        </section>

        {/* Tag Marking Section */}
        <section className="config-section">
          <h3>Tag Marking</h3>
          <div className="form-group">
            <label>Tag Option</label>
            <select
              value={formData.tagOptionId}
              onChange={(e) => handleInputChange('tagOptionId', e.target.value)}
            >
              <option value="">No tag</option>
              {tagOptions.filter(t => t.isActive).map(tag => (
                <option key={tag.id} value={tag.id}>
                  {tag.name} {tag.tagCount > 1 ? `(${tag.tagCount} tags)` : ''}
                </option>
              ))}
            </select>
            <span className="help-text">Tag marking for identification during multi-hose assemblies</span>
          </div>
        </section>

        {/* Additional Notes Section */}
        <section className="config-section">
          <h3>Additional Notes</h3>
          <div className="form-group">
            <textarea
              rows="4"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Enter any additional notes or special instructions..."
            />
          </div>
        </section>

        {/* Template Selection */}
        {availableTemplates.length > 0 && (
          <section className="config-section template-load-section">
            <h3>📋 Load from Template</h3>
            <p className="section-description">Quick start with a pre-configured template</p>
            <div className="template-buttons">
              {availableTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => handleLoadTemplate(template.id)}
                  className={`btn-template ${selectedTemplate === template.id ? 'active' : ''}`}
                  disabled={loading}
                >
                  <div className="template-info">
                    <strong>{template.name}</strong>
                    <span>{template.description}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Drawing Preview */}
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
            <p><strong>Part Name:</strong> {generatePartName()}</p>
            <p><strong>Hose:</strong> {hoseTypes.find(t => t.id === parseInt(formData.hoseTypeId))?.name || 'N/A'} {formData.hoseDashSize}</p>
            <p><strong>Length:</strong> {formData.lengthMm} mm ({formData.lengthInch} inch)</p>
            <p><strong>End A:</strong> {formData.endAFittingStd} {formData.endAFittingShape} ({formData.endAFittingSex})</p>
            <p><strong>End B:</strong> {formData.endBFittingStd} {formData.endBFittingShape} ({formData.endBFittingSex})</p>
            {shouldShowPhaseAngle() && <p><strong>Phase Angle:</strong> {formData.phaseAngle}°</p>}
          </div>
        </section>
      </div>
    </div>
  );
};

export default HoseDrawingConfig;

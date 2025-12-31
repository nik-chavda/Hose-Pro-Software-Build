import React, { useState, useEffect } from 'react';
import './AdminConfig.css';

const AdminConfig = () => {
  const [activeTab, setActiveTab] = useState('dashSizes');
  const [dashSizes, setDashSizes] = useState([]);
  const [hoseTypes, setHoseTypes] = useState([]);
  const [fittingStandards, setFittingStandards] = useState([]);
  const [fittingShapes, setFittingShapes] = useState([]);
  const [sleeveTypes, setSleeveTypes] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);
  const [partNameFormat, setPartNameFormat] = useState('');
  const [partNameExample, setPartNameExample] = useState('');
  const [partNumberRules, setPartNumberRules] = useState([]);
  const [abrasionOptions, setAbrasionOptions] = useState([]);
  const [fieldMappings, setFieldMappings] = useState({
    TYPE: 'code',      // Options: code, name, description
    ENDA: 'code',      // Options: code, name, description
    ENDB: 'code',      // Options: code, name, description
    ABRASION: 'code'   // Options: code, name, description
  });

  const [editingItem, setEditingItem] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    // Load from localStorage (temporary storage until database is connected)
    const storedDashSizes = localStorage.getItem('dashSizes');
    const storedHoseTypes = localStorage.getItem('hoseTypes');
    const storedFittingStandards = localStorage.getItem('fittingStandards');
    const storedFittingShapes = localStorage.getItem('fittingShapes');
    const storedSleeveTypes = localStorage.getItem('sleeveTypes');
    const storedTagOptions = localStorage.getItem('tagOptions');
    const storedAbrasionOptions = localStorage.getItem('abrasionOptions');
    const storedPartNumberRules = localStorage.getItem('partNumberRules');
    const storedFieldMappings = localStorage.getItem('fieldMappings');

    // Initialize with defaults if empty
    if (storedDashSizes) {
      setDashSizes(JSON.parse(storedDashSizes));
    } else {
      const defaultDashSizes = [
        { id: 1, size: '-2', displayOrder: 1, isActive: true },
        { id: 2, size: '-3', displayOrder: 2, isActive: true },
        { id: 3, size: '-4', displayOrder: 3, isActive: true },
        { id: 4, size: '-5', displayOrder: 4, isActive: true },
        { id: 5, size: '-6', displayOrder: 5, isActive: true },
        { id: 6, size: '-7', displayOrder: 6, isActive: true },
        { id: 7, size: '-8', displayOrder: 7, isActive: true },
        { id: 8, size: '-10', displayOrder: 8, isActive: true },
        { id: 9, size: '-12', displayOrder: 9, isActive: true },
        { id: 10, size: '-14', displayOrder: 10, isActive: true },
        { id: 11, size: '-16', displayOrder: 11, isActive: true },
        { id: 12, size: '-18', displayOrder: 12, isActive: true },
        { id: 13, size: '-20', displayOrder: 13, isActive: true },
        { id: 14, size: '-24', displayOrder: 14, isActive: true },
        { id: 15, size: '-32', displayOrder: 15, isActive: true },
        { id: 16, size: '-40', displayOrder: 16, isActive: true },
        { id: 17, size: '-48', displayOrder: 17, isActive: true },
        { id: 18, size: '-56', displayOrder: 18, isActive: true },
        { id: 19, size: '-64', displayOrder: 19, isActive: true }
      ];
      setDashSizes(defaultDashSizes);
      localStorage.setItem('dashSizes', JSON.stringify(defaultDashSizes));
      window.dispatchEvent(new Event('configUpdated'));
    }

    if (storedHoseTypes) {
      setHoseTypes(JSON.parse(storedHoseTypes));
    } else {
      const defaultHoseTypes = [
        { id: 1, code: 'SAE 100R12', name: 'SAE 100R12', description: 'High pressure', displayOrder: 1, isActive: true },
        { id: 2, code: 'SAE 100R14', name: 'SAE 100R14', description: 'Wire braid', displayOrder: 2, isActive: true },
        { id: 3, code: 'SAE 100R15', name: 'SAE 100R15', description: 'Wire braid', displayOrder: 3, isActive: true },
        { id: 4, code: 'SAE 100R16', name: 'SAE 100R16', description: 'Spiral wire', displayOrder: 4, isActive: true },
        { id: 5, code: 'SAE 100R17', name: 'SAE 100R17', description: 'Compact spiral', displayOrder: 5, isActive: true },
        { id: 6, code: '1000/0300', name: 'HP Hose', description: 'High pressure hose', displayOrder: 6, isActive: true },
        { id: 7, code: '1000/0200', name: 'LP Hose', description: 'Low pressure hose', displayOrder: 7, isActive: true }
      ];
      setHoseTypes(defaultHoseTypes);
      localStorage.setItem('hoseTypes', JSON.stringify(defaultHoseTypes));
      window.dispatchEvent(new Event('configUpdated'));
    }

    if (storedFittingStandards) {
      setFittingStandards(JSON.parse(storedFittingStandards));
    } else {
      const defaultStandards = [
        { id: 1, code: 'BSP', name: 'BSP', description: 'British Standard Pipe', displayOrder: 1, isActive: true },
        { id: 2, code: 'ORFS', name: 'ORFS', description: 'O-Ring Face Seal', displayOrder: 2, isActive: true },
        { id: 3, code: 'METRIC', name: 'METRIC', description: 'Metric fittings', displayOrder: 3, isActive: true },
        { id: 4, code: 'JIC', name: 'JIC', description: 'Joint Industry Council', displayOrder: 4, isActive: true },
        { id: 5, code: 'NPT', name: 'NPT', description: 'National Pipe Thread', displayOrder: 5, isActive: true }
      ];
      setFittingStandards(defaultStandards);
      localStorage.setItem('fittingStandards', JSON.stringify(defaultStandards));
      window.dispatchEvent(new Event('configUpdated'));
    }

    if (storedFittingShapes) {
      setFittingShapes(JSON.parse(storedFittingShapes));
    } else {
      const defaultShapes = [
        { id: 1, code: 'STRAIGHT', name: 'Straight', angle: 0, displayOrder: 1, isActive: true },
        { id: 2, code: '45', name: '45°', angle: 45, displayOrder: 2, isActive: true },
        { id: 3, code: '90', name: '90°', angle: 90, displayOrder: 3, isActive: true },
        { id: 4, code: '45_LONG', name: '45° Long', angle: 45, displayOrder: 4, isActive: true },
        { id: 5, code: 'CUSTOM', name: 'Custom', angle: null, displayOrder: 5, isActive: true }
      ];
      setFittingShapes(defaultShapes);
      localStorage.setItem('fittingShapes', JSON.stringify(defaultShapes));
      window.dispatchEvent(new Event('configUpdated'));
    }

    if (storedSleeveTypes) {
      setSleeveTypes(JSON.parse(storedSleeveTypes));
    } else {
      const defaultSleeveTypes = [
        { id: 1, code: 'BURST_PROTECTION', name: 'Burst Protection Sleeve', description: 'Protection against burst', displayOrder: 1, isActive: true },
        { id: 2, code: 'FIRE_SLEEVE', name: 'Fire Sleeve', description: 'Fire resistant', displayOrder: 2, isActive: true },
        { id: 3, code: 'NYLON_SLEEVE', name: 'Nylon Sleeve', description: 'Nylon abrasion sleeve', displayOrder: 3, isActive: true },
        { id: 4, code: 'SPIRAL_WRAP', name: 'Spiral Wrap', description: 'Spiral wrap protection', displayOrder: 4, isActive: true },
        { id: 5, code: 'SPIRAL_WRAP_LIGHT', name: 'Spiral Wrap Light', description: 'Light duty spiral wrap', displayOrder: 5, isActive: true },
        { id: 6, code: 'SPRING_GUARD', name: 'Spring Guard', description: 'Spring guard protection', displayOrder: 6, isActive: true },
        { id: 7, code: 'SS_BRAID', name: 'Stainless Steel Braid', description: 'SS braided sleeve', displayOrder: 7, isActive: true }
      ];
      setSleeveTypes(defaultSleeveTypes);
      localStorage.setItem('sleeveTypes', JSON.stringify(defaultSleeveTypes));
      window.dispatchEvent(new Event('configUpdated'));
    }

    if (storedTagOptions) {
      setTagOptions(JSON.parse(storedTagOptions));
    } else {
      const defaultTagOptions = [
        { id: 1, code: 'YELLOW', name: 'Yellow', tagCount: 1, description: 'Single yellow tag', displayOrder: 1, isActive: true },
        { id: 2, code: 'DOUBLE_YELLOW', name: 'Double Yellow', tagCount: 2, description: 'Two yellow tags', displayOrder: 2, isActive: true },
        { id: 3, code: 'RED', name: 'Red', tagCount: 1, description: 'Single red tag', displayOrder: 3, isActive: true },
        { id: 4, code: 'BLUE', name: 'Blue', tagCount: 1, description: 'Single blue tag', displayOrder: 4, isActive: true }
      ];
      setTagOptions(defaultTagOptions);
      localStorage.setItem('tagOptions', JSON.stringify(defaultTagOptions));
      window.dispatchEvent(new Event('configUpdated'));
    }

    if (storedAbrasionOptions) {
      setAbrasionOptions(JSON.parse(storedAbrasionOptions));
    } else {
      const defaultAbrasionOptions = [
        { id: 1, code: 'BURST', name: 'Burst Protection', description: 'Burst protection sleeve', displayOrder: 1, isActive: true },
        { id: 2, code: 'FIRE', name: 'Fire Sleeve', description: 'Fire resistant sleeve', displayOrder: 2, isActive: true },
        { id: 3, code: 'NYLON', name: 'Nylon Sleeve', description: 'Nylon protective sleeve', displayOrder: 3, isActive: true },
        { id: 4, code: 'SPIRAL', name: 'Spiral Wrap', description: 'Spiral wrap protection', displayOrder: 4, isActive: true },
        { id: 5, code: 'SPIRAL_LIGHT', name: 'Spiral Wrap Light', description: 'Light duty spiral wrap', displayOrder: 5, isActive: true },
        { id: 6, code: 'SPRING', name: 'Spring Guard', description: 'Spring guard protection', displayOrder: 6, isActive: true },
        { id: 7, code: 'STAINLESS', name: 'Stainless Steel Braid', description: 'Stainless steel braid protection', displayOrder: 7, isActive: true }
      ];
      setAbrasionOptions(defaultAbrasionOptions);
      localStorage.setItem('abrasionOptions', JSON.stringify(defaultAbrasionOptions));
      window.dispatchEvent(new Event('configUpdated'));
    }

    if (storedPartNumberRules) {
      setPartNumberRules(JSON.parse(storedPartNumberRules));
    } else {
      const defaultRules = [
        { id: 1, name: 'Default Rule', template: 'H-{HoseType}-{DashSize}-{Length}', description: 'Default part number format', isActive: true, priority: 1 }
      ];
      setPartNumberRules(defaultRules);
      localStorage.setItem('partNumberRules', JSON.stringify(defaultRules));
    }

    // Load part name format
    const storedFormat = localStorage.getItem('partNameFormat');
    if (storedFormat) {
      setPartNameFormat(storedFormat);
    } else {
      const defaultFormat = 'HOSE -[DASH] [ENDA] [ENDB] [TYPE] [LENGTH]mm';
      setPartNameFormat(defaultFormat);
      localStorage.setItem('partNameFormat', defaultFormat);
    }
    updatePartNameExample(storedFormat || 'HOSE -[DASH] [ENDA] [ENDB] [TYPE] [LENGTH]mm');

    // Load field mappings
    if (storedFieldMappings) {
      setFieldMappings(JSON.parse(storedFieldMappings));
    } else {
      const defaultMappings = {
        TYPE: 'code',
        ENDA: 'code',
        ENDB: 'code',
        ABRASION: 'code'
      };
      setFieldMappings(defaultMappings);
      localStorage.setItem('fieldMappings', JSON.stringify(defaultMappings));
    }
  };

  const updatePartNameExample = (format) => {
    // Generate example based on format with smart fitting logic
    // If both ENDA and ENDB are present, show smart fitting standard
    let example = format;
    
    if (format.includes('[ENDA]') && format.includes('[ENDB]')) {
      // Smart mode: show only standards, not shapes
      // Example shows same standard (BSP) - so only one
      example = example
        .replace('[ENDA]', 'BSP')
        .replace('[ENDB]', '')
        .replace(/\s+/g, ' ')
        .trim();
    } else {
      // Fallback for single end
      example = example.replace('[ENDA]', 'BSPP90').replace('[ENDB]', 'ORFSST');
    }
    
    example = example
      .replace('[DASH]', '8')
      .replace('[TYPE]', '100R12')
      .replace('[LENGTH]', '15240')
      .replace('[PHASE]', '90');
    
    setPartNameExample(example);
  };

  const handlePartNameFormatChange = (value) => {
    setPartNameFormat(value);
    updatePartNameExample(value);
  };

  const savePartNameFormat = () => {
    localStorage.setItem('partNameFormat', partNameFormat);
    window.dispatchEvent(new Event('configUpdated'));
    alert('Part name format saved successfully!');
  };

  const insertTag = (tag) => {
    const newFormat = partNameFormat + tag;
    handlePartNameFormatChange(newFormat);
  };

  // CRUD Functions
  const openAddModal = (type) => {
    setEditingItem(null);
    setFormData({});
    setFormErrors({});
    setActiveTab(type);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({ ...item });
    setFormErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({});
    setFormErrors({});
  };

  const validateForm = () => {
    const errors = {};
    
    switch (activeTab) {
      case 'dashSizes':
        if (!formData.size || formData.size.trim() === '') {
          errors.size = 'Size is required';
        }
        break;
      case 'hoseTypes':
        if (!formData.code || formData.code.trim() === '') {
          errors.code = 'Code is required';
        }
        if (!formData.name || formData.name.trim() === '') {
          errors.name = 'Name is required';
        }
        break;
      case 'fittingStandards':
        if (!formData.code || formData.code.trim() === '') {
          errors.code = 'Code is required';
        }
        if (!formData.name || formData.name.trim() === '') {
          errors.name = 'Name is required';
        }
        break;
      case 'fittingShapes':
        if (!formData.code || formData.code.trim() === '') {
          errors.code = 'Code is required';
        }
        if (!formData.name || formData.name.trim() === '') {
          errors.name = 'Name is required';
        }
        break;
      case 'sleeveTypes':
        if (!formData.code || formData.code.trim() === '') {
          errors.code = 'Code is required';
        }
        if (!formData.name || formData.name.trim() === '') {
          errors.name = 'Name is required';
        }
        break;
      case 'tagOptions':
        if (!formData.code || formData.code.trim() === '') {
          errors.code = 'Code is required';
        }
        if (!formData.name || formData.name.trim() === '') {
          errors.name = 'Name is required';
        }
        if (!formData.tagCount || formData.tagCount < 1) {
          errors.tagCount = 'Tag count must be at least 1';
        }
        break;
      case 'abrasionOptions':
        if (!formData.code || formData.code.trim() === '') {
          errors.code = 'Code is required';
        }
        if (!formData.name || formData.name.trim() === '') {
          errors.name = 'Name is required';
        }
        break;
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    let dataArray, setDataFunction, storageKey;
    
    switch (activeTab) {
      case 'dashSizes':
        dataArray = [...dashSizes];
        setDataFunction = setDashSizes;
        storageKey = 'dashSizes';
        break;
      case 'hoseTypes':
        dataArray = [...hoseTypes];
        setDataFunction = setHoseTypes;
        storageKey = 'hoseTypes';
        break;
      case 'fittingStandards':
        dataArray = [...fittingStandards];
        setDataFunction = setFittingStandards;
        storageKey = 'fittingStandards';
        break;
      case 'fittingShapes':
        dataArray = [...fittingShapes];
        setDataFunction = setFittingShapes;
        storageKey = 'fittingShapes';
        break;
      case 'sleeveTypes':
        dataArray = [...sleeveTypes];
        setDataFunction = setSleeveTypes;
        storageKey = 'sleeveTypes';
        break;
      case 'tagOptions':
        dataArray = [...tagOptions];
        setDataFunction = setTagOptions;
        storageKey = 'tagOptions';
        break;
      case 'abrasionOptions':
        dataArray = [...abrasionOptions];
        setDataFunction = setAbrasionOptions;
        storageKey = 'abrasionOptions';
        break;
      default:
        return;
    }

    if (editingItem) {
      // Update existing
      const index = dataArray.findIndex(item => item.id === editingItem.id);
      if (index !== -1) {
        dataArray[index] = { ...formData, id: editingItem.id };
      }
    } else {
      // Add new
      const newId = dataArray.length > 0 ? Math.max(...dataArray.map(i => i.id)) + 1 : 1;
      const newItem = {
        ...formData,
        id: newId,
        displayOrder: dataArray.length + 1,
        isActive: formData.isActive !== undefined ? formData.isActive : true
      };
      dataArray.push(newItem);
    }

    setDataFunction(dataArray);
    localStorage.setItem(storageKey, JSON.stringify(dataArray));
    window.dispatchEvent(new Event('configUpdated'));
    closeModal();
  };

  const handleDelete = (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.name || item.size || item.code}"?`)) {
      return;
    }

    let dataArray, setDataFunction, storageKey;
    
    switch (activeTab) {
      case 'dashSizes':
        dataArray = dashSizes.filter(i => i.id !== item.id);
        setDataFunction = setDashSizes;
        storageKey = 'dashSizes';
        break;
      case 'hoseTypes':
        dataArray = hoseTypes.filter(i => i.id !== item.id);
        setDataFunction = setHoseTypes;
        storageKey = 'hoseTypes';
        break;
      case 'fittingStandards':
        dataArray = fittingStandards.filter(i => i.id !== item.id);
        setDataFunction = setFittingStandards;
        storageKey = 'fittingStandards';
        break;
      case 'fittingShapes':
        dataArray = fittingShapes.filter(i => i.id !== item.id);
        setDataFunction = setFittingShapes;
        storageKey = 'fittingShapes';
        break;
      case 'sleeveTypes':
        dataArray = sleeveTypes.filter(i => i.id !== item.id);
        setDataFunction = setSleeveTypes;
        storageKey = 'sleeveTypes';
        break;
      case 'tagOptions':
        dataArray = tagOptions.filter(i => i.id !== item.id);
        setDataFunction = setTagOptions;
        storageKey = 'tagOptions';
        break;
      case 'abrasionOptions':
        dataArray = abrasionOptions.filter(i => i.id !== item.id);
        setDataFunction = setAbrasionOptions;
        storageKey = 'abrasionOptions';
        break;
      default:
        return;
    }

    setDataFunction(dataArray);
    localStorage.setItem(storageKey, JSON.stringify(dataArray));
    window.dispatchEvent(new Event('configUpdated'));
  };

  const toggleActive = (item) => {
    let dataArray, setDataFunction, storageKey;
    
    switch (activeTab) {
      case 'dashSizes':
        dataArray = [...dashSizes];
        setDataFunction = setDashSizes;
        storageKey = 'dashSizes';
        break;
      case 'hoseTypes':
        dataArray = [...hoseTypes];
        setDataFunction = setHoseTypes;
        storageKey = 'hoseTypes';
        break;
      case 'fittingStandards':
        dataArray = [...fittingStandards];
        setDataFunction = setFittingStandards;
        storageKey = 'fittingStandards';
        break;
      case 'fittingShapes':
        dataArray = [...fittingShapes];
        setDataFunction = setFittingShapes;
        storageKey = 'fittingShapes';
        break;
      case 'sleeveTypes':
        dataArray = [...sleeveTypes];
        setDataFunction = setSleeveTypes;
        storageKey = 'sleeveTypes';
        break;
      case 'tagOptions':
        dataArray = [...tagOptions];
        setDataFunction = setTagOptions;
        storageKey = 'tagOptions';
        break;
      case 'abrasionOptions':
        dataArray = [...abrasionOptions];
        setDataFunction = setAbrasionOptions;
        storageKey = 'abrasionOptions';
        break;
      default:
        return;
    }

    const index = dataArray.findIndex(i => i.id === item.id);
    if (index !== -1) {
      dataArray[index].isActive = !dataArray[index].isActive;
      setDataFunction(dataArray);
      localStorage.setItem(storageKey, JSON.stringify(dataArray));
      window.dispatchEvent(new Event('configUpdated'));
    }
  };

  const moveItem = (item, direction) => {
    let dataArray, setDataFunction, storageKey;
    
    switch (activeTab) {
      case 'dashSizes':
        dataArray = [...dashSizes];
        setDataFunction = setDashSizes;
        storageKey = 'dashSizes';
        break;
      case 'hoseTypes':
        dataArray = [...hoseTypes];
        setDataFunction = setHoseTypes;
        storageKey = 'hoseTypes';
        break;
      case 'fittingStandards':
        dataArray = [...fittingStandards];
        setDataFunction = setFittingStandards;
        storageKey = 'fittingStandards';
        break;
      case 'fittingShapes':
        dataArray = [...fittingShapes];
        setDataFunction = setFittingShapes;
        storageKey = 'fittingShapes';
        break;
      case 'sleeveTypes':
        dataArray = [...sleeveTypes];
        setDataFunction = setSleeveTypes;
        storageKey = 'sleeveTypes';
        break;
      case 'tagOptions':
        dataArray = [...tagOptions];
        setDataFunction = setTagOptions;
        storageKey = 'tagOptions';
        break;
      case 'abrasionOptions':
        dataArray = [...abrasionOptions];
        setDataFunction = setAbrasionOptions;
        storageKey = 'abrasionOptions';
        break;
      default:
        return;
    }

    const currentIndex = dataArray.findIndex(i => i.id === item.id);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= dataArray.length) return;

    // Swap items
    [dataArray[currentIndex], dataArray[newIndex]] = [dataArray[newIndex], dataArray[currentIndex]];
    
    // Update display orders
    dataArray.forEach((item, index) => {
      item.displayOrder = index + 1;
    });

    setDataFunction(dataArray);
    localStorage.setItem(storageKey, JSON.stringify(dataArray));
    window.dispatchEvent(new Event('configUpdated'));
  };

  const renderDashSizes = () => (
    <div className="admin-table">
      <div className="table-header">
        <h3>Hose Dash Sizes</h3>
        <button onClick={() => openAddModal('dashSizes')} className="btn-add">+ Add Dash Size</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Size</th>
            <th>Display Order</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {dashSizes.map((item, index) => (
            <tr key={item.id}>
              <td>{item.size}</td>
              <td>{item.displayOrder}</td>
              <td>
                <span 
                  className={`status ${item.isActive ? 'active' : 'inactive'}`}
                  onClick={() => toggleActive(item)}
                  style={{ cursor: 'pointer' }}
                  title="Click to toggle"
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <button onClick={() => moveItem(item, 'up')} className="btn-move" disabled={index === 0}>↑</button>
                <button onClick={() => moveItem(item, 'down')} className="btn-move" disabled={index === dashSizes.length - 1}>↓</button>
                <button onClick={() => openEditModal(item)} className="btn-edit">Edit</button>
                <button onClick={() => handleDelete(item)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderHoseTypes = () => (
    <div className="admin-table">
      <div className="table-header">
        <h3>Hose Types</h3>
        <button onClick={() => openAddModal('hoseTypes')} className="btn-add">+ Add Hose Type</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {hoseTypes.map((item, index) => (
            <tr key={item.id}>
              <td>{item.code}</td>
              <td>{item.name}</td>
              <td>{item.description}</td>
              <td>
                <span 
                  className={`status ${item.isActive ? 'active' : 'inactive'}`}
                  onClick={() => toggleActive(item)}
                  style={{ cursor: 'pointer' }}
                  title="Click to toggle"
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <button onClick={() => moveItem(item, 'up')} className="btn-move" disabled={index === 0}>↑</button>
                <button onClick={() => moveItem(item, 'down')} className="btn-move" disabled={index === hoseTypes.length - 1}>↓</button>
                <button onClick={() => openEditModal(item)} className="btn-edit">Edit</button>
                <button onClick={() => handleDelete(item)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderFittingStandards = () => (
    <div className="admin-table">
      <div className="table-header">
        <h3>Fitting Standards</h3>
        <button onClick={() => openAddModal('fittingStandards')} className="btn-add">+ Add Standard</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {fittingStandards.map((item, index) => (
            <tr key={item.id}>
              <td>{item.code}</td>
              <td>{item.name}</td>
              <td>{item.description}</td>
              <td>
                <span 
                  className={`status ${item.isActive ? 'active' : 'inactive'}`}
                  onClick={() => toggleActive(item)}
                  style={{ cursor: 'pointer' }}
                  title="Click to toggle"
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <button onClick={() => moveItem(item, 'up')} className="btn-move" disabled={index === 0}>↑</button>
                <button onClick={() => moveItem(item, 'down')} className="btn-move" disabled={index === fittingStandards.length - 1}>↓</button>
                <button onClick={() => openEditModal(item)} className="btn-edit">Edit</button>
                <button onClick={() => handleDelete(item)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderFittingShapes = () => (
    <div className="admin-table">
      <div className="table-header">
        <h3>Fitting Shapes</h3>
        <button onClick={() => openAddModal('fittingShapes')} className="btn-add">+ Add Shape</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Angle</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {fittingShapes.map((item, index) => (
            <tr key={item.id}>
              <td>{item.code}</td>
              <td>{item.name}</td>
              <td>{item.angle !== null ? `${item.angle}°` : 'N/A'}</td>
              <td>
                <span 
                  className={`status ${item.isActive ? 'active' : 'inactive'}`}
                  onClick={() => toggleActive(item)}
                  style={{ cursor: 'pointer' }}
                  title="Click to toggle"
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <button onClick={() => moveItem(item, 'up')} className="btn-move" disabled={index === 0}>↑</button>
                <button onClick={() => moveItem(item, 'down')} className="btn-move" disabled={index === fittingShapes.length - 1}>↓</button>
                <button onClick={() => openEditModal(item)} className="btn-edit">Edit</button>
                <button onClick={() => handleDelete(item)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderSleeveTypes = () => (
    <div className="admin-table">
      <div className="table-header">
        <h3>Sleeve Types</h3>
        <button onClick={() => openAddModal('sleeveTypes')} className="btn-add">+ Add Sleeve Type</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sleeveTypes.map((item, index) => (
            <tr key={item.id}>
              <td>{item.code}</td>
              <td>{item.name}</td>
              <td>{item.description}</td>
              <td>
                <span 
                  className={`status ${item.isActive ? 'active' : 'inactive'}`}
                  onClick={() => toggleActive(item)}
                  style={{ cursor: 'pointer' }}
                  title="Click to toggle"
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <button onClick={() => moveItem(item, 'up')} className="btn-move" disabled={index === 0}>↑</button>
                <button onClick={() => moveItem(item, 'down')} className="btn-move" disabled={index === sleeveTypes.length - 1}>↓</button>
                <button onClick={() => openEditModal(item)} className="btn-edit">Edit</button>
                <button onClick={() => handleDelete(item)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderTagOptions = () => (
    <div className="admin-table">
      <div className="table-header">
        <h3>Tag Options</h3>
        <button onClick={() => openAddModal('tagOptions')} className="btn-add">+ Add Tag Option</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Tag Count</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tagOptions.map((item, index) => (
            <tr key={item.id}>
              <td>{item.code}</td>
              <td>{item.name}</td>
              <td>{item.tagCount}</td>
              <td>{item.description}</td>
              <td>
                <span 
                  className={`status ${item.isActive ? 'active' : 'inactive'}`}
                  onClick={() => toggleActive(item)}
                  style={{ cursor: 'pointer' }}
                  title="Click to toggle"
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <button onClick={() => moveItem(item, 'up')} className="btn-move" disabled={index === 0}>↑</button>
                <button onClick={() => moveItem(item, 'down')} className="btn-move" disabled={index === tagOptions.length - 1}>↓</button>
                <button onClick={() => openEditModal(item)} className="btn-edit">Edit</button>
                <button onClick={() => handleDelete(item)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderAbrasionOptions = () => (
    <div className="admin-table">
      <div className="table-header">
        <h3>Abrasion Options</h3>
        <button onClick={() => openAddModal('abrasionOptions')} className="btn-add">+ Add Abrasion Option</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {abrasionOptions.map((item, index) => (
            <tr key={item.id}>
              <td>{item.code}</td>
              <td>{item.name}</td>
              <td>{item.description}</td>
              <td>
                <span 
                  className={`status ${item.isActive ? 'active' : 'inactive'}`}
                  onClick={() => toggleActive(item)}
                  style={{ cursor: 'pointer' }}
                  title="Click to toggle"
                >
                  {item.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td>
                <button onClick={() => moveItem(item, 'up')} className="btn-move" disabled={index === 0}>↑</button>
                <button onClick={() => moveItem(item, 'down')} className="btn-move" disabled={index === abrasionOptions.length - 1}>↓</button>
                <button onClick={() => openEditModal(item)} className="btn-edit">Edit</button>
                <button onClick={() => handleDelete(item)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderPartNameFormat = () => (
    <div className="admin-table part-number-config">
      <div className="table-header">
        <h3>Part Name (Title) Format Configuration</h3>
        <p className="helper-text">Define the custom naming convention for hose titles/names using available tags</p>
      </div>

      <div className="format-editor">
        <div className="format-input-section">
          <label>Custom Format:</label>
          <input
            type="text"
            value={partNameFormat}
            onChange={(e) => handlePartNameFormatChange(e.target.value)}
            placeholder="Enter your custom format"
            className="format-input"
          />
          <button onClick={savePartNameFormat} className="btn-save">Save Format</button>
        </div>

        <div className="format-example">
          <label>Preview Example:</label>
          <div className="example-output">{partNameExample}</div>
        </div>

        <div className="available-tags">
          <h4>Available Tags:</h4>
          <p className="tags-info">Click any tag to add it to your format</p>
          <div className="tags-grid">
            <div className="tag-item" onClick={() => insertTag('[DASH]')}>
              <div className="tag-code">[DASH]</div>
              <div className="tag-desc">Hose dash size (e.g., -8, -12)</div>
              <div className="tag-example">Example: 8</div>
            </div>
            <div className="tag-item" onClick={() => insertTag('[TYPE]')}>
              <div className="tag-code">[TYPE]</div>
              <div className="tag-desc">Hose type code</div>
              <div className="tag-example">Example: 100R12</div>
            </div>
            <div className="tag-item" onClick={() => insertTag('[ENDA]')}>
              <div className="tag-code">[ENDA]</div>
              <div className="tag-desc">End A fitting (Std+Shape)</div>
              <div className="tag-example">Example: BSPP90</div>
            </div>
            <div className="tag-item" onClick={() => insertTag('[ENDB]')}>
              <div className="tag-code">[ENDB]</div>
              <div className="tag-desc">End B fitting (Std+Shape)</div>
              <div className="tag-example">Example: ORFSST</div>
            </div>
            <div className="tag-item" onClick={() => insertTag('[LENGTH]')}>
              <div className="tag-code">[LENGTH]</div>
              <div className="tag-desc">Hose length in mm</div>
              <div className="tag-example">Example: 15240</div>
            </div>
            <div className="tag-item" onClick={() => insertTag('[PHASE]')}>
              <div className="tag-code">[PHASE]</div>
              <div className="tag-desc">Phase angle (if applicable)</div>
              <div className="tag-example">Example: 90</div>
            </div>
            <div className="tag-item" onClick={() => insertTag('[ABRASION]')}>
              <div className="tag-code">[ABRASION]</div>
              <div className="tag-desc">Abrasion/sleeve protection option</div>
              <div className="tag-example">Example: FIRE</div>
            </div>
          </div>
        </div>

        <div className="format-examples">
          <h4>Format Examples:</h4>
          <p className="smart-logic-note"><strong>Note:</strong> [ENDA] and [ENDB] tags show fitting standards only (no shapes). If both ends have the same standard, it shows once. If different, shows both.</p>
          <ul>
            <li>
              <strong>HOSE -[DASH] [ENDA] [ENDB] [TYPE] [LENGTH]mm</strong>
              <br />
              <span className="example-text">→ HOSE -8 BSP 100R12 15240mm</span>
              <br />
              <span className="example-note">(Both ends BSP, so shown once)</span>
            </li>
            <li>
              <strong>HOSE -[DASH] [ENDA] [ENDB] [TYPE] [LENGTH]mm</strong>
              <br />
              <span className="example-text">→ HOSE -10 ORFS BSP 100R12 15240mm</span>
              <br />
              <span className="example-note">(End A: ORFS, End B: BSP - both shown)</span>
            </li>
            <li>
              <strong>[TYPE] -[DASH] [ENDA] [ENDB] [LENGTH]mm</strong>
              <br />
              <span className="example-text">→ 100R12 -8 BSP 15240mm</span>
              <br />
              <span className="example-note">(Same standard both ends)</span>
            </li>
            <li>
              <strong>[DASH] [TYPE] [LENGTH]mm [ENDA] [ENDB] P[PHASE]</strong>
              <br />
              <span className="example-text">→ 8 100R12 15240mm JIC ORFS P90</span>
              <br />
              <span className="example-note">(Different standards: JIC and ORFS)</span>
            </li>
          </ul>
        </div>

        <div className="field-mapping-section">
          <h4>Field Mapping Configuration</h4>
          <p className="mapping-note">Configure which attribute should be used for each tag in the part name</p>
          
          <div className="mapping-grid">
            <div className="mapping-item">
              <label>[TYPE] - Hose Type:</label>
              <select 
                value={fieldMappings.TYPE || 'code'}
                onChange={(e) => {
                  const newMappings = { ...fieldMappings, TYPE: e.target.value };
                  setFieldMappings(newMappings);
                  localStorage.setItem('fieldMappings', JSON.stringify(newMappings));
                  window.dispatchEvent(new Event('configUpdated'));
                }}
              >
                <option value="code">Code (e.g., 100R12)</option>
                <option value="name">Name (e.g., SAE 100R12)</option>
                <option value="description">Description</option>
              </select>
            </div>

            <div className="mapping-item">
              <label>[ENDA] - End A Fitting:</label>
              <select 
                value={fieldMappings.ENDA || 'code'}
                onChange={(e) => {
                  const newMappings = { ...fieldMappings, ENDA: e.target.value };
                  setFieldMappings(newMappings);
                  localStorage.setItem('fieldMappings', JSON.stringify(newMappings));
                  window.dispatchEvent(new Event('configUpdated'));
                }}
              >
                <option value="code">Code (e.g., BSP)</option>
                <option value="name">Name (e.g., British Standard Pipe)</option>
                <option value="description">Description</option>
              </select>
            </div>

            <div className="mapping-item">
              <label>[ENDB] - End B Fitting:</label>
              <select 
                value={fieldMappings.ENDB || 'code'}
                onChange={(e) => {
                  const newMappings = { ...fieldMappings, ENDB: e.target.value };
                  setFieldMappings(newMappings);
                  localStorage.setItem('fieldMappings', JSON.stringify(newMappings));
                  window.dispatchEvent(new Event('configUpdated'));
                }}
              >
                <option value="code">Code (e.g., ORFS)</option>
                <option value="name">Name (e.g., O-Ring Face Seal)</option>
                <option value="description">Description</option>
              </select>
            </div>

            <div className="mapping-item">
              <label>[ABRASION] - Abrasion Option:</label>
              <select 
                value={fieldMappings.ABRASION || 'code'}
                onChange={(e) => {
                  const newMappings = { ...fieldMappings, ABRASION: e.target.value };
                  setFieldMappings(newMappings);
                  localStorage.setItem('fieldMappings', JSON.stringify(newMappings));
                  window.dispatchEvent(new Event('configUpdated'));
                }}
              >
                <option value="code">Code (e.g., FIRE)</option>
                <option value="name">Name (e.g., Fire Sleeve)</option>
                <option value="description">Description</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderModal = () => {
    if (!showModal) return null;

    const getModalTitle = () => {
      const action = editingItem ? 'Edit' : 'Add';
      switch (activeTab) {
        case 'dashSizes': return `${action} Dash Size`;
        case 'hoseTypes': return `${action} Hose Type`;
        case 'fittingStandards': return `${action} Fitting Standard`;
        case 'fittingShapes': return `${action} Fitting Shape`;
        case 'sleeveTypes': return `${action} Sleeve Type`;
        case 'tagOptions': return `${action} Tag Option`;
        case 'abrasionOptions': return `${action} Abrasion Option`;
        default: return `${action} Item`;
      }
    };

    const renderFormFields = () => {
      switch (activeTab) {
        case 'dashSizes':
          return (
            <div className="form-group">
              <label>Size: *</label>
              <input
                type="text"
                value={formData.size || ''}
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                placeholder="e.g., -8, -12"
              />
              {formErrors.size && <span className="error-text">{formErrors.size}</span>}
            </div>
          );
        case 'hoseTypes':
          return (
            <>
              <div className="form-group">
                <label>Code: *</label>
                <input
                  type="text"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., SAE 100R12"
                />
                {formErrors.code && <span className="error-text">{formErrors.code}</span>}
              </div>
              <div className="form-group">
                <label>Name: *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., SAE 100R12"
                />
                {formErrors.name && <span className="error-text">{formErrors.name}</span>}
              </div>
              <div className="form-group">
                <label>Description:</label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., High pressure hose"
                />
              </div>
            </>
          );
        case 'fittingStandards':
          return (
            <>
              <div className="form-group">
                <label>Code: *</label>
                <input
                  type="text"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., BSP, ORFS"
                />
                {formErrors.code && <span className="error-text">{formErrors.code}</span>}
              </div>
              <div className="form-group">
                <label>Name: *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., British Standard Pipe"
                />
                {formErrors.name && <span className="error-text">{formErrors.name}</span>}
              </div>
              <div className="form-group">
                <label>Description:</label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., British Standard Pipe Thread"
                />
              </div>
            </>
          );
        case 'fittingShapes':
          return (
            <>
              <div className="form-group">
                <label>Code: *</label>
                <input
                  type="text"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., STRAIGHT, 45, 90"
                />
                {formErrors.code && <span className="error-text">{formErrors.code}</span>}
              </div>
              <div className="form-group">
                <label>Name: *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Straight, 45°"
                />
                {formErrors.name && <span className="error-text">{formErrors.name}</span>}
              </div>
              <div className="form-group">
                <label>Angle:</label>
                <input
                  type="number"
                  value={formData.angle !== null && formData.angle !== undefined ? formData.angle : ''}
                  onChange={(e) => setFormData({ ...formData, angle: e.target.value ? parseInt(e.target.value) : null })}
                  placeholder="e.g., 0, 45, 90 (leave empty for N/A)"
                />
              </div>
            </>
          );
        case 'sleeveTypes':
          return (
            <>
              <div className="form-group">
                <label>Code: *</label>
                <input
                  type="text"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., FIRE_SLEEVE"
                />
                {formErrors.code && <span className="error-text">{formErrors.code}</span>}
              </div>
              <div className="form-group">
                <label>Name: *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Fire Sleeve"
                />
                {formErrors.name && <span className="error-text">{formErrors.name}</span>}
              </div>
              <div className="form-group">
                <label>Description:</label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., Fire resistant protection"
                />
              </div>
            </>
          );
        case 'tagOptions':
          return (
            <>
              <div className="form-group">
                <label>Code: *</label>
                <input
                  type="text"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., YELLOW, RED"
                />
                {formErrors.code && <span className="error-text">{formErrors.code}</span>}
              </div>
              <div className="form-group">
                <label>Name: *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Yellow Tag"
                />
                {formErrors.name && <span className="error-text">{formErrors.name}</span>}
              </div>
              <div className="form-group">
                <label>Tag Count: *</label>
                <input
                  type="number"
                  min="1"
                  value={formData.tagCount || ''}
                  onChange={(e) => setFormData({ ...formData, tagCount: parseInt(e.target.value) || 1 })}
                  placeholder="e.g., 1, 2"
                />
                {formErrors.tagCount && <span className="error-text">{formErrors.tagCount}</span>}
              </div>
              <div className="form-group">
                <label>Description:</label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., Single yellow tag"
                />
              </div>
            </>
          );
        case 'abrasionOptions':
          return (
            <>
              <div className="form-group">
                <label>Code: *</label>
                <input
                  type="text"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., FIRE, SPIRAL"
                />
                {formErrors.code && <span className="error-text">{formErrors.code}</span>}
              </div>
              <div className="form-group">
                <label>Name: *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Fire Sleeve, Spiral Wrap"
                />
                {formErrors.name && <span className="error-text">{formErrors.name}</span>}
              </div>
              <div className="form-group">
                <label>Description:</label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., Fire resistant sleeve protection"
                />
              </div>
            </>
          );
        default:
          return <p>Form fields not configured for this type.</p>;
      }
    };

    return (
      <div className="modal-overlay" onClick={closeModal}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>{getModalTitle()}</h3>
            <button onClick={closeModal} className="btn-close">×</button>
          </div>
          <div className="modal-body">
            {renderFormFields()}
          </div>
          <div className="modal-footer">
            <button onClick={closeModal} className="btn-cancel">Cancel</button>
            <button onClick={handleSave} className="btn-save">Save</button>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashSizes':
        return renderDashSizes();
      case 'hoseTypes':
        return renderHoseTypes();
      case 'fittingStandards':
        return renderFittingStandards();
      case 'fittingShapes':
        return renderFittingShapes();
      case 'tagOptions':
        return renderTagOptions();
      case 'abrasionOptions':
        return renderAbrasionOptions();
      case 'partNumberFormat':
        return renderPartNameFormat();
      case 'partNumberRules':
        return <div>Part Number Rules configuration</div>;
      default:
        return null;
    }
  };

  return (
    <>
      <div className="admin-config">
        <div className="admin-header">
          <h2>Admin Configuration</h2>
          <p>Manage system-wide configuration options</p>
        </div>

        <div className="admin-content">
          <div className="admin-sidebar">
            <nav>
            <button
              className={activeTab === 'dashSizes' ? 'active' : ''}
              onClick={() => setActiveTab('dashSizes')}
            >
              Hose Dash Sizes
            </button>
            <button
              className={activeTab === 'hoseTypes' ? 'active' : ''}
              onClick={() => setActiveTab('hoseTypes')}
            >
              Hose Types
            </button>
            <button
              className={activeTab === 'fittingStandards' ? 'active' : ''}
              onClick={() => setActiveTab('fittingStandards')}
            >
              Fitting Standards
            </button>
            <button
              className={activeTab === 'fittingShapes' ? 'active' : ''}
              onClick={() => setActiveTab('fittingShapes')}
            >
              Fitting Shapes
            </button>
            <button
              className={activeTab === 'tagOptions' ? 'active' : ''}
              onClick={() => setActiveTab('tagOptions')}
            >
              Tag Options
            </button>
            <button
              className={activeTab === 'abrasionOptions' ? 'active' : ''}
              onClick={() => setActiveTab('abrasionOptions')}
            >
              Abrasion Options
            </button>
            <button
              className={activeTab === 'partNumberFormat' ? 'active' : ''}
              onClick={() => setActiveTab('partNumberFormat')}
            >
              Part Name Format
            </button>
            <button
              className={activeTab === 'partNumberRules' ? 'active' : ''}
              onClick={() => setActiveTab('partNumberRules')}
            >
              Part Number Rules
            </button>
          </nav>
        </div>

        <div className="admin-main">
          {renderContent()}
        </div>
      </div>
    </div>
    {renderModal()}
    </>
  );
};

export default AdminConfig;

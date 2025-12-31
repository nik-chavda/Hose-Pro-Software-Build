import React, { useState, useEffect } from 'react';
import { InventoryService } from '../services';

const WarehouseInventory = () => {
  const [physicalHoses, setPhysicalHoses] = useState([]);
  const [locations, setLocations] = useState([]);
  const [inventorySummary, setInventorySummary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [editingHose, setEditingHose] = useState(null);
  const [editingLocation, setEditingLocation] = useState(null);
  
  const [hoseFormData, setHoseFormData] = useState({
    hoseBaseDataId: '',
    quantity: 1,
    locationId: '',
    status: 'In Stock'
  });
  
  const [locationFormData, setLocationFormData] = useState({
    name: '',
    description: ''
  });

  const inventoryService = new InventoryService();

  useEffect(() => {
    loadInventoryData();
    loadLocations();
    loadInventorySummary();
  }, []);

  const loadInventoryData = async () => {
    try {
      setLoading(true);
      const data = await window.electron.getAllPhysicalHoses();
      setPhysicalHoses(data);
    } catch (err) {
      setError('Failed to load inventory data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadLocations = async () => {
    try {
      const data = await window.electron.getAllInventoryLocations();
      setLocations(data);
    } catch (err) {
      setError('Failed to load locations');
      console.error(err);
    }
  };

  const loadInventorySummary = async () => {
    try {
      // This would need to be implemented in the main process
      const summary = await inventoryService.getInventorySummary();
      setInventorySummary(summary);
    } catch (err) {
      setError('Failed to load inventory summary');
      console.error(err);
    }
  };

  const handleHoseInputChange = (field, value) => {
    setHoseFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLocationInputChange = (field, value) => {
    setLocationFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddHose = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const hoseData = {
        ...hoseFormData,
        quantity: parseInt(hoseFormData.quantity),
        locationId: hoseFormData.locationId ? parseInt(hoseFormData.locationId) : null
      };
      
      await window.electron.createPhysicalHose(hoseData);
      await loadInventoryData();
      await loadInventorySummary();
      resetHoseForm();
      setError(null);
    } catch (err) {
      setError('Failed to add physical hose');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateHose = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const hoseData = {
        ...hoseFormData,
        quantity: parseInt(hoseFormData.quantity),
        locationId: hoseFormData.locationId ? parseInt(hoseFormData.locationId) : null
      };
      
      await window.electron.updatePhysicalHose(editingHose.id, hoseData);
      await loadInventoryData();
      await loadInventorySummary();
      resetHoseForm();
      setError(null);
    } catch (err) {
      setError('Failed to update physical hose');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHose = async (id) => {
    if (window.confirm('Are you sure you want to delete this physical hose entry?')) {
      try {
        setLoading(true);
        await window.electron.deletePhysicalHose(id);
        await loadInventoryData();
        await loadInventorySummary();
        setError(null);
      } catch (err) {
        setError('Failed to delete physical hose');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEditHose = (hose) => {
    setEditingHose(hose);
    setHoseFormData({
      hoseBaseDataId: hose.hoseBaseDataId,
      quantity: hose.quantity,
      locationId: hose.locationId || '',
      status: hose.status
    });
    setShowAddForm(true);
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      setLoading(true);
      await inventoryService.updateHoseStatus(id, status);
      await loadInventoryData();
      await loadInventorySummary();
      setError(null);
    } catch (err) {
      setError('Failed to update hose status');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSetInstallationDate = async (id, date) => {
    try {
      setLoading(true);
      await inventoryService.setInstallationDate(id, new Date(date));
      await loadInventoryData();
      setError(null);
    } catch (err) {
      setError('Failed to set installation date');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLocation = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await inventoryService.createLocation(locationFormData);
      await loadLocations();
      resetLocationForm();
      setError(null);
    } catch (err) {
      setError('Failed to add location');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLocation = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await inventoryService.updateLocation(editingLocation.id, locationFormData);
      await loadLocations();
      resetLocationForm();
      setError(null);
    } catch (err) {
      setError('Failed to update location');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditLocation = (location) => {
    setEditingLocation(location);
    setLocationFormData({
      name: location.name,
      description: location.description || ''
    });
    setShowLocationForm(true);
  };

  const handleDeleteLocation = async (id) => {
    if (window.confirm('Are you sure you want to delete this location?')) {
      try {
        setLoading(true);
        await inventoryService.deleteLocation(id);
        await loadLocations();
        setError(null);
      } catch (err) {
        setError('Failed to delete location');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const resetHoseForm = () => {
    setHoseFormData({
      hoseBaseDataId: '',
      quantity: 1,
      locationId: '',
      status: 'In Stock'
    });
    setEditingHose(null);
    setShowAddForm(false);
  };

  const resetLocationForm = () => {
    setLocationFormData({
      name: '',
      description: ''
    });
    setEditingLocation(null);
    setShowLocationForm(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'In Stock': return '#4CAF50';
      case 'Installed': return '#2196F3';
      case 'Scrapped': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  return (
    <div className="warehouse-inventory">
      <h2>Warehouse & Inventory Management</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      {/* Inventory Summary */}
      <div className="summary-section">
        <h3>Inventory Summary</h3>
        <div className="summary-cards">
          {inventorySummary.map((item, index) => (
            <div key={index} className="summary-card" style={{ borderLeftColor: getStatusColor(item.status) }}>
              <h4>{item.status}</h4>
              <p className="count">{item.count}</p>
            </div>
          ))}
        </div>
      </div>
      
      {/* Locations Section */}
      <div className="locations-section">
        <div className="section-header">
          <h3>Inventory Locations</h3>
          <button onClick={() => setShowLocationForm(true)}>Add Location</button>
        </div>
        
        {showLocationForm && (
          <div className="form-container">
            <h4>{editingLocation ? 'Edit Location' : 'Add New Location'}</h4>
            <form onSubmit={editingLocation ? handleUpdateLocation : handleAddLocation}>
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  value={locationFormData.name}
                  onChange={(e) => handleLocationInputChange('name', e.target.value)}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Description:</label>
                <textarea
                  value={locationFormData.description}
                  onChange={(e) => handleLocationInputChange('description', e.target.value)}
                  rows="3"
                />
              </div>
              
              <div className="form-actions">
                <button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editingLocation ? 'Update' : 'Add')}
                </button>
                <button type="button" onClick={resetLocationForm} disabled={loading}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
        
        <div className="locations-list">
          {locations.map(location => (
            <div key={location.id} className="location-card">
              <div className="location-info">
                <h4>{location.name}</h4>
                {location.description && <p>{location.description}</p>}
              </div>
              <div className="location-actions">
                <button onClick={() => handleEditLocation(location)}>Edit</button>
                <button onClick={() => handleDeleteLocation(location.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Physical Hoses Section */}
      <div className="hoses-section">
        <div className="section-header">
          <h3>Physical Hose Inventory</h3>
          <button onClick={() => setShowAddForm(true)}>Add Hose</button>
        </div>
        
        {showAddForm && (
          <div className="form-container">
            <h4>{editingHose ? 'Edit Physical Hose' : 'Add Physical Hose'}</h4>
            <form onSubmit={editingHose ? handleUpdateHose : handleAddHose}>
              <div className="form-row">
                <div className="form-group">
                  <label>Hose Base Data ID:</label>
                  <input
                    type="number"
                    value={hoseFormData.hoseBaseDataId}
                    onChange={(e) => handleHoseInputChange('hoseBaseDataId', e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Quantity:</label>
                  <input
                    type="number"
                    value={hoseFormData.quantity}
                    onChange={(e) => handleHoseInputChange('quantity', e.target.value)}
                    min="1"
                    required
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Location:</label>
                  <select
                    value={hoseFormData.locationId}
                    onChange={(e) => handleHoseInputChange('locationId', e.target.value)}
                  >
                    <option value="">No Location</option>
                    {locations.map(location => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Status:</label>
                  <select
                    value={hoseFormData.status}
                    onChange={(e) => handleHoseInputChange('status', e.target.value)}
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Installed">Installed</option>
                    <option value="Scrapped">Scrapped</option>
                  </select>
                </div>
              </div>
              
              <div className="form-actions">
                <button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editingHose ? 'Update' : 'Add')}
                </button>
                <button type="button" onClick={resetHoseForm} disabled={loading}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
        
        {loading && <div className="loading">Loading inventory data...</div>}
        
        <div className="hoses-list">
          {physicalHoses.map(hose => (
            <div key={hose.id} className="hose-card">
              <div className="hose-header">
                <h4>Hose #{hose.hoseBaseData?.hoseDrawing?.hoseCode || 'Unknown'}</h4>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(hose.status) }}
                >
                  {hose.status}
                </span>
              </div>
              
              <div className="hose-details">
                <div className="detail-row">
                  <span className="label">Type:</span>
                  <span className="value">{hose.hoseBaseData?.hoseDrawing?.hoseType || 'N/A'}</span>
                </div>
                
                <div className="detail-row">
                  <span className="label">Bore:</span>
                  <span className="value">-{Math.abs(hose.hoseBaseData?.hoseDrawing?.boreSize) || 'N/A'}</span>
                </div>
                
                <div className="detail-row">
                  <span className="label">Length:</span>
                  <span className="value">{hose.hoseBaseData?.hoseDrawing?.length || 'N/A'} mm</span>
                </div>
                
                <div className="detail-row">
                  <span className="label">Quantity:</span>
                  <span className="value">{hose.quantity}</span>
                </div>
                
                {hose.location && (
                  <div className="detail-row">
                    <span className="label">Location:</span>
                    <span className="value">{hose.location.name}</span>
                  </div>
                )}
                
                {hose.installationDate && (
                  <div className="detail-row">
                    <span className="label">Installed:</span>
                    <span className="value">
                      {new Date(hose.installationDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                
                {hose.expectedLife && (
                  <div className="detail-row">
                    <span className="label">Expected Life:</span>
                    <span className="value">
                      {new Date(hose.expectedLife).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="hose-actions">
                <select
                  value={hose.status}
                  onChange={(e) => handleUpdateStatus(hose.id, e.target.value)}
                  disabled={loading}
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Installed">Installed</option>
                  <option value="Scrapped">Scrapped</option>
                </select>
                
                <button onClick={() => handleEditHose(hose)}>Edit</button>
                <button onClick={() => handleDeleteHose(hose.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WarehouseInventory;
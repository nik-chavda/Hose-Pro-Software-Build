import React, { useState, useEffect } from 'react';
import SearchService from '../services/search.service';
import DrawingService from '../services/drawing.service';

const HoseSearch = () => {
  const [hoses, setHoses] = useState([]);
  const [filteredHoses, setFilteredHoses] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    boreSizes: [],
    hoseTypes: [],
    fittingTypes: []
  });
  const [searchCriteria, setSearchCriteria] = useState({
    hoseId: '',
    boreSize: '',
    hoseType: '',
    fittingType: '',
    minLength: '',
    maxLength: '',
    tags: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cloneMode, setCloneMode] = useState(null);
  const [cloneData, setCloneData] = useState({});

  const searchService = new SearchService();
  const drawingService = new DrawingService();

  useEffect(() => {
    loadHoses();
    loadFilterOptions();
  }, []);

  const loadHoses = async () => {
    try {
      setLoading(true);
      const data = await window.electron.getAllHoseDrawings();
      setHoses(data);
      setFilteredHoses(data);
    } catch (err) {
      setError('Failed to load hoses');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadFilterOptions = async () => {
    try {
      const options = await searchService.getFilterOptions();
      setFilterOptions(options);
    } catch (err) {
      setError('Failed to load filter options');
      console.error(err);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const results = await window.electron.searchHoseDrawings(searchCriteria);
      setFilteredHoses(results);
      setError(null);
    } catch (err) {
      setError('Failed to search hoses');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setSearchCriteria(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleReset = () => {
    setSearchCriteria({
      hoseId: '',
      boreSize: '',
      hoseType: '',
      fittingType: '',
      minLength: '',
      maxLength: '',
      tags: ''
    });
    setFilteredHoses(hoses);
  };

  const handleClone = (hose) => {
    setCloneMode(hose.id);
    setCloneData({
      length: hose.length,
      sleeve: hose.sleeve || ''
    });
  };

  const handleCloneInputChange = (field, value) => {
    setCloneData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveClone = async (originalHoseId) => {
    try {
      setLoading(true);
      const modifications = {
        length: parseFloat(cloneData.length),
        sleeve: cloneData.sleeve
      };
      
      await searchService.cloneHose(originalHoseId, modifications);
      await loadHoses();
      setCloneMode(null);
      setCloneData({});
      setError(null);
    } catch (err) {
      setError('Failed to clone hose');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cancelClone = () => {
    setCloneMode(null);
    setCloneData({});
  };

  return (
    <div className="hose-search">
      <h2>Hose Search & Reuse</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="search-container">
        <div className="search-filters">
          <h3>Search Filters</h3>
          
          <div className="filter-row">
            <div className="form-group">
              <label>Hose ID:</label>
              <input
                type="text"
                value={searchCriteria.hoseId}
                onChange={(e) => handleInputChange('hoseId', e.target.value)}
                placeholder="Enter hose code"
              />
            </div>
            
            <div className="form-group">
              <label>Bore Size:</label>
              <select
                value={searchCriteria.boreSize}
                onChange={(e) => handleInputChange('boreSize', e.target.value)}
              >
                <option value="">All Sizes</option>
                {filterOptions.boreSizes.map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="filter-row">
            <div className="form-group">
              <label>Hose Type:</label>
              <select
                value={searchCriteria.hoseType}
                onChange={(e) => handleInputChange('hoseType', e.target.value)}
              >
                <option value="">All Types</option>
                {filterOptions.hoseTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Fitting Type:</label>
              <select
                value={searchCriteria.fittingType}
                onChange={(e) => handleInputChange('fittingType', e.target.value)}
              >
                <option value="">All Fittings</option>
                {filterOptions.fittingTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="filter-row">
            <div className="form-group">
              <label>Min Length (mm):</label>
              <input
                type="number"
                value={searchCriteria.minLength}
                onChange={(e) => handleInputChange('minLength', e.target.value)}
                placeholder="Minimum length"
              />
            </div>
            
            <div className="form-group">
              <label>Max Length (mm):</label>
              <input
                type="number"
                value={searchCriteria.maxLength}
                onChange={(e) => handleInputChange('maxLength', e.target.value)}
                placeholder="Maximum length"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Tags/Notes:</label>
            <input
              type="text"
              value={searchCriteria.tags}
              onChange={(e) => handleInputChange('tags', e.target.value)}
              placeholder="Search in notes"
            />
          </div>
          
          <div className="filter-actions">
            <button onClick={handleSearch} disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
            <button onClick={handleReset} disabled={loading}>
              Reset
            </button>
          </div>
        </div>
      </div>
      
      <div className="hose-list">
        <h3>Search Results ({filteredHoses.length} hoses)</h3>
        
        {filteredHoses.length === 0 ? (
          <p>No hoses found matching your criteria.</p>
        ) : (
          <div className="hoses-grid">
            {filteredHoses.map(hose => (
              <div key={hose.id} className="hose-card">
                <div className="hose-header">
                  <h4>{hose.hoseCode}</h4>
                  <span className="hose-type">{hose.hoseType}</span>
                </div>
                
                <div className="hose-details">
                  <div className="detail-row">
                    <span className="label">Bore Size:</span>
                    <span className="value">-{Math.abs(hose.boreSize)}</span>
                  </div>
                  
                  <div className="detail-row">
                    <span className="label">Length:</span>
                    <span className="value">{hose.length} mm</span>
                  </div>
                  
                  <div className="detail-row">
                    <span className="label">End A:</span>
                    <span className="value">{hose.endAFittingType} {hose.endAFittingSize} ({hose.endAAngle}°)</span>
                  </div>
                  
                  <div className="detail-row">
                    <span className="label">End B:</span>
                    <span className="value">{hose.endBFittingType} {hose.endBFittingSize} ({hose.endBAngle}°)</span>
                  </div>
                  
                  {hose.sleeve && (
                    <div className="detail-row">
                      <span className="label">Sleeve:</span>
                      <span className="value">{hose.sleeve}</span>
                    </div>
                  )}
                  
                  <div className="detail-row">
                    <span className="label">Pressure:</span>
                    <span className="value">{hose.pressureRating} bar</span>
                  </div>
                </div>
                
                {cloneMode === hose.id ? (
                  <div className="clone-form">
                    <h5>Modify Cloned Hose</h5>
                    
                    <div className="form-group">
                      <label>Length (mm):</label>
                      <input
                        type="number"
                        value={cloneData.length}
                        onChange={(e) => handleCloneInputChange('length', e.target.value)}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Notes:</label>
                      <input
                        type="text"
                        value={cloneData.sleeve}
                        onChange={(e) => handleCloneInputChange('sleeve', e.target.value)}
                        placeholder="Add notes or modifications"
                      />
                    </div>
                    
                    <div className="clone-actions">
                      <button onClick={() => saveClone(hose.id)} disabled={loading}>
                        {loading ? 'Saving...' : 'Save Clone'}
                      </button>
                      <button onClick={cancelClone} disabled={loading}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="hose-actions">
                    <button onClick={() => handleClone(hose)}>Clone & Modify</button>
                    <button>View Details</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HoseSearch;
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useUser } from '../context/UserContext';
import { USER_ROLES, STORAGE_KEYS, HOSE_SOURCE, FILE_UPLOAD, ERROR_MESSAGES } from '../constants';
import { PDFService } from '../services';
import * as XLSX from 'xlsx';
import './HoseLibrary.css';

// HoseCard component removed in favor of table view

const HoseLibrary = () => {
  const { currentUser } = useUser();
  const [hoses, setHoses] = useState([]);

  // Fetch hoses from Backend
  useEffect(() => {
    const fetchHoses = async () => {
      try {
        setLoading(true);
        // Using window.electron exposed in preload
        const rawData = await window.electron.getAllHoseDrawings({ approvedOrImported: true });

        // Calculate stock count from relation
        const data = rawData.map(hose => ({
          ...hose,
          stockCount: hose.physicalHoses
            ? hose.physicalHoses.reduce((sum, item) => sum + item.quantity, 0)
            : 0
        }));

        setHoses(data);
      } catch (error) {
        console.error('Failed to fetch hoses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHoses();
  }, []);
  const [sortBy, setSortBy] = useState('partNumber'); // New: sorting
  const [sortOrder, setSortOrder] = useState('asc'); // New: sort order
  const [selectedHoses, setSelectedHoses] = useState([]); // New: bulk selection
  const [loading, setLoading] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Check if user can import (Super Admin or Admin only)
  const canImport = useMemo(() =>
    currentUser?.role === USER_ROLES.SUPER_ADMIN || currentUser?.role === USER_ROLES.ADMIN,
    [currentUser?.role]
  );

  const handleImportClick = useCallback(() => {
    setShowImportModal(true);
  }, []);

  const handleImportFile = useCallback(async (file) => {
    try {
      setLoading(true);

      // Read and parse Excel file
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      // Map Excel data to hose format (matching Drawings configuration headers)
      const importedHoses = jsonData.map((row, index) => ({
        id: Date.now() + index,
        partNumber: row['Part Number'] || `IMPORTED-${Date.now()}-${index}`,
        hoseDashSize: row['Hose Dash Size'] || row['Bore Size'] || '',
        hoseType: row['Hose Type'] || '',
        endADashSize: row['End A Dash Size'] || row['End A Size'] || '',
        endAFittingStd: row['End A Standard'] || row['End A Type'] || '',
        endAFittingShape: row['End A Shape'] || row['End A Angle'] || '',
        endAFittingSex: row['End A Sex'] || 'FEMALE',
        endBDashSize: row['End B Dash Size'] || row['End B Size'] || '',
        endBFittingStd: row['End B Standard'] || row['End B Type'] || '',
        endBFittingShape: row['End B Shape'] || row['End B Angle'] || '',
        endBFittingSex: row['End B Sex'] || 'FEMALE',
        phaseAngle: row['Phase Angle'] || '',
        lengthMm: row['Length (mm)'] || row['Length'] || '',
        hasAbrasion: (row['Abrasion Protection'] || row['Abrasion'])?.toLowerCase() === 'yes' || false,
        tagOption: row['Tag Marking'] || row['Tags'] || '',
        notes: row['Notes'] || '',
        source: HOSE_SOURCE.IMPORTED,
        status: 'APPROVED', // Auto-approve imported hoses so they show in library
        importedAt: new Date().toISOString(),
        importedBy: currentUser?.id
      }));

      // Merge with existing hoses
      setHoses(prev => [...prev, ...importedHoses]);

      setShowImportModal(false);
      alert(`Successfully imported ${importedHoses.length} hoses from Excel!`);
    } catch (error) {
      console.error('Import failed:', error);
      alert('Failed to import Excel file. Please check the format and try again.');
    } finally {
      setLoading(false);
    }
  }, [setHoses, currentUser?.id]);

  // Handlers for hose actions
  const handleUseHose = useCallback((hose) => {
    // Populate the drawing config with this hose's data
    const hoseData = {
      hoseDashSize: hose.hoseDashSize,
      hoseType: hose.hoseType,
      endADashSize: hose.endADashSize,
      endAUseSameSize: !hose.endADashSize,
      endAFittingStd: hose.endAFittingStd,
      endAFittingShape: hose.endAFittingShape,
      endAFittingSex: hose.endAFittingSex,
      endBDashSize: hose.endBDashSize,
      endBUseSameSize: !hose.endBDashSize,
      endBFittingStd: hose.endBFittingStd,
      endBFittingShape: hose.endBFittingShape,
      endBFittingSex: hose.endBFittingSex,
      phaseAngle: hose.phaseAngle,
      lengthMm: hose.lengthMm,
      hasAbrasion: hose.hasAbrasion,
      sleeves: hose.sleeves || [], // Include sleeves array
      tagOptionId: hose.tagOption,
      notes: `Reused from library: ${hose.partNumber}`
    };

    // Store in session storage for the drawings module to pick up
    sessionStorage.setItem('pendingHoseData', JSON.stringify(hoseData));

    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('useHoseFromLibrary', { detail: hoseData }));

    alert(`Hose configuration loaded! Navigate to "Drawings" to create a new drawing.`);
  }, []);

  const handleCloneHose = useCallback((hose) => {
    // Similar to Use, but with "Clone" indicator
    const hoseData = {
      ...hose,
      sleeves: hose.sleeves || [], // Ensure sleeves are included
      notes: `Cloned from: ${hose.partNumber}`,
      partNumber: undefined, // Clear part number for cloned copy
      id: undefined // New ID will be generated
    };

    sessionStorage.setItem('pendingHoseData', JSON.stringify(hoseData));
    window.dispatchEvent(new CustomEvent('useHoseFromLibrary', { detail: hoseData }));

    alert(`Hose cloned! Navigate to "Drawings" to modify and save.`);
  }, []);

  // Memoize filtered and sorted hoses
  // Moved up to avoid ReferenceError in handleSelectAll
  // Column filters state
  const [filters, setFilters] = useState({
    partNumber: '',
    hoseType: '',
    hoseDashSize: '',
    endAFittingStd: '',
    endAFittingShape: '',
    endAFittingSex: '',
    endBFittingStd: '',
    endBFittingShape: '',
    endBFittingSex: '',
    phaseAngle: '',
    lengthMm: '',
    hasAbrasion: '',
    tagOption: '',
    notes: ''
  });

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  // Helper to get unique values for dropdowns
  const getUniqueValues = (field) => {
    return [...new Set(hoses.map(h => h[field]).filter(Boolean))].sort();
  };

  // Memoize filtered and sorted hoses
  const filteredHoses = useMemo(() => {
    let result = hoses.filter(hose => {
      // Check all active filters
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true; // No filter set for this column

        const hoseValue = String(hose[key] || '').toLowerCase();
        const filterValue = value.toLowerCase();

        // Exact match for dropdowns typically, but includes for text
        return hoseValue.includes(filterValue);
      });
    });

    // Apply sorting
    result.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];

      // Handle different data types
      if (sortBy === 'lengthMm') {
        aVal = parseFloat(aVal) || 0;
        bVal = parseFloat(bVal) || 0;
      } else if (sortBy === 'importedAt' || sortBy === 'createdAt') {
        aVal = new Date(aVal).getTime() || 0;
        bVal = new Date(bVal).getTime() || 0;
      } else {
        aVal = String(aVal || '').toLowerCase();
        bVal = String(bVal || '').toLowerCase();
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [hoses, filters, sortBy, sortOrder]);

  // Bulk selection handlers
  const handleSelectHose = useCallback((hoseId) => {
    setSelectedHoses(prev =>
      prev.includes(hoseId)
        ? prev.filter(id => id !== hoseId)
        : [...prev, hoseId]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedHoses.length === filteredHoses.length) {
      setSelectedHoses([]);
    } else {
      setSelectedHoses(filteredHoses.map(h => h.id));
    }
  }, [selectedHoses.length, filteredHoses]);

  const handleBulkDelete = useCallback(() => {
    if (selectedHoses.length === 0) {
      alert('No hoses selected');
      return;
    }

    if (!confirm(`Are you sure you want to delete ${selectedHoses.length} hose(s)?`)) {
      return;
    }

    setHoses(prev => prev.filter(h => !selectedHoses.includes(h.id)));
    setSelectedHoses([]);
    alert(`${selectedHoses.length} hose(s) deleted successfully`);
  }, [selectedHoses, setHoses]);

  // Sorting handler
  const handleSort = useCallback((field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  }, [sortBy]);





  return (
    <div className="hose-library">
      <div className="library-header">
        <div className="header-left">
          <h2>Hose Library</h2>
          <p>Browse and reuse approved hose configurations</p>
        </div>
        <div className="header-right">

          {canImport && (
            <button onClick={handleImportClick} className="btn-import">
              📥 Import from Excel
            </button>
          )}
        </div>
      </div>

      {/* Bulk actions - moved from filtered controls */}
      <div className="library-controls" style={{ justifyContent: 'flex-end', borderBottom: 'none', paddingBottom: 0 }}>
        {selectedHoses.length > 0 && (
          <>
            {selectedHoses.length === 1 && (
              <>
                <button
                  onClick={() => {
                    const hose = hoses.find(h => h.id === selectedHoses[0]);
                    if (hose) handleUseHose(hose);
                  }}
                  className="btn-primary"
                  style={{ marginLeft: '10px', padding: '10px 15px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: '#4a90e2', color: 'white' }}
                >
                  ➡️ Use Selected
                </button>
                <button
                  onClick={() => {
                    const hose = hoses.find(h => h.id === selectedHoses[0]);
                    if (hose) handleCloneHose(hose);
                  }}
                  className="btn-secondary"
                  style={{ marginLeft: '10px', padding: '10px 15px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: '#6c757d', color: 'white' }}
                >
                  📋 Clone Selected
                </button>
              </>
            )}
            <button
              onClick={handleBulkDelete}
              className="btn-danger"
              style={{ marginLeft: '10px' }}
            >
              🗑️ Delete Selected ({selectedHoses.length})
            </button>
          </>
        )}
      </div>

      {/* Bulk selection controls */}
      {filteredHoses.length > 0 && (
        <div className="bulk-controls" style={{ padding: '10px 20px', background: '#f5f7fa', borderBottom: '1px solid #dee2e6' }}>
          <label style={{ cursor: 'pointer', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={selectedHoses.length === filteredHoses.length && filteredHoses.length > 0}
              onChange={handleSelectAll}
              style={{ marginRight: '8px' }}
            />
            Select All ({filteredHoses.length})
          </label>
          {selectedHoses.length > 0 && (
            <span style={{ marginLeft: '20px', color: '#667eea', fontWeight: 'bold' }}>
              {selectedHoses.length} selected
            </span>
          )}
        </div>
      )}

      {/* Hose Table */}
      <div className="hose-table-container">
        {loading ? (
          <div className="loading-message">Loading hoses...</div>
        ) : (
          <table className="hose-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }} rowSpan="2">
                  <input
                    type="checkbox"
                    checked={selectedHoses.length === filteredHoses.length && filteredHoses.length > 0}
                    onChange={handleSelectAll}
                  />
                </th>
                <th onClick={() => handleSort('partNumber')} className="sortable">
                  Part Name {sortBy === 'partNumber' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('hoseType')} className="sortable">
                  Type {sortBy === 'hoseType' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th>Dash Size</th>
                <th>End A Type</th>
                <th>End A Shape</th>
                <th>End A Sex</th>
                <th>End B Type</th>
                <th>End B Shape</th>
                <th>End B Sex</th>
                <th>Phase Angle</th>
                <th onClick={() => handleSort('lengthMm')} className="sortable">
                  Length {sortBy === 'lengthMm' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th>Abrasion</th>
                <th>Tags</th>
                <th>Notes</th>
              </tr>
              {/* Filter Row */}
              <tr className="filter-row">
                <th>
                  <input
                    type="text"
                    value={filters.partNumber}
                    onChange={(e) => handleFilterChange('partNumber', e.target.value)}
                    placeholder="Search..."
                    className="filter-input"
                  />
                </th>
                <th>
                  <select
                    value={filters.hoseType}
                    onChange={(e) => handleFilterChange('hoseType', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All</option>
                    {getUniqueValues('hoseType').map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </th>
                <th>
                  <input
                    type="text"
                    value={filters.hoseDashSize}
                    onChange={(e) => handleFilterChange('hoseDashSize', e.target.value)}
                    placeholder="Size"
                    style={{ width: '60px' }}
                    className="filter-input"
                  />
                </th>
                <th>
                  <select
                    value={filters.endAFittingStd}
                    onChange={(e) => handleFilterChange('endAFittingStd', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All</option>
                    {getUniqueValues('endAFittingStd').map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </th>
                <th>
                  <select
                    value={filters.endAFittingShape}
                    onChange={(e) => handleFilterChange('endAFittingShape', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All</option>
                    {getUniqueValues('endAFittingShape').map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </th>
                <th>
                  <select
                    value={filters.endAFittingSex}
                    onChange={(e) => handleFilterChange('endAFittingSex', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All</option>
                    {getUniqueValues('endAFittingSex').map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </th>
                <th>
                  <select
                    value={filters.endBFittingStd}
                    onChange={(e) => handleFilterChange('endBFittingStd', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All</option>
                    {getUniqueValues('endBFittingStd').map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </th>
                <th>
                  <select
                    value={filters.endBFittingShape}
                    onChange={(e) => handleFilterChange('endBFittingShape', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All</option>
                    {getUniqueValues('endBFittingShape').map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </th>
                <th>
                  <select
                    value={filters.endBFittingSex}
                    onChange={(e) => handleFilterChange('endBFittingSex', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All</option>
                    {getUniqueValues('endBFittingSex').map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </th>
                <th>
                  <input
                    type="text"
                    value={filters.phaseAngle}
                    onChange={(e) => handleFilterChange('phaseAngle', e.target.value)}
                    placeholder="Angle"
                    style={{ width: '50px' }}
                    className="filter-input"
                  />
                </th>
                <th>
                  <input
                    type="text"
                    value={filters.lengthMm}
                    onChange={(e) => handleFilterChange('lengthMm', e.target.value)}
                    placeholder="Len"
                    style={{ width: '60px' }}
                    className="filter-input"
                  />
                </th>
                <th>
                  <select
                    value={filters.hasAbrasion}
                    onChange={(e) => handleFilterChange('hasAbrasion', e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </th>
                <th>
                  <input
                    type="text"
                    value={filters.tagOption}
                    onChange={(e) => handleFilterChange('tagOption', e.target.value)}
                    placeholder="Filter"
                    className="filter-input"
                  />
                </th>
                <th>
                  <input
                    type="text"
                    value={filters.notes}
                    onChange={(e) => handleFilterChange('notes', e.target.value)}
                    placeholder="Search notes"
                    className="filter-input"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredHoses.length === 0 ? (
                <tr>
                  <td colSpan="14" style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                    <p>No hoses found matching the selected filters.</p>
                    {canImport && (
                      <p style={{ marginTop: '10px' }}>
                        <button
                          onClick={handleImportClick}
                          style={{ background: 'none', border: 'none', color: '#4a90e2', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
                        >
                          Import from Excel
                        </button>
                        {' '}to add new items.
                      </p>
                    )}
                  </td>
                </tr>
              ) : (
                filteredHoses.map((hose, index) => (
                  <tr key={hose.id || index} className={selectedHoses.includes(hose.id) ? 'selected' : ''}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedHoses.includes(hose.id)}
                        onChange={() => handleSelectHose(hose.id)}
                      />
                    </td>
                    <td style={{ fontWeight: 500 }}>{hose.partNumber}</td>
                    <td>{hose.hoseType}</td>
                    <td>{hose.hoseDashSize}</td>
                    <td>{hose.endAFittingStd}</td>
                    <td>{hose.endAFittingShape}</td>
                    <td>{hose.endAFittingSex}</td>
                    <td>{hose.endBFittingStd}</td>
                    <td>{hose.endBFittingShape}</td>
                    <td>{hose.endBFittingSex}</td>
                    <td>{hose.phaseAngle || '-'}</td>
                    <td>{hose.lengthMm} mm</td>
                    <td>{hose.hasAbrasion ? 'Yes' : 'No'}</td>
                    <td>{hose.tagOption || '-'}</td>
                    <td className="notes-cell" title={hose.notes}>{hose.notes || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Import Hoses from Excel</h3>
              <button onClick={() => setShowImportModal(false)} className="btn-close">×</button>
            </div>
            <div className="modal-body">
              <p>Upload an Excel file with your existing hose data.</p>
              <div className="template-info">
                <h4>Required Columns:</h4>
                <ul>
                  <li>Part Number</li>
                  <li>Hose Type</li>
                  <li>Hose Dash Size (or Bore Size)</li>
                  <li>Length (mm)</li>
                  <li>End A Standard (or Type)</li>
                  <li>End A Size</li>
                  <li>End A Shape (or Angle)</li>
                  <li>End A Sex</li>
                  <li>End B Standard</li>
                  <li>End B Size</li>
                  <li>End B Shape</li>
                  <li>End B Sex</li>
                  <li>Phase Angle</li>
                  <li>Abrasion (Yes/No)</li>
                  <li>Tags</li>
                  <li>Notes</li>
                </ul>
              </div>
              <div className="file-upload">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      // Validate file type
                      const isValidExtension = FILE_UPLOAD.EXCEL_EXTENSIONS.some(
                        ext => file.name.toLowerCase().endsWith(ext)
                      );
                      if (!isValidExtension) {
                        alert(`Please select an Excel file (${FILE_UPLOAD.EXCEL_EXTENSIONS.join(', ')})`);
                        e.target.value = ''; // Clear the input
                        return;
                      }
                      handleImportFile(file);
                    }
                  }}
                  id="excel-file"
                />
                <label htmlFor="excel-file" className="btn-upload">
                  📁 Choose Excel File
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HoseLibrary;

import React, { useState, useEffect } from 'react';
import { ExportService, DrawingService } from '../services';

const ExportManager = () => {
  const [hoseDrawings, setHoseDrawings] = useState([]);
  const [selectedHose, setSelectedHose] = useState(null);
  const [exportStatus, setExportStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const exportService = new ExportService();
  const drawingService = new DrawingService();

  useEffect(() => {
    loadHoseDrawings();
  }, []);

  const loadHoseDrawings = async () => {
    try {
      setLoading(true);
      const drawings = await window.electron.getAllHoseDrawings();
      setHoseDrawings(drawings);
    } catch (err) {
      setError('Failed to load hose drawings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async (hoseId) => {
    try {
      setLoading(true);
      setExportStatus(null);
      setError(null);
      
      const hose = hoseDrawings.find(d => d.id === hoseId);
      if (!hose) {
        throw new Error('Hose drawing not found');
      }
      
      // Use IPC to export PDF
      const outputPath = await window.electron.exportDrawingToPdf(hoseId);
      setExportStatus('PDF export completed successfully: ' + outputPath);
      setSelectedHose(hose);
    } catch (err) {
      setError('Failed to export PDF: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportImage = async (hoseId) => {
    try {
      setLoading(true);
      setExportStatus(null);
      setError(null);
      
      const hose = hoseDrawings.find(d => d.id === hoseId);
      if (!hose) {
        throw new Error('Hose drawing not found');
      }
      
      // Use IPC to export image
      const outputPath = await window.electron.exportDrawingToImage(hoseId);
      setExportStatus('Image export completed successfully: ' + outputPath);
      setSelectedHose(hose);
    } catch (err) {
      setError('Failed to export image: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setLoading(true);
      setExportStatus(null);
      setError(null);
      
      // Use IPC to export Excel
      const outputPath = await window.electron.exportToExcel(hoseDrawings);
      setExportStatus('Excel export completed successfully: ' + outputPath);
    } catch (err) {
      setError('Failed to export Excel: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="export-manager">
      <h2>Export & Documentation</h2>
      
      {error && <div className="error-message">{error}</div>}
      {exportStatus && <div className="success-message">{exportStatus}</div>}
      
      <div className="export-section">
        <h3>Export Options</h3>
        
        <div className="export-controls">
          <div className="form-group">
            <label>Select Hose Drawing:</label>
            <select 
              value={selectedHose?.id || ''}
              onChange={(e) => setSelectedHose(hoseDrawings.find(d => d.id === parseInt(e.target.value)))}
              disabled={loading}
            >
              <option value="">Select a hose drawing</option>
              {hoseDrawings.map(drawing => (
                <option key={drawing.id} value={drawing.id}>
                  {drawing.hoseCode} - {drawing.hoseType} -{Math.abs(drawing.boreSize)} ({drawing.length}mm)
                </option>
              ))}
            </select>
          </div>
          
          <div className="export-buttons">
            <button 
              onClick={() => selectedHose && handleExportPDF(selectedHose.id)}
              disabled={!selectedHose || loading}
              className="pdf-btn"
            >
              {loading ? 'Exporting...' : 'Export as PDF'}
            </button>
            
            <button 
              onClick={() => selectedHose && handleExportImage(selectedHose.id)}
              disabled={!selectedHose || loading}
              className="image-btn"
            >
              {loading ? 'Exporting...' : 'Export as Image'}
            </button>
            
            <button 
              onClick={handleExportExcel}
              disabled={loading}
              className="excel-btn"
            >
              {loading ? 'Exporting...' : 'Export All as Excel'}
            </button>
          </div>
        </div>
      </div>
      
      <div className="export-info">
        <h3>Export Formats</h3>
        
        <div className="formats-grid">
          <div className="format-card">
            <div className="format-icon pdf">PDF</div>
            <h4>PDF Datasheet</h4>
            <p>Professional datasheet with all hose specifications, fittings details, and technical information.</p>
            <ul>
              <li>High-quality print-ready format</li>
              <li>Includes all technical specifications</li>
              <li>Company branding and logos</li>
            </ul>
          </div>
          
          <div className="format-card">
            <div className="format-icon image">PNG</div>
            <h4>Drawing Image</h4>
            <p>High-resolution image of the hose drawing for use in presentations, documentation, or sharing.</p>
            <ul>
              <li>PNG format for easy sharing</li>
              <li>Clear visualization of the assembly</li>
              <li>Transparent background option</li>
            </ul>
          </div>
          
          <div className="format-card">
            <div className="format-icon excel">XLSX</div>
            <h4>Excel Spreadsheet</h4>
            <p>Complete data export in spreadsheet format for analysis, reporting, or integration with other systems.</p>
            <ul>
              <li>All hose data in tabular format</li>
              <li>Filtering and sorting capabilities</li>
              <li>Compatible with most business systems</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportManager;
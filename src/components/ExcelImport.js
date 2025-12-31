import React, { useState, useRef } from 'react';
import { ExcelService, DrawingService } from '../services';

const ExcelImport = () => {
  const [importStatus, setImportStatus] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importResults, setImportResults] = useState(null);
  const [errors, setErrors] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const fileInputRef = useRef(null);

  const excelService = new ExcelService();
  const drawingService = new DrawingService();

  const handleDownloadTemplate = () => {
    try {
      excelService.createExcelTemplate();
    } catch (error) {
      setImportStatus('error');
      setErrors(['Failed to create template: ' + error.message]);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setImportStatus('error');
      setErrors(['Please upload a valid Excel file (.xlsx or .xls)']);
      return;
    }

    setIsProcessing(true);
    setImportStatus(null);
    setErrors([]);
    setWarnings([]);

    try {
      const result = await excelService.processExcelFile(file);
      
      if (result.success) {
        setImportStatus('success');
        setImportResults(result);
      } else {
        setImportStatus('validation-error');
        setErrors(result.errors);
        setWarnings(result.warnings);
      }
    } catch (error) {
      setImportStatus('error');
      setErrors(['Failed to process file: ' + error.message]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImport = async () => {
    if (!importResults) return;

    setIsProcessing(true);
    setImportStatus(null);
    setErrors([]);
    setWarnings([]);

    try {
      // Use IPC to import data
      const result = await window.electron.importExcelData(importResults.data);
      
      setImportStatus('import-success');
      setImportResults({
        ...importResults,
        importedCount: importResults.data.length
      });
    } catch (error) {
      setImportStatus('error');
      setErrors(['Failed to import data: ' + error.message]);
    } finally {
      setIsProcessing(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="excel-import">
      <h2>Excel Import</h2>
      
      <div className="import-section">
        <div className="template-download">
          <h3>Download Template</h3>
          <p>Download our Excel template to ensure your data is formatted correctly for import.</p>
          <button onClick={handleDownloadTemplate} className="download-btn">
            Download Excel Template
          </button>
        </div>
        
        <div className="file-upload">
          <h3>Upload Excel File</h3>
          <p>Upload your completed Excel file to import hose data.</p>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".xlsx,.xls"
            style={{ display: 'none' }}
          />
          
          <button onClick={triggerFileInput} className="upload-btn" disabled={isProcessing}>
            {isProcessing ? 'Processing...' : 'Select Excel File'}
          </button>
          
          {importStatus === 'validation-error' && (
            <div className="validation-results">
              <h4>Validation Results</h4>
              {errors.length > 0 && (
                <div className="errors">
                  <h5>Errors Found:</h5>
                  <ul>
                    {errors.map((error, index) => (
                      <li key={index} className="error-item">{error}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {warnings.length > 0 && (
                <div className="warnings">
                  <h5>Warnings:</h5>
                  <ul>
                    {warnings.map((warning, index) => (
                      <li key={index} className="warning-item">{warning}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              <p>Please fix the errors above and try uploading again.</p>
            </div>
          )}
          
          {importStatus === 'success' && importResults && (
            <div className="preview-section">
              <h4>Import Preview</h4>
              <p>Found {importResults.data.length} hose records ready for import.</p>
              
              <div className="data-preview">
                <h5>Sample Data:</h5>
                <table className="preview-table">
                  <thead>
                    <tr>
                      <th>Bore</th>
                      <th>Hose Type</th>
                      <th>Length</th>
                      <th>End A</th>
                      <th>End B</th>
                      <th>Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {importResults.data.slice(0, 5).map((row, index) => (
                      <tr key={index}>
                        <td>{row.Bore}</td>
                        <td>{row['Hose Type']}</td>
                        <td>{row.Length}</td>
                        <td>{row['End A Fitting']} {row['End A Size']}</td>
                        <td>{row['End B Fitting']} {row['End B Size']}</td>
                        <td>{row.Quantity || 1}</td>
                      </tr>
                    ))}
                    {importResults.data.length > 5 && (
                      <tr>
                        <td colSpan="6">... and {importResults.data.length - 5} more records</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              
              <button onClick={handleImport} className="import-btn" disabled={isProcessing}>
                {isProcessing ? 'Importing...' : 'Import Data'}
              </button>
            </div>
          )}
          
          {importStatus === 'import-success' && (
            <div className="success-message">
              <h4>Import Successful!</h4>
              <p>Successfully imported {importResults?.importedCount || 0} hose records.</p>
              <button onClick={() => {
                setImportStatus(null);
                setImportResults(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}>
                Import Another File
              </button>
            </div>
          )}
          
          {importStatus === 'error' && (
            <div className="error-message">
              <h4>Import Failed</h4>
              {errors.map((error, index) => (
                <p key={index}>{error}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExcelImport;
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

class ExcelService {
  // Create and download Excel template - browser-compatible
  createExcelTemplate() {
    // Define the template structure
    const templateData = [
      {
        'Bore': '',
        'Hose Type': '',
        'Length': '',
        'End A Fitting': '',
        'End A Size': '',
        'End A Angle': '',
        'End B Fitting': '',
        'End B Size': '',
        'End B Angle': '',
        'Sleeve': '',
        'Quantity': '',
        'Notes': ''
      }
    ];

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(templateData);
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Hose_Template');
    
    // Add documentation sheet
    const docData = [
      ['Hose Pro - Excel Import Template'],
      [''],
      ['Instructions:'],
      ['1. Fill in the fields for each hose you want to import'],
      ['2. Bore: Enter the bore size (e.g., -4, -6, -8, etc.)'],
      ['3. Hose Type: Enter the hose type (e.g., R1, R2, R12, etc.)'],
      ['4. Length: Enter the length in millimeters'],
      ['5. End A/B Fitting: Enter the fitting type (e.g., JIC, ORFS, BSP, NPT)'],
      ['6. End A/B Size: Enter the fitting size'],
      ['7. End A/B Angle: Enter the angle in degrees (0, 45, 90, 180)'],
      ['8. Sleeve: Enter any sleeve or protection information'],
      ['9. Quantity: Enter the number of hoses of this configuration'],
      ['10. Notes: Add any additional notes'],
      [''],
      ['Validation Rules:'],
      ['• Bore size must be between -4 and -64'],
      ['• Length must be a positive number'],
      ['• Angles must be 0, 45, 90, or 180'],
      ['• Quantity must be a positive integer']
    ];
    
    const docWs = XLSX.utils.aoa_to_sheet(docData);
    XLSX.utils.book_append_sheet(wb, docWs, 'Instructions');
    
    // Generate buffer
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    
    // Save file
    const blob = new Blob([wbout], { type: 'application/octet-stream' });
    saveAs(blob, 'hose_import_template.xlsx');
  }

  // Process imported Excel file - browser-compatible
  processExcelFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          
          // Get the first worksheet
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          // Convert to JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          
          // Validate and process data
          const validationResult = this.validateExcelData(jsonData);
          
          if (!validationResult.isValid) {
            resolve({
              success: false,
              errors: validationResult.errors,
              warnings: validationResult.warnings,
              data: jsonData
            });
            return;
          }
          
          resolve({
            success: true,
            data: jsonData
          });
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => {
        reject(new Error('Error reading file'));
      };
      
      reader.readAsArrayBuffer(file);
    });
  }

  // Validate Excel data - browser-compatible
  validateExcelData(data) {
    const errors = [];
    const warnings = [];
    
    data.forEach((row, index) => {
      const rowNum = index + 2; // +1 for header, +1 for 0-based index
      
      // Validate bore size
      if (row.Bore) {
        const bore = parseInt(row.Bore);
        if (isNaN(bore) || bore > -4 || bore < -64) {
          errors.push(`Row ${rowNum}: Invalid bore size. Must be between -4 and -64.`);
        }
      } else {
        errors.push(`Row ${rowNum}: Bore size is required.`);
      }
      
      // Validate hose type
      if (!row['Hose Type']) {
        errors.push(`Row ${rowNum}: Hose type is required.`);
      }
      
      // Validate length
      if (row.Length) {
        const length = parseFloat(row.Length);
        if (isNaN(length) || length <= 0) {
          errors.push(`Row ${rowNum}: Invalid length. Must be a positive number.`);
        }
      } else {
        errors.push(`Row ${rowNum}: Length is required.`);
      }
      
      // Validate angles
      if (row['End A Angle']) {
        const angleA = parseInt(row['End A Angle']);
        if (![0, 45, 90, 180].includes(angleA)) {
          errors.push(`Row ${rowNum}: Invalid End A angle. Must be 0, 45, 90, or 180.`);
        }
      }
      
      if (row['End B Angle']) {
        const angleB = parseInt(row['End B Angle']);
        if (![0, 45, 90, 180].includes(angleB)) {
          errors.push(`Row ${rowNum}: Invalid End B angle. Must be 0, 45, 90, or 180.`);
        }
      }
      
      // Validate quantity
      if (row.Quantity) {
        const quantity = parseInt(row.Quantity);
        if (isNaN(quantity) || quantity <= 0) {
          errors.push(`Row ${rowNum}: Invalid quantity. Must be a positive integer.`);
        }
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Transform hose data for export - browser-compatible
  transformHoseDataForExport(hoses) {
    return hoses.map(hose => ({
      'Hose Code': hose.hoseCode,
      'Bore Size': hose.boreSize,
      'Hose Type': hose.hoseType,
      'Length (mm)': hose.length,
      'End A Fitting': `${hose.endAFittingType} ${hose.endAFittingSize} (${hose.endAAngle}°)`,
      'End B Fitting': `${hose.endBFittingType} ${hose.endBFittingSize} (${hose.endBAngle}°)`,
      'Sleeve': hose.sleeve || '',
      'Pressure Rating': `${hose.pressureRating} bar`,
      'Created At': new Date(hose.createdAt).toLocaleDateString()
    }));
  }

  // Export hoses to Excel - browser-compatible
  exportHosesToExcel(hoses) {
    // Transform hose data for export
    const exportData = this.transformHoseDataForExport(hoses);
    
    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(exportData);
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Hose_Export');
    
    // Generate buffer
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    
    // Save file
    const blob = new Blob([wbout], { type: 'application/octet-stream' });
    saveAs(blob, 'hose_export.xlsx');
  }
}

export default ExcelService;
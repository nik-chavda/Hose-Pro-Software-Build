import jsPDF from 'jspdf';
import 'jspdf-autotable';

/**
 * PDF Export Service
 * Handles generation of PDF documents for hose drawings and reports
 */
class PDFExportService {
  /**
   * Export a single hose drawing to PDF
   * @param {Object} drawing - Hose drawing data
   * @param {Object} options - Export options
   */
  exportDrawingToPDF(drawing, options = {}) {
    const {
      includeDrawing = true,
      includeSpecifications = true,
      includeNotes = true,
      orientation = 'portrait',
      format = 'a4'
    } = options;

    const doc = new jsPDF({
      orientation,
      unit: 'mm',
      format
    });

    let yPosition = 20;

    // Add header
    yPosition = this.addHeader(doc, yPosition);

    // Add title
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Hose Assembly Drawing', 105, yPosition, { align: 'center' });
    yPosition += 15;

    // Add part number
    doc.setFontSize(14);
    doc.text(`Part Number: ${drawing.partNumber || 'N/A'}`, 20, yPosition);
    yPosition += 10;

    // Add date
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, yPosition);
    yPosition += 10;

    // Add specifications table
    if (includeSpecifications) {
      yPosition = this.addSpecificationsTable(doc, drawing, yPosition);
    }

    // Add drawing if SVG is available
    if (includeDrawing && drawing.svgData) {
      yPosition = this.addDrawing(doc, drawing, yPosition);
    }

    // Add notes
    if (includeNotes && drawing.notes) {
      yPosition = this.addNotes(doc, drawing.notes, yPosition);
    }

    // Add footer
    this.addFooter(doc);

    // Save the PDF
    const fileName = `${drawing.partNumber || 'hose-drawing'}_${Date.now()}.pdf`;
    doc.save(fileName);

    return fileName;
  }

  /**
   * Export multiple hose drawings to a single PDF
   * @param {Array} drawings - Array of hose drawing data
   */
  exportMultipleDrawingsToPDF(drawings) {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    drawings.forEach((drawing, index) => {
      if (index > 0) {
        doc.addPage();
      }

      let yPosition = 20;

      // Add header
      yPosition = this.addHeader(doc, yPosition);

      // Add title
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text(`Drawing ${index + 1} of ${drawings.length}`, 105, yPosition, { align: 'center' });
      yPosition += 10;

      doc.setFontSize(14);
      doc.text(`Part Number: ${drawing.partNumber || 'N/A'}`, 20, yPosition);
      yPosition += 10;

      // Add specifications table
      yPosition = this.addSpecificationsTable(doc, drawing, yPosition);

      // Add notes if available
      if (drawing.notes) {
        yPosition = this.addNotes(doc, drawing.notes, yPosition);
      }

      // Add footer
      this.addFooter(doc);
    });

    const fileName = `hose-drawings-batch_${Date.now()}.pdf`;
    doc.save(fileName);

    return fileName;
  }

  /**
   * Export hose library to PDF
   * @param {Array} hoses - Array of hose data
   */
  exportLibraryToPDF(hoses) {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    let yPosition = 20;

    // Add header
    yPosition = this.addHeader(doc, yPosition);

    // Add title
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Hose Library Catalog', 148.5, yPosition, { align: 'center' });
    yPosition += 15;

    // Add summary
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Total Hoses: ${hoses.length}`, 20, yPosition);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 220, yPosition);
    yPosition += 10;

    // Create table data
    const tableData = hoses.map(hose => [
      hose.partNumber || 'N/A',
      `${hose.hoseType || ''} ${hose.hoseDashSize || ''}`,
      `${hose.lengthMm || 'N/A'} mm`,
      `${hose.endAFittingStd || 'N/A'} ${hose.endAFittingShape || ''}`,
      `${hose.endBFittingStd || 'N/A'} ${hose.endBFittingShape || ''}`,
      hose.source || 'N/A'
    ]);

    // Add table
    doc.autoTable({
      startY: yPosition,
      head: [['Part Number', 'Hose Type', 'Length', 'End A', 'End B', 'Source']],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [102, 126, 234], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { top: 20, left: 20, right: 20 }
    });

    // Add footer
    this.addFooter(doc);

    const fileName = `hose-library_${Date.now()}.pdf`;
    doc.save(fileName);

    return fileName;
  }

  /**
   * Export report to PDF
   * @param {Array} submissions - Array of submission data
   * @param {Object} filters - Applied filters
   */
  exportReportToPDF(submissions, filters = {}) {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    let yPosition = 20;

    // Add header
    yPosition = this.addHeader(doc, yPosition);

    // Add title
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Hose Submissions Report', 148.5, yPosition, { align: 'center' });
    yPosition += 15;

    // Add filters info
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Total Submissions: ${submissions.length}`, 20, yPosition);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 220, yPosition);
    yPosition += 10;

    // Create table data
    const tableData = submissions.map(sub => [
      `#${sub.id || 'N/A'}`,
      sub.partNumber || 'N/A',
      sub.createdByName || 'Unknown',
      new Date(sub.submittedAt).toLocaleDateString(),
      sub.status || 'N/A',
      sub.rejectionCount || '0',
      sub.hoseType || 'N/A'
    ]);

    // Add table
    doc.autoTable({
      startY: yPosition,
      head: [['ID', 'Part Number', 'Designer', 'Submitted', 'Status', 'Rejections', 'Hose Type']],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [102, 126, 234], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { top: 20, left: 20, right: 20 }
    });

    // Add footer
    this.addFooter(doc);

    const fileName = `submissions-report_${Date.now()}.pdf`;
    doc.save(fileName);

    return fileName;
  }

  /**
   * Add header to PDF
   */
  addHeader(doc, yPosition) {
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('HosePro', 20, yPosition);
    
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text('Hydraulic Hose Management System', 20, yPosition + 4);
    
    // Add line
    doc.setDrawColor(102, 126, 234);
    doc.setLineWidth(0.5);
    doc.line(20, yPosition + 7, 190, yPosition + 7);
    
    return yPosition + 15;
  }

  /**
   * Add specifications table to PDF
   */
  addSpecificationsTable(doc, drawing, yPosition) {
    const specifications = [
      ['Hose Type', `${drawing.hoseType || 'N/A'} ${drawing.hoseDashSize || ''}`],
      ['Length', `${drawing.lengthMm || 'N/A'} mm`],
      ['End A Fitting', `${drawing.endAFittingStd || 'N/A'} ${drawing.endAFittingShape || ''} ${drawing.endAFittingSex || ''}`],
      ['End A Dash Size', drawing.endADashSize || 'Same as hose'],
      ['End B Fitting', `${drawing.endBFittingStd || 'N/A'} ${drawing.endBFittingShape || ''} ${drawing.endBFittingSex || ''}`],
      ['End B Dash Size', drawing.endBDashSize || 'Same as hose'],
      ['Phase Angle', drawing.phaseAngle ? `${drawing.phaseAngle}°` : 'N/A'],
      ['Abrasion Protection', drawing.hasAbrasion ? 'Yes' : 'No'],
      ['Tag Marking', drawing.tagOption || 'N/A']
    ];

    // Add sleeves if any
    if (drawing.sleeves && drawing.sleeves.length > 0) {
      drawing.sleeves.forEach((sleeve, index) => {
        specifications.push([
          `Sleeve ${index + 1}`,
          `${sleeve.type}, ${sleeve.coverage} (${sleeve.reference})`
        ]);
      });
    }

    doc.autoTable({
      startY: yPosition,
      body: specifications,
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50 },
        1: { cellWidth: 'auto' }
      },
      margin: { left: 20, right: 20 }
    });

    return doc.lastAutoTable.finalY + 10;
  }

  /**
   * Add drawing/image to PDF
   */
  addDrawing(doc, drawing, yPosition) {
    // Note: SVG to image conversion would require additional library
    // For now, add placeholder
    doc.setFontSize(10);
    doc.setFont(undefined, 'italic');
    doc.text('[Drawing Preview]', 105, yPosition, { align: 'center' });
    
    // Draw a simple box as placeholder
    doc.setDrawColor(200);
    doc.rect(40, yPosition + 5, 130, 60);
    
    return yPosition + 75;
  }

  /**
   * Add notes section to PDF
   */
  addNotes(doc, notes, yPosition) {
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('Notes:', 20, yPosition);
    yPosition += 7;

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    const splitNotes = doc.splitTextToSize(notes, 170);
    doc.text(splitNotes, 20, yPosition);

    return yPosition + (splitNotes.length * 5) + 10;
  }

  /**
   * Add footer to PDF
   */
  addFooter(doc) {
    const pageCount = doc.internal.getNumberOfPages();
    
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      
      // Add line
      doc.setDrawColor(200);
      doc.setLineWidth(0.3);
      doc.line(20, 280, 190, 280);
      
      // Add page number
      doc.setFontSize(8);
      doc.setFont(undefined, 'normal');
      doc.text(
        `Page ${i} of ${pageCount}`,
        105,
        285,
        { align: 'center' }
      );
      
      // Add timestamp
      doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        190,
        285,
        { align: 'right' }
      );
    }
  }
}

export default new PDFExportService();

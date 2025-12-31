/**
 * Utility functions for generating part names
 */

/**
 * Get mapped field value based on field mappings
 */
export const getMappedValue = (items, id, fieldMappings, mappingKey) => {
  const item = items.find(i => i.id === parseInt(id));
  if (!item) return 'UNK';
  
  const mapping = fieldMappings[mappingKey] || 'code';
  return item[mapping] || item.code || 'UNK';
};

/**
 * Generate part name from form data and configuration
 */
export const generatePartName = (formData, config) => {
  const { hoseTypes, fittingStandards, abrasionOptions, fieldMappings } = config;
  
  // Get custom format from localStorage
  const customFormat = localStorage.getItem('partNameFormat') || 'HOSE -[DASH] [ENDA] [ENDB] [TYPE] [LENGTH]mm';
  
  // Get hose type using field mapping
  const hoseTypeValue = getMappedValue(hoseTypes, formData.hoseTypeId, fieldMappings, 'TYPE');
  
  // Get abrasion option from first sleeve (if any)
  let abrasionValue = '';
  if (formData.hasAbrasion && formData.sleeves.length > 0 && formData.sleeves[0].sleeveTypeId) {
    abrasionValue = getMappedValue(abrasionOptions, formData.sleeves[0].sleeveTypeId, fieldMappings, 'ABRASION');
  }
  
  // Smart fitting standard logic with field mappings
  let fittingStandardString = '';
  if (formData.endAFittingStd && formData.endBFittingStd) {
    const endAStd = fittingStandards.find(f => f.code === formData.endAFittingStd);
    const endBStd = fittingStandards.find(f => f.code === formData.endBFittingStd);
    
    const endAMapping = fieldMappings.ENDA || 'code';
    const endBMapping = fieldMappings.ENDB || 'code';
    
    const endAValue = endAStd ? (endAStd[endAMapping] || endAStd.code) : formData.endAFittingStd;
    const endBValue = endBStd ? (endBStd[endBMapping] || endBStd.code) : formData.endBFittingStd;
    
    if (formData.endAFittingStd === formData.endBFittingStd && endAMapping === endBMapping) {
      fittingStandardString = endAValue;
    } else {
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
  if (partName.includes('[ENDA]') && partName.includes('[ENDB]')) {
    partName = partName.replace('[ENDA]', fittingStandardString).replace('[ENDB]', '').replace(/\s+/g, ' ').trim();
  } else if (partName.includes('[ENDA]')) {
    partName = partName.replace('[ENDA]', endAString);
  } else if (partName.includes('[ENDB]')) {
    partName = partName.replace('[ENDB]', endBString);
  }
  
  return partName;
};

/**
 * Calculate total sleeve coverage
 */
export const calculateSleeveCoverage = (formData) => {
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

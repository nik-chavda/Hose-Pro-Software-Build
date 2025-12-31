/**
 * Validation utility functions
 */

/**
 * Validate form data
 */
export const validateForm = (formData) => {
  const errors = [];
  const warnings = [];

  // Required field validations
  if (!formData.hoseDashSize) {
    errors.push('Hose dash size is required');
  }
  if (!formData.hoseTypeId) {
    errors.push('Hose type is required');
  }
  if (!formData.lengthMm || parseFloat(formData.lengthMm) <= 0) {
    errors.push('Valid hose length is required');
  }
  if (!formData.endAFittingStd) {
    errors.push('End A fitting standard is required');
  }
  if (!formData.endAFittingShape) {
    errors.push('End A fitting shape is required');
  }
  if (!formData.endBFittingStd) {
    errors.push('End B fitting standard is required');
  }
  if (!formData.endBFittingShape) {
    errors.push('End B fitting shape is required');
  }

  // Phase angle validation - required when both ends are non-straight
  if (shouldShowPhaseAngle(formData)) {
    if (formData.phaseAngle === '' || formData.phaseAngle === null || formData.phaseAngle === undefined) {
      errors.push('Phase angle is required when both fittings are non-straight (enter 0 if no phase angle)');
    } else {
      const angle = parseFloat(formData.phaseAngle);
      if (isNaN(angle) || angle < 0 || angle > 360) {
        errors.push('Phase angle must be between 0 and 360 degrees');
      }
    }
  }

  // Sleeve validations
  if (formData.hasAbrasion) {
    formData.sleeves.forEach((sleeve, index) => {
      if (!sleeve.sleeveTypeId) {
        errors.push(`Sleeve ${index + 1}: Type is required`);
      }
      if (sleeve.coverageType === 'CUSTOM') {
        if (!sleeve.lengthMm || parseFloat(sleeve.lengthMm) <= 0) {
          errors.push(`Sleeve ${index + 1}: Valid length is required for custom coverage`);
        }
      }
    });

    // Check total coverage
    const hoseLength = parseFloat(formData.lengthMm) || 0;
    let totalCoverage = 0;
    formData.sleeves.forEach(sleeve => {
      if (sleeve.coverageType === 'FULL') {
        totalCoverage += hoseLength;
      } else if (sleeve.coverageType === 'CUSTOM') {
        totalCoverage += parseFloat(sleeve.lengthMm) || 0;
      }
    });

    if (totalCoverage > hoseLength) {
      warnings.push('Total sleeve coverage exceeds hose length');
    }
  }

  return { errors, warnings };
};

/**
 * Check if phase angle should be shown
 */
export const shouldShowPhaseAngle = (formData) => {
  return formData.endAFittingShape && formData.endBFittingShape &&
         formData.endAFittingShape !== 'STRAIGHT' && formData.endBFittingShape !== 'STRAIGHT';
};

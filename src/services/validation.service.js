class ValidationService {
  constructor() {
    // Define validation rules
    this.rules = {
      pressure: {
        name: "Pressure Rating Validation",
        description: "Ensure pressure does not exceed hose rating",
        severity: "warning" // warning or error
      },
      bendRadius: {
        name: "Bend Radius Validation",
        description: "Check for bend radius violations",
        severity: "warning"
      },
      boreMismatch: {
        name: "Bore Size Mismatch",
        description: "Validate bore size compatibility between hose and fittings",
        severity: "error"
      }
    };
  }

  // Validate a hose drawing against all rules
  async validateHoseDrawing(hoseDrawing, template) {
    const results = [];
    
    // Pressure validation
    const pressureResult = this.validatePressure(hoseDrawing, template);
    if (pressureResult) results.push(pressureResult);
    
    // Bend radius validation
    const bendRadiusResult = this.validateBendRadius(hoseDrawing, template);
    if (bendRadiusResult) results.push(bendRadiusResult);
    
    // Bore mismatch validation
    const boreMismatchResult = this.validateBoreMismatch(hoseDrawing);
    if (boreMismatchResult) results.push(boreMismatchResult);
    
    return results;
  }

  // Validate pressure rating
  validatePressure(hoseDrawing, template) {
    if (!template || !hoseDrawing) return null;
    
    // Check if pressure exceeds template rating
    if (hoseDrawing.pressureRating > template.minWorkingPressure) {
      return {
        rule: this.rules.pressure,
        passed: false,
        message: `Pressure (${hoseDrawing.pressureRating} bar) exceeds template rating (${template.minWorkingPressure} bar)`,
        details: {
          pressure: hoseDrawing.pressureRating,
          rating: template.minWorkingPressure
        }
      };
    }
    
    return {
      rule: this.rules.pressure,
      passed: true,
      message: `Pressure (${hoseDrawing.pressureRating} bar) is within template rating (${template.minWorkingPressure} bar)`,
      details: {
        pressure: hoseDrawing.pressureRating,
        rating: template.minWorkingPressure
      }
    };
  }

  // Validate bend radius
  validateBendRadius(hoseDrawing, template) {
    if (!template || !hoseDrawing) return null;
    
    // For bent hoses (non-straight), check bend radius
    if (hoseDrawing.endAFitting.angle !== 0 || hoseDrawing.endBFitting.angle !== 0) {
      // Simplified check - in reality this would be more complex
      if (hoseDrawing.length < template.minBendRadius) {
        return {
          rule: this.rules.bendRadius,
          passed: false,
          message: `Hose length (${hoseDrawing.length} mm) is less than minimum bend radius (${template.minBendRadius} mm)`,
          details: {
            length: hoseDrawing.length,
            minBendRadius: template.minBendRadius
          }
        };
      }
    }
    
    return {
      rule: this.rules.bendRadius,
      passed: true,
      message: `Bend radius validation passed`,
      details: {
        length: hoseDrawing.length,
        minBendRadius: template.minBendRadius
      }
    };
  }

  // Validate bore size compatibility
  validateBoreMismatch(hoseDrawing) {
    // Check if bore size is within valid range
    const boreSize = Math.abs(hoseDrawing.boreSize);
    if (boreSize < 4 || boreSize > 64) {
      return {
        rule: this.rules.boreMismatch,
        passed: false,
        message: `Invalid bore size: -${hoseDrawing.boreSize}. Must be between -4 and -64.`,
        details: {
          boreSize: hoseDrawing.boreSize
        }
      };
    }
    
    // Check fitting bore compatibility (simplified)
    // In reality, this would check specific fitting catalogs
    const fittingSizes = [4, 6, 8, 10, 12, 16, 20];
    if (!fittingSizes.includes(Math.abs(hoseDrawing.boreSize))) {
      return {
        rule: this.rules.boreMismatch,
        passed: false,
        message: `Bore size -${hoseDrawing.boreSize} may not be compatible with standard fittings`,
        details: {
          boreSize: hoseDrawing.boreSize
        }
      };
    }
    
    return {
      rule: this.rules.boreMismatch,
      passed: true,
      message: `Bore size validation passed`,
      details: {
        boreSize: hoseDrawing.boreSize
      }
    };
  }

  // Get all validation rules
  getValidationRules() {
    return this.rules;
  }

  // Add custom validation rule
  addValidationRule(ruleId, ruleDefinition) {
    this.rules[ruleId] = ruleDefinition;
  }

  // Remove validation rule
  removeValidationRule(ruleId) {
    delete this.rules[ruleId];
  }
}

export default ValidationService;
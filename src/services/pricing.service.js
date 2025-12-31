// This service contains browser-compatible logic for pricing operations
// Database operations should be handled via IPC in the Electron main process

class PricingService {
  // Calculate price for a hose drawing - browser-compatible
  calculateHosePrice(hoseDrawing, rules) {
    if (!hoseDrawing || !rules || !Array.isArray(rules)) {
      throw new Error('Invalid parameters: hoseDrawing and rules array are required');
    }
    
    // Initialize price components
    let hosePrice = 0;
    let fittingAPrice = 0;
    let fittingBPrice = 0;
    let sleevePrice = 0;
    let assemblyCost = 0;
    let marginPercent = 0;
    
    // Find applicable rules
    const hoseRule = this.findMatchingRule(rules, {
      hoseType: hoseDrawing.hoseType,
      boreSize: hoseDrawing.boreSize
    });
    
    const fittingARule = this.findMatchingFittingRule(rules, {
      fittingType: hoseDrawing.endAFittingType,
      fittingSize: hoseDrawing.endAFittingSize
    });
    
    const fittingBRule = this.findMatchingFittingRule(rules, {
      fittingType: hoseDrawing.endBFittingType,
      fittingSize: hoseDrawing.endBFittingSize
    });
    
    const sleeveRule = this.findMatchingSleeveRule(rules);
    
    const assemblyRule = this.findMatchingAssemblyRule(rules);
    
    const marginRule = this.findMatchingMarginRule(rules);
    
    // Calculate hose price (per meter)
    if (hoseRule && hoseRule.pricePerMeter) {
      hosePrice = hoseRule.pricePerMeter * (hoseDrawing.length / 1000); // Convert mm to meters
    }
    
    // Calculate fitting prices
    if (fittingARule && fittingARule.fittingPrice) {
      fittingAPrice = fittingARule.fittingPrice || 0;
    }
    
    if (fittingBRule && fittingBRule.fittingPrice) {
      fittingBPrice = fittingBRule.fittingPrice || 0;
    }
    
    // Calculate sleeve price
    if (sleeveRule && sleeveRule.sleevePrice && hoseDrawing.sleeve) {
      sleevePrice = sleeveRule.sleevePrice || 0;
    }
    
    // Calculate assembly cost
    if (assemblyRule && assemblyRule.assemblyCost) {
      assemblyCost = assemblyRule.assemblyCost || 0;
    }
    
    // Get margin percentage
    if (marginRule && marginRule.marginPercent) {
      marginPercent = marginRule.marginPercent || 0;
    }
    
    // Calculate subtotal
    const subtotal = hosePrice + fittingAPrice + fittingBPrice + sleevePrice + assemblyCost;
    
    // Calculate margin
    const marginAmount = subtotal * (marginPercent / 100);
    
    // Calculate final price
    const finalPrice = subtotal + marginAmount;
    
    // Return price breakdown
    return {
      hosePrice: parseFloat(hosePrice.toFixed(2)),
      fittingAPrice: parseFloat(fittingAPrice.toFixed(2)),
      fittingBPrice: parseFloat(fittingBPrice.toFixed(2)),
      sleevePrice: parseFloat(sleevePrice.toFixed(2)),
      assemblyCost: parseFloat(assemblyCost.toFixed(2)),
      subtotal: parseFloat(subtotal.toFixed(2)),
      marginPercent: parseFloat(marginPercent.toFixed(2)),
      marginAmount: parseFloat(marginAmount.toFixed(2)),
      finalPrice: parseFloat(finalPrice.toFixed(2)),
      breakdown: {
        hose: hoseRule,
        fittingA: fittingARule,
        fittingB: fittingBRule,
        sleeve: sleeveRule,
        assembly: assemblyRule,
        margin: marginRule
      }
    };
  }

  // Find matching rule for hose - browser-compatible
  findMatchingRule(rules, criteria) {
    if (!rules || !Array.isArray(rules)) return null;
    
    // First try to find exact match
    let rule = rules.find(r => 
      r.hoseType === criteria.hoseType && 
      r.boreSize === criteria.boreSize &&
      r.hoseType !== null &&
      r.boreSize !== null
    );
    
    // If no exact match, try match by hose type only
    if (!rule) {
      rule = rules.find(r => 
        r.hoseType === criteria.hoseType && 
        r.boreSize === null &&
        r.hoseType !== null
      );
    }
    
    // If no match, try generic rule
    if (!rule) {
      rule = rules.find(r => 
        r.hoseType === null && 
        r.boreSize === null
      );
    }
    
    return rule;
  }

  // Find matching rule for fitting - browser-compatible
  findMatchingFittingRule(rules, criteria) {
    if (!rules || !Array.isArray(rules)) return null;
    
    // First try to find exact match
    let rule = rules.find(r => 
      r.fittingType === criteria.fittingType && 
      r.fittingSize === criteria.fittingSize &&
      r.fittingType !== null &&
      r.fittingSize !== null
    );
    
    // If no exact match, try match by fitting type only
    if (!rule) {
      rule = rules.find(r => 
        r.fittingType === criteria.fittingType && 
        r.fittingSize === null &&
        r.fittingType !== null
      );
    }
    
    // If no match, try generic rule
    if (!rule) {
      rule = rules.find(r => 
        r.fittingType === null && 
        r.fittingSize === null
      );
    }
    
    return rule;
  }

  // Find matching sleeve rule - browser-compatible
  findMatchingSleeveRule(rules) {
    if (!rules || !Array.isArray(rules)) return null;
    return rules.find(r => r.sleevePrice !== null && r.sleevePrice !== undefined);
  }

  // Find matching assembly rule - browser-compatible
  findMatchingAssemblyRule(rules) {
    if (!rules || !Array.isArray(rules)) return null;
    return rules.find(r => r.assemblyCost !== null && r.assemblyCost !== undefined);
  }

  // Find matching margin rule - browser-compatible
  findMatchingMarginRule(rules) {
    if (!rules || !Array.isArray(rules)) return null;
    return rules.find(r => r.marginPercent !== null && r.marginPercent !== undefined);
  }

  // Validate pricing rule data - browser-compatible
  validatePricingRule(ruleData) {
    const errors = [];
    
    if (!ruleData.name) {
      errors.push('Rule name is required');
    }
    
    // Validate numeric fields
    if (ruleData.pricePerMeter !== undefined && ruleData.pricePerMeter !== null && isNaN(parseFloat(ruleData.pricePerMeter))) {
      errors.push('Price per meter must be a valid number');
    }
    
    if (ruleData.fittingPrice !== undefined && ruleData.fittingPrice !== null && isNaN(parseFloat(ruleData.fittingPrice))) {
      errors.push('Fitting price must be a valid number');
    }
    
    if (ruleData.sleevePrice !== undefined && ruleData.sleevePrice !== null && isNaN(parseFloat(ruleData.sleevePrice))) {
      errors.push('Sleeve price must be a valid number');
    }
    
    if (ruleData.assemblyCost !== undefined && ruleData.assemblyCost !== null && isNaN(parseFloat(ruleData.assemblyCost))) {
      errors.push('Assembly cost must be a valid number');
    }
    
    if (ruleData.marginPercent !== undefined && ruleData.marginPercent !== null && isNaN(parseFloat(ruleData.marginPercent))) {
      errors.push('Margin percent must be a valid number');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }
}

export default PricingService;
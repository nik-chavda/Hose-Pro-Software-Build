// This service contains browser-compatible logic for search operations
// Database operations should be handled via IPC in the Electron main process

class SearchService {
  // Build search criteria object - browser-compatible
  buildSearchCriteria(formData) {
    const criteria = {};
    
    // Build criteria based on form data
    if (formData.hoseId) {
      criteria.hoseId = formData.hoseId;
    }
    
    if (formData.boreSize !== undefined && formData.boreSize !== '') {
      criteria.boreSize = parseInt(formData.boreSize);
    }
    
    if (formData.hoseType) {
      criteria.hoseType = formData.hoseType;
    }
    
    if (formData.fittingType) {
      criteria.fittingType = formData.fittingType;
    }
    
    if (formData.minLength !== undefined && formData.minLength !== '') {
      criteria.minLength = parseFloat(formData.minLength);
    }
    
    if (formData.maxLength !== undefined && formData.maxLength !== '') {
      criteria.maxLength = parseFloat(formData.maxLength);
    }
    
    if (formData.tags) {
      criteria.tags = formData.tags;
    }
    
    return criteria;
  }

  // Build where clause for search - browser-compatible
  buildWhereClause(criteria) {
    const where = {};
    
    // Search by Hose ID (hoseCode)
    if (criteria.hoseId) {
      where.hoseCode = {
        contains: criteria.hoseId,
        mode: 'insensitive'
      };
    }
    
    // Search by Bore size
    if (criteria.boreSize !== undefined && criteria.boreSize !== '') {
      where.boreSize = parseInt(criteria.boreSize);
    }
    
    // Search by Hose type
    if (criteria.hoseType) {
      where.hoseType = {
        contains: criteria.hoseType,
        mode: 'insensitive'
      };
    }
    
    // Search by Fitting type (either end)
    if (criteria.fittingType) {
      where.OR = [
        {
          endAFittingType: {
            contains: criteria.fittingType,
            mode: 'insensitive'
          }
        },
        {
          endBFittingType: {
            contains: criteria.fittingType,
            mode: 'insensitive'
          }
        }
      ];
    }
    
    // Search by Length range
    if (criteria.minLength !== undefined || criteria.maxLength !== undefined) {
      where.length = {};
      
      if (criteria.minLength !== undefined) {
        where.length.gte = parseFloat(criteria.minLength);
      }
      
      if (criteria.maxLength !== undefined) {
        where.length.lte = parseFloat(criteria.maxLength);
      }
    }
    
    // Search by Tags/Notes (using sleeve field as notes for now)
    if (criteria.tags) {
      where.sleeve = {
        contains: criteria.tags,
        mode: 'insensitive'
      };
    }
    
    return where;
  }

  // Get filter options from data - browser-compatible
  getFilterOptionsFromData(hoses) {
    if (!hoses || hoses.length === 0) {
      return {
        boreSizes: [],
        hoseTypes: [],
        fittingTypes: []
      };
    }
    
    // Get unique bore sizes
    const boreSizes = [...new Set(hoses.map(h => h.boreSize))].sort((a, b) => a - b);
    
    // Get unique hose types
    const hoseTypes = [...new Set(hoses.map(h => h.hoseType))].filter(Boolean);
    
    // Get unique fitting types (from both ends)
    const endAFittings = hoses.map(h => h.endAFittingType).filter(Boolean);
    const endBFittings = hoses.map(h => h.endBFittingType).filter(Boolean);
    const fittingTypes = [...new Set([...endAFittings, ...endBFittings])];
    
    return {
      boreSizes,
      hoseTypes,
      fittingTypes
    };
  }

  // Clone hose data with modifications - browser-compatible
  cloneHoseData(originalHose, modifications) {
    if (!originalHose) {
      throw new Error('Original hose data is required');
    }
    
    // Apply modifications
    const clonedHoseData = {
      ...originalHose,
      ...modifications,
      id: undefined, // Remove ID to create a new record
      hoseCode: undefined, // Will be regenerated
      createdAt: undefined,
      updatedAt: undefined
    };
    
    // Generate new hose code
    const hoseCode = this.generateModifiedHoseCode(clonedHoseData, originalHose.hoseCode);
    clonedHoseData.hoseCode = hoseCode;
    
    return clonedHoseData;
  }

  // Generate a modified hose code - browser-compatible
  generateModifiedHoseCode(modifiedData, originalCode) {
    // Extract the base code and add a clone identifier
    const baseCode = originalCode.split('-CLONE')[0];
    const timestamp = Date.now().toString().slice(-4);
    return `${baseCode}-CLONE${timestamp}`;
  }
}

export default SearchService;
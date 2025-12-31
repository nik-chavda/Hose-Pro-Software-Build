// This service contains browser-compatible logic for inventory operations
// Database operations should be handled via IPC in the Electron main process

class InventoryService {
  // Process inventory data for display - browser-compatible
  processInventoryData(inventoryItems) {
    if (!inventoryItems || !Array.isArray(inventoryItems)) {
      return [];
    }
    
    return inventoryItems.map(item => ({
      ...item,
      // Add any client-side processing here if needed
    }));
  }

  // Calculate inventory summary from data - browser-compatible
  calculateInventorySummary(inventoryItems) {
    if (!inventoryItems || !Array.isArray(inventoryItems)) {
      return [];
    }
    
    // Group items by status and sum quantities
    const summaryMap = {};
    
    inventoryItems.forEach(item => {
      const status = item.status || 'Unknown';
      const quantity = item.quantity || 0;
      
      if (!summaryMap[status]) {
        summaryMap[status] = 0;
      }
      
      summaryMap[status] += quantity;
    });
    
    // Convert to array format
    return Object.keys(summaryMap).map(status => ({
      status: status,
      count: summaryMap[status]
    }));
  }

  // Validate inventory data - browser-compatible
  validateInventoryData(inventoryData) {
    const errors = [];
    
    if (!inventoryData.hoseBaseDataId) {
      errors.push('Hose Base Data ID is required');
    }
    
    if (!inventoryData.quantity || inventoryData.quantity <= 0) {
      errors.push('Quantity must be a positive number');
    }
    
    if (inventoryData.locationId !== undefined && inventoryData.locationId !== null && !inventoryData.locationId) {
      errors.push('Location ID must be valid or null');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  // Format inventory item for display - browser-compatible
  formatInventoryItem(item) {
    if (!item) return null;
    
    return {
      ...item,
      // Format dates for display
      installationDateFormatted: item.installationDate ? new Date(item.installationDate).toLocaleDateString() : null,
      expectedLifeFormatted: item.expectedLife ? new Date(item.expectedLife).toLocaleDateString() : null,
      // Format other fields as needed
    };
  }
}

export default InventoryService;
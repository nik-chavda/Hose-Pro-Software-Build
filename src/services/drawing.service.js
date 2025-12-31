// Note: This service should only contain browser-compatible logic
// Database operations should be handled via IPC in the Electron main process

class DrawingService {
  // Calculate base properties for a hose (browser-compatible)
  calculateBaseProperties(drawingData) {
    const properties = {
      totalLength: drawingData.length,
      boreSize: drawingData.boreSize,
      hoseType: drawingData.hoseType,
      pressureRating: drawingData.pressureRating,
      volume: this.calculateVolume(drawingData),
      weight: this.estimateWeight(drawingData)
    };
    
    return properties;
  }

  // Calculate hose volume (simplified formula) - browser-compatible
  calculateVolume(drawingData) {
    // Volume = π * r² * length
    const boreRadius = this.getBoreRadiusMM(drawingData.boreSize) / 10; // Convert to cm
    const lengthCM = drawingData.length * 10; // Convert to cm
    const volumeCM3 = Math.PI * Math.pow(boreRadius, 2) * lengthCM;
    return Math.round(volumeCM3 * 100) / 100; // Round to 2 decimal places
  }

  // Estimate hose weight (simplified formula) - browser-compatible
  estimateWeight(drawingData) {
    // Weight estimation based on bore size and length
    const boreFactor = Math.abs(drawingData.boreSize) * 0.5;
    const lengthFactor = drawingData.length / 100;
    const weightKG = boreFactor * lengthFactor * 0.75;
    return Math.round(weightKG * 100) / 100; // Round to 2 decimal places
  }

  // Convert bore size to radius in mm - browser-compatible
  getBoreRadiusMM(boreSize) {
    // Simplified conversion: -4 = 4mm, -6 = 6mm, etc.
    return Math.abs(boreSize);
  }

  // Generate a unique hose code - browser-compatible
  generateHoseCode(drawingData) {
    // Format: HT-[TYPE][BORE]-[LENGTH]-[TIMESTAMP]
    const typeCode = drawingData.hoseType.substring(0, 2).toUpperCase();
    const boreCode = Math.abs(drawingData.boreSize).toString().padStart(2, '0');
    const lengthCode = Math.round(drawingData.length).toString().padStart(3, '0');
    const timestamp = Date.now().toString().slice(-4); // Last 4 digits of timestamp
    
    return `HT-${typeCode}${boreCode}-${lengthCode}-${timestamp}`;
  }
}

export default DrawingService;
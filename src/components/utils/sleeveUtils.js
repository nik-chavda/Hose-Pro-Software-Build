/**
 * Utility functions for sleeve management
 */

/**
 * Add a new sleeve to the sleeves array
 */
export const addSleeve = (formData, setFormData) => {
  const newSleeve = {
    id: Date.now(),
    sleeveTypeId: '',
    coverageType: 'FULL',
    startReference: 'END_A',
    offsetMm: 0,
    lengthMm: parseFloat(formData.lengthMm) || 0
  };
  
  setFormData(prev => ({
    ...prev,
    sleeves: [...prev.sleeves, newSleeve]
  }));
};

/**
 * Remove a sleeve from the sleeves array
 */
export const removeSleeve = (sleeveId, setFormData) => {
  setFormData(prev => ({
    ...prev,
    sleeves: prev.sleeves.filter(s => s.id !== sleeveId)
  }));
};

/**
 * Update a specific field of a sleeve
 */
export const updateSleeve = (sleeveId, field, value, setFormData) => {
  setFormData(prev => ({
    ...prev,
    sleeves: prev.sleeves.map(s =>
      s.id === sleeveId ? { ...s, [field]: value } : s
    )
  }));
};

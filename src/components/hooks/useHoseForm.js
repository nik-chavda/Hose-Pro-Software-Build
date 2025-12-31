import { useState, useEffect } from 'react';

const initialFormData = {
  hoseDashSize: '',
  hoseTypeId: '',
  endADashSize: '',
  endAUseSameSize: true,
  endAFittingStd: '',
  endAFittingShape: '',
  endAFittingSex: 'FEMALE',
  endBDashSize: '',
  endBUseSameSize: true,
  endBFittingStd: '',
  endBFittingShape: '',
  endBFittingSex: 'FEMALE',
  phaseAngle: '',
  lengthMm: '',
  hasAbrasion: false,
  sleeves: [],
  tagOptionId: '',
  notes: '',
  projectId: null  // Project assignment
};

/**
 * Custom hook to manage hose drawing form state and logic
 */
export const useHoseForm = () => {
  const [formData, setFormData] = useState(initialFormData);
  const [validation, setValidation] = useState({ errors: [], warnings: [] });

  // Auto-sync End A dash size
  useEffect(() => {
    if (formData.endAUseSameSize) {
      setFormData(prev => ({ ...prev, endADashSize: prev.hoseDashSize }));
    }
  }, [formData.hoseDashSize, formData.endAUseSameSize]);

  // Auto-sync End B dash size
  useEffect(() => {
    if (formData.endBUseSameSize) {
      setFormData(prev => ({ ...prev, endBDashSize: prev.hoseDashSize }));
    }
  }, [formData.hoseDashSize, formData.endBUseSameSize]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (field) => {
    setFormData(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const resetForm = () => {
    // Create a fresh copy of initial form data to avoid reference issues
    setFormData({
      hoseDashSize: '',
      hoseTypeId: '',
      endADashSize: '',
      endAUseSameSize: true,
      endAFittingStd: '',
      endAFittingShape: '',
      endAFittingSex: 'FEMALE',
      endBDashSize: '',
      endBUseSameSize: true,
      endBFittingStd: '',
      endBFittingShape: '',
      endBFittingSex: 'FEMALE',
      phaseAngle: '',
      lengthMm: '',
      hasAbrasion: false,
      sleeves: [],
      tagOptionId: '',
      notes: ''
    });
    setValidation({ errors: [], warnings: [] });
  };

  return {
    formData,
    setFormData,
    validation,
    setValidation,
    handleInputChange,
    handleCheckboxChange,
    resetForm
  };
};

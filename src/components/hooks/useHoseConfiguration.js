import { useState, useEffect } from 'react';

/**
 * Custom hook to manage hose configuration data from localStorage
 */
export const useHoseConfiguration = () => {
  const [dashSizes, setDashSizes] = useState([]);
  const [hoseTypes, setHoseTypes] = useState([]);
  const [fittingStandards, setFittingStandards] = useState([]);
  const [fittingShapes, setFittingShapes] = useState([]);
  const [sleeveTypes, setSleeveTypes] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);
  const [abrasionOptions, setAbrasionOptions] = useState([]);
  const [fieldMappings, setFieldMappings] = useState({});

  const loadConfigurationData = async () => {
    try {
      const storedDashSizes = localStorage.getItem('dashSizes');
      const storedHoseTypes = localStorage.getItem('hoseTypes');
      const storedFittingStandards = localStorage.getItem('fittingStandards');
      const storedFittingShapes = localStorage.getItem('fittingShapes');
      const storedSleeveTypes = localStorage.getItem('sleeveTypes');
      const storedTagOptions = localStorage.getItem('tagOptions');
      const storedAbrasionOptions = localStorage.getItem('abrasionOptions');
      const storedFieldMappings = localStorage.getItem('fieldMappings');

      if (storedDashSizes) setDashSizes(JSON.parse(storedDashSizes));
      if (storedHoseTypes) setHoseTypes(JSON.parse(storedHoseTypes));
      if (storedFittingStandards) setFittingStandards(JSON.parse(storedFittingStandards));
      if (storedFittingShapes) setFittingShapes(JSON.parse(storedFittingShapes));
      if (storedSleeveTypes) setSleeveTypes(JSON.parse(storedSleeveTypes));
      if (storedTagOptions) setTagOptions(JSON.parse(storedTagOptions));
      if (storedAbrasionOptions) setAbrasionOptions(JSON.parse(storedAbrasionOptions));
      
      if (storedFieldMappings) {
        setFieldMappings(JSON.parse(storedFieldMappings));
      } else {
        setFieldMappings({ TYPE: 'code', ENDA: 'code', ENDB: 'code', ABRASION: 'code' });
      }
    } catch (error) {
      console.error('Failed to load configuration data:', error);
    }
  };

  useEffect(() => {
    loadConfigurationData();

    const handleConfigUpdate = () => {
      loadConfigurationData();
    };

    window.addEventListener('configUpdated', handleConfigUpdate);
    return () => {
      window.removeEventListener('configUpdated', handleConfigUpdate);
    };
  }, []);

  return {
    dashSizes,
    hoseTypes,
    fittingStandards,
    fittingShapes,
    sleeveTypes,
    tagOptions,
    abrasionOptions,
    fieldMappings,
    reloadConfig: loadConfigurationData
  };
};

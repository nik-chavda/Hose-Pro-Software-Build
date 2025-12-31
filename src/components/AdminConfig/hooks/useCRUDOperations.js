import { useState, useEffect } from 'react';

/**
 * Custom hook for generic CRUD operations with localStorage
 * @param {string} storageKey - LocalStorage key for data persistence
 * @param {Array} defaultData - Default data if localStorage is empty
 * @returns {Object} - { items, loading, addItem, updateItem, deleteItem, refreshData }
 */
const useCRUDOperations = (storageKey, defaultData = []) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, [storageKey]);

  const loadData = () => {
    try {
      setLoading(true);
      const stored = localStorage.getItem(storageKey);
      
      if (stored) {
        setItems(JSON.parse(stored));
      } else {
        // Initialize with default data
        setItems(defaultData);
        if (defaultData.length > 0) {
          localStorage.setItem(storageKey, JSON.stringify(defaultData));
          window.dispatchEvent(new Event('configUpdated'));
        }
      }
    } catch (error) {
      console.error(`Error loading ${storageKey}:`, error);
      setItems(defaultData);
    } finally {
      setLoading(false);
    }
  };

  const saveData = (data) => {
    try {
      setItems(data);
      localStorage.setItem(storageKey, JSON.stringify(data));
      window.dispatchEvent(new Event('configUpdated'));
    } catch (error) {
      console.error(`Error saving ${storageKey}:`, error);
      throw error;
    }
  };

  const addItem = (newItem) => {
    try {
      const itemWithId = {
        ...newItem,
        id: Date.now(), // Simple ID generation
        displayOrder: items.length + 1,
        isActive: true
      };
      const updated = [...items, itemWithId];
      saveData(updated);
      return itemWithId;
    } catch (error) {
      console.error('Error adding item:', error);
      throw error;
    }
  };

  const updateItem = (id, updatedFields) => {
    try {
      const updated = items.map(item =>
        item.id === id ? { ...item, ...updatedFields } : item
      );
      saveData(updated);
      return updated.find(item => item.id === id);
    } catch (error) {
      console.error('Error updating item:', error);
      throw error;
    }
  };

  const deleteItem = (id) => {
    try {
      const updated = items.filter(item => item.id !== id);
      saveData(updated);
      return true;
    } catch (error) {
      console.error('Error deleting item:', error);
      throw error;
    }
  };

  const refreshData = () => {
    loadData();
  };

  return {
    items,
    loading,
    addItem,
    updateItem,
    deleteItem,
    refreshData
  };
};

export default useCRUDOperations;

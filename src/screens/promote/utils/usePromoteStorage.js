// src/features/promote/hooks/usePromoteStorage.js
import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, FORM_FIELDS } from '../utils/promoteConstants';

export const usePromoteStorage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Load all form data from AsyncStorage
   * Returns default FORM_FIELDS if no data exists
   */
  const loadFormData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const savedData = await AsyncStorage.getItem(STORAGE_KEYS.PROMOTE_FORM);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        console.log('📦 [usePromoteStorage] Loaded form data:', {
          keys: Object.keys(parsed),
          selectedPromoteId: parsed.selectedPromoteId,
          mediaCount: parsed.selectedMediaFiles?.length || 0,
          promoteType: parsed.promoteType,
        });
        
        // Merge with defaults to ensure all fields exist
        return { ...FORM_FIELDS, ...parsed };
      }
      
      console.log('📦 [usePromoteStorage] No saved data, returning defaults');
      return { ...FORM_FIELDS };
    } catch (err) {
      console.error('❌ [usePromoteStorage] Error loading form data:', err);
      setError(err.message);
      return { ...FORM_FIELDS };
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Save form data (merges with existing data)
   * @param {Object} newData - New data to save
   * @returns {Object} Merged data
   */
  const saveFormData = useCallback(async (newData) => {
    if (!newData || Object.keys(newData).length === 0) {
      console.warn('⚠️ [usePromoteStorage] No data to save');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      // Load existing data first
      const existingData = await loadFormData();
      
      // Merge with new data
      const mergedData = {
        ...existingData,
        ...newData,
        savedAt: new Date().toISOString(),
      };
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(
        STORAGE_KEYS.PROMOTE_FORM,
        JSON.stringify(mergedData)
      );
      
      console.log('💾 [usePromoteStorage] Saved form data:', {
        updatedFields: Object.keys(newData),
        totalFields: Object.keys(mergedData).length,
      });
      
      return mergedData;
    } catch (err) {
      console.error('❌ [usePromoteStorage] Error saving form data:', err);
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [loadFormData]);

  /**
   * Update specific field without loading all data first
   * Use this for quick updates when you don't need the full dataset
   */
  const updateField = useCallback(async (fieldName, value) => {
    try {
      const data = await loadFormData();
      data[fieldName] = value;
      data.savedAt = new Date().toISOString();
      
      await AsyncStorage.setItem(
        STORAGE_KEYS.PROMOTE_FORM,
        JSON.stringify(data)
      );
      
      console.log(`💾 [usePromoteStorage] Updated field: ${fieldName}`);
      return data;
    } catch (err) {
      console.error(`❌ [usePromoteStorage] Error updating ${fieldName}:`, err);
      setError(err.message);
      throw err;
    }
  }, [loadFormData]);

  /**
   * Clear all promote data from AsyncStorage
   */
  const clearFormData = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.PROMOTE_FORM);
      await AsyncStorage.removeItem(STORAGE_KEYS.SELECTED_PROMOTE_ID);
      console.log('🧹 [usePromoteStorage] Cleared all promote data');
    } catch (err) {
      console.error('❌ [usePromoteStorage] Error clearing data:', err);
      setError(err.message);
      throw err;
    }
  }, []);

  /**
   * Get specific field value
   * @param {string} fieldName - Name of the field to retrieve
   * @returns {any} Field value
   */
  const getField = useCallback(async (fieldName) => {
    try {
      const data = await loadFormData();
      return data[fieldName];
    } catch (err) {
      console.error(`❌ [usePromoteStorage] Error getting ${fieldName}:`, err);
      return null;
    }
  }, [loadFormData]);

  /**
   * Check if form data exists
   * @returns {boolean}
   */
  const hasFormData = useCallback(async () => {
    try {
      const savedData = await AsyncStorage.getItem(STORAGE_KEYS.PROMOTE_FORM);
      return savedData !== null;
    } catch (err) {
      console.error('❌ [usePromoteStorage] Error checking form data:', err);
      return false;
    }
  }, []);

  /**
   * Debug: Log all stored data
   */
  const debugLogData = useCallback(async () => {
    try {
      const data = await loadFormData();
      console.log('🔍 [DEBUG] Current form data:', JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('❌ [DEBUG] Error logging data:', err);
    }
  }, [loadFormData]);

  return {
    // Main methods
    loadFormData,
    saveFormData,
    clearFormData,
    
    // Helper methods
    getField,
    updateField,
    hasFormData,
    debugLogData,
    
    // State
    isLoading,
    error,
  };
};

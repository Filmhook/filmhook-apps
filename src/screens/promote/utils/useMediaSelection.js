// src/features/promote/hooks/useMediaSelection.js
import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { MAX_MEDIA_FILES, MEDIA_TYPES } from '../utils/promoteConstants';

export const useMediaSelection = (initialMedia = [], initialIds = []) => {
  const [selectedMedia, setSelectedMedia] = useState(initialMedia);
  const [selectedIds, setSelectedIds] = useState(initialIds);

  /**
   * Pick new media from library
   * @param {Object} options - Image picker options
   * @returns {Promise<Array>} Array of selected media files
   */
  const pickMedia = useCallback(async (options = {}) => {
    const defaultOptions = {
      mediaType: 'mixed',
      selectionLimit: MAX_MEDIA_FILES - selectedMedia.length,
      quality: 0.8,
      videoQuality: 'medium',
      ...options,
    };

    // Check if limit reached
    if (selectedMedia.length >= MAX_MEDIA_FILES) {
      Alert.alert(
        'Limit Reached',
        `You can only select up to ${MAX_MEDIA_FILES} media files.`
      );
      return [];
    }

    return new Promise((resolve, reject) => {
      launchImageLibrary(defaultOptions, (response) => {
        if (response.didCancel) {
          console.log('📸 [useMediaSelection] User cancelled media picker');
          resolve([]);
          return;
        }
        
        if (response.errorCode) {
          console.error('❌ [useMediaSelection] Media picker error:', response.errorMessage);
          reject(new Error(response.errorMessage));
          return;
        }
        
        const newFiles = (response.assets || []).map((asset, index) => {
          const isVideo = asset.type?.includes('video');
          return {
            id: `temp_${Date.now()}_${index}`,
            uri: asset.uri,
            type: asset.type,
            name: asset.fileName || `${isVideo ? 'video' : 'image'}_${Date.now()}_${index}.${isVideo ? 'mp4' : 'jpg'}`,
            isNew: true,
            isVideo: isVideo,
            fileSize: asset.fileSize,
          };
        });
        
        console.log('📸 [useMediaSelection] Picked media:', {
          count: newFiles.length,
          types: newFiles.map(f => f.isVideo ? 'video' : 'image'),
        });
        
        resolve(newFiles);
      });
    });
  }, [selectedMedia.length]);

  /**
   * Toggle media selection (for grid selection)
   * @param {string|number} mediaId - ID of media to toggle
   */
  const toggleMediaSelection = useCallback((mediaId) => {
    setSelectedIds(prev => {
      const isSelected = prev.includes(mediaId);
      const newIds = isSelected 
        ? prev.filter(id => id !== mediaId)
        : [...prev, mediaId];
      
      console.log(`🔘 [useMediaSelection] Toggled ${mediaId}: ${!isSelected ? 'selected' : 'unselected'}`);
      return newIds;
    });
  }, []);

  /**
   * Add media to selection
   * @param {Array} newMedia - Array of media objects to add
   */
  const addMedia = useCallback((newMedia) => {
    if (!Array.isArray(newMedia) || newMedia.length === 0) {
      console.warn('⚠️ [useMediaSelection] No media to add');
      return;
    }

    const totalAfterAdd = selectedMedia.length + newMedia.length;
    if (totalAfterAdd > MAX_MEDIA_FILES) {
      Alert.alert(
        'Limit Exceeded',
        `You can only have ${MAX_MEDIA_FILES} media files. Currently you have ${selectedMedia.length}.`
      );
      return;
    }

    setSelectedMedia(prev => [...prev, ...newMedia]);
    const newIds = newMedia.map(m => m.id);
    setSelectedIds(prev => [...prev, ...newIds]);
    
    console.log('➕ [useMediaSelection] Added media:', {
      count: newMedia.length,
      totalMedia: totalAfterAdd,
    });
  }, [selectedMedia.length]);

  /**
   * Remove media by id
   * @param {string|number} mediaId - ID of media to remove
   */
  const removeMedia = useCallback((mediaId) => {
    setSelectedMedia(prev => prev.filter(m => m.id !== mediaId));
    setSelectedIds(prev => prev.filter(id => id !== mediaId));
    
    console.log(`🗑️ [useMediaSelection] Removed media: ${mediaId}`);
  }, []);

  /**
   * Replace media at index
   * @param {number} index - Index to replace
   * @param {Object} newMedia - New media object
   */
  const replaceMediaAtIndex = useCallback((index, newMedia) => {
    setSelectedMedia(prev => {
      const updated = [...prev];
      updated[index] = newMedia;
      return updated;
    });
    
    setSelectedIds(prev => {
      const updated = [...prev];
      updated[index] = newMedia.id;
      return updated;
    });
    
    console.log(`🔄 [useMediaSelection] Replaced media at index ${index}`);
  }, []);

  /**
   * Reset all selections
   */
  const resetSelection = useCallback(() => {
    setSelectedMedia([]);
    setSelectedIds([]);
    console.log('🔄 [useMediaSelection] Reset all selections');
  }, []);

  /**
   * Set media directly (useful for loading from storage)
   * @param {Array} media - Array of media objects
   */
  const setMedia = useCallback((media) => {
    setSelectedMedia(media);
    setSelectedIds(media.map(m => m.id));
    console.log('📥 [useMediaSelection] Set media directly:', media.length);
  }, []);

  /**
   * Categorize media into new vs existing files
   * @returns {Object} { newFiles, existingFiles, existingIds }
   */
  const categorizeMedia = useCallback(() => {
    const newFiles = selectedMedia.filter(m => m.isNew === true);
    const existingFiles = selectedMedia.filter(m => !m.isNew);
    const existingIds = existingFiles
      .map(m => m.id)
      .filter(id => !String(id).startsWith('temp_'));
    
    console.log('📊 [useMediaSelection] Categorized media:', {
      new: newFiles.length,
      existing: existingFiles.length,
      existingIds: existingIds.length,
    });
    
    return { 
      newFiles, 
      existingFiles, 
      existingIds 
    };
  }, [selectedMedia]);

  /**
   * Get selected media objects (only those with IDs in selectedIds)
   * @returns {Array} Filtered media array
   */
  const getSelectedMedia = useCallback(() => {
    return selectedMedia.filter(m => selectedIds.includes(m.id));
  }, [selectedMedia, selectedIds]);

  /**
   * Check if a media ID is selected
   * @param {string|number} mediaId
   * @returns {boolean}
   */
  const isMediaSelected = useCallback((mediaId) => {
    return selectedIds.includes(mediaId);
  }, [selectedIds]);

  return {
    // State
    selectedMedia,
    selectedIds,
    
    // Actions
    pickMedia,
    toggleMediaSelection,
    addMedia,
    removeMedia,
    replaceMediaAtIndex,
    resetSelection,
    setMedia,
    
    // Computed
    categorizeMedia,
    getSelectedMedia,
    isMediaSelected,
    
    // Direct setters (use sparingly)
    setSelectedMedia,
    setSelectedIds,
  };
};

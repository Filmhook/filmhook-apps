// src/screens/promote/utils/promoteApiBuilder.js
import { PROMOTE_TYPES } from './promoteConstants';

/**
 * Determine promotion type from form data
 * @param {Object} formData - Complete form data object
 * @returns {string} PROMOTE_TYPES constant
 */
// In src/screens/promote/utils/promoteApiBuilder.js

/**
 * Determine promotion type from form data
 * @param {Object} formData - Complete form data object
 * @returns {string} PROMOTE_TYPES constant
 */
export const determinePromoteType = (formData) => {
  // If no selectedPromoteId, it's a new promotion
  if (!formData.selectedPromoteId) {
    console.log('🎯 [determinePromoteType] NEW promotion (no selectedPromoteId)');
    return PROMOTE_TYPES.NEW;
  }

  // ✅ SIMPLE: Only check for NEW files
  const hasNewFiles = formData.newFiles?.length > 0;

  if (hasNewFiles) {
    console.log('🎯 [determinePromoteType] RE-PROMOTE with NEW files:', formData.newFiles.length);
    return PROMOTE_TYPES.REPROMOTE_WITH_CHANGES;
  }

  console.log('🎯 [determinePromoteType] RE-PROMOTE without changes');
  return PROMOTE_TYPES.REPROMOTE_NO_CHANGES;
};

/**
 * Main function: Build FormData for API based on promotion type
 * @param {Object} formData - Complete form data object
 * @param {string} promoteType - Type from PROMOTE_TYPES
 * @returns {FormData} Prepared FormData for API
 */
export const buildPromoteFormData = (formData, promoteType) => {
  const fd = new FormData();

  console.log('🔨 [buildPromoteFormData] Building FormData for type:', promoteType);

  // Add common fields (used in all scenarios)
  appendCommonFields(fd, formData);

  // Add type-specific fields
  switch (promoteType) {
    case PROMOTE_TYPES.NEW:
      buildNewPromotionData(fd, formData);
      break;

    case PROMOTE_TYPES.REPROMOTE_NO_CHANGES:
      buildRepromoteNoChanges(fd, formData);
      break;

    case PROMOTE_TYPES.REPROMOTE_WITH_CHANGES:
      buildRepromoteWithChanges(fd, formData);
      break;

    default:
      console.warn('⚠️ [buildPromoteFormData] Unknown promote type:', promoteType);
  }

  return fd;
};

/**
 * Append common fields used in all scenarios
 */
const appendCommonFields = (fd, formData) => {
  console.log(formData, "====================from data=============")
  const commonFields = {
    headline: formData.advHeadline || '',
    promoteDescription: formData.description || '',
    businessLocation: formData.country || '',
    businessType: formData.selectedObjective || '',
    advObject: formData.categoryId || '',
    advObjectValue: formData.whatsappNumber || '',
    businessName: formData.businessName || '',
    visitTypeId: String(formData.visitTypeId || ''),
    budget: String(formData.budgetRange?.[1] || formData.budget || 49),
    days: String(formData.days || 3),
    targetCountries: Array.isArray(formData.selectedCountries)
      ? formData.selectedCountries.map(c => c.label || c).join(', ')
      : (formData.targetCountries || ''),
    privateOrPublic: 'false',
    adType: formData.adType || '', // ✅ This should match your cURL 'adType'
  };

  // Append all common fields
  Object.entries(commonFields).forEach(([key, value]) => {
    fd.append(key, value);
    console.log(`   📝 ${key}: ${value}`); // ✅ Add logging to debug
  });

  console.log('✅ [appendCommonFields] Added common fields:', Object.keys(commonFields).length);
};

/**
 * Scenario 1: New promotion from scratch
 * - User uploads new media
 * - No postId or promoteId
 */
const buildNewPromotionData = (fd, formData) => {
  console.log('🆕 [buildNewPromotionData] Building NEW promotion data');

  // Add new media files
  const mediaFiles = formData.selectedMediaFiles || [];
  if (mediaFiles.length > 0) {
    mediaFiles.forEach((file, index) => {
      fd.append('files', {
        uri: file.uri || file.image,
        name: file.name || `media_${Date.now()}_${index}.jpg`,
        type: file.type || (file.isVideo ? 'video/mp4' : 'image/jpeg'),
      });
    });
    console.log(`   📎 Added ${mediaFiles.length} media files`);
  } else {
    console.warn('   ⚠️ No media files provided for new promotion');
  }

  // Add business address document (if provided)
  if (formData.businessAddressDoc) {
    fd.append('businessAddressDoc', {
      uri: formData.businessAddressDoc,
      name: 'business_document.pdf',
      type: 'application/pdf',
    });
    console.log('   📄 Added business address document');
  }

  // Add official logo (if provided)
  if (formData.officialLogo) {
    fd.append('companyLogo', {
      uri: formData.officialLogo,
      name: 'official_logo.jpg',
      type: 'image/jpeg',
    });
    console.log('   🖼️ Added official logo');
  }

  // DO NOT append postId or promoteId for new promotions
  console.log('✅ [buildNewPromotionData] New promotion data ready');
};

/**
 * Scenario 2: Re-promote without any changes
 * - User selects existing post
 * - No media changes
 * - Just send promoteId
 */
const buildRepromoteNoChanges = (fd, formData) => {
  console.log('🔄 [buildRepromoteNoChanges] Re-promoting without changes');

  if (!formData.selectedPromoteId) {
    console.error('❌ [buildRepromoteNoChanges] Missing selectedPromoteId!');
    return;
  }

  // Only send the promoteId
  fd.append('promoteId', String(formData.selectedPromoteId));

  console.log('✅ [buildRepromoteNoChanges] Data ready:', {
    promoteId: formData.selectedPromoteId,
  });
};

/**
 * Scenario 3: Re-promote with media changes
 * - User selects existing post
 * - Adds new media OR removes existing media
 * - Send postId + selectedMediaIds + new files
 */
const buildRepromoteWithChanges = (fd, formData) => {
  console.log('🔄📸 [buildRepromoteWithChanges] Re-promoting WITH media changes');

  if (!formData.postId) {
    console.error('❌ [buildRepromoteWithChanges] Missing postId!');
    return;
  }

  // Append postId
  fd.append('postId', String(formData.postId));

  // Append existing media IDs that are still selected
  const existingIds = formData.selectedMediaIds || [];
  if (existingIds.length > 0) {
    const idsString = existingIds
      .filter(id => !String(id).startsWith('temp_')) // Filter out temporary IDs
      .join(',');

    if (idsString) {
      fd.append('selectedMediaIds', idsString);
      console.log(`   🔗 Added existing media IDs: ${idsString}`);
    }
  }

  // Append new media files
  const newFiles = formData.newFiles || [];
  if (newFiles.length > 0) {
    newFiles.forEach((file, index) => {
      fd.append('files', {
        uri: file.uri || file.image,
        name: file.name || `new_media_${Date.now()}_${index}.jpg`,
        type: file.type || (file.isVideo ? 'video/mp4' : 'image/jpeg'),
      });
    });
    console.log(`   📎 Added ${newFiles.length} new files`);
  }

  console.log('✅ [buildRepromoteWithChanges] Data ready:', {
    postId: formData.postId,
    existingMediaCount: existingIds.length,
    newFilesCount: newFiles.length,
  });
};

/**
 * Debug helper: Log FormData contents (for development)
 * @param {FormData} fd - FormData object to inspect
 */

/**
 * Validate form data before building
 * @param {Object} formData - Form data to validate
 * @param {string} promoteType - Promotion type
 * @returns {Object} { isValid: boolean, errors: string[] }
 */
export const validateFormData = (formData, promoteType) => {
  const errors = [];

  // Common validations
  if (!formData.advHeadline || formData.advHeadline.trim().length < 5) {
    errors.push('Headline must be at least 5 characters');
  }

  if (!formData.description || formData.description.trim().length < 10) {
    errors.push('Description must be at least 10 characters');
  }

  if (!formData.adType) {
    errors.push('Advertisement type is required');
  }

  // Type-specific validations
  switch (promoteType) {
    case PROMOTE_TYPES.NEW:
      if (!formData.selectedMediaFiles || formData.selectedMediaFiles.length === 0) {
        errors.push('At least one media file is required for new promotions');
      }
      break;

    case PROMOTE_TYPES.REPROMOTE_NO_CHANGES:
      if (!formData.selectedPromoteId) {
        errors.push('Promote ID is required for re-promotion');
      }
      break;

    case PROMOTE_TYPES.REPROMOTE_WITH_CHANGES:
      if (!formData.postId) {
        errors.push('Post ID is required for re-promotion with changes');
      }
      if (!formData.selectedMediaIds && !formData.newFiles) {
        errors.push('Media selection or new files required for re-promotion with changes');
      }
      break;
  }

  const isValid = errors.length === 0;

  if (!isValid) {
    console.error('❌ [validateFormData] Validation failed:', errors);
  } else {
    console.log('✅ [validateFormData] Validation passed');
  }

  return { isValid, errors };
};

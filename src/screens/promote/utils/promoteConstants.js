// src/features/promote/utils/promoteConstants.js

export const STORAGE_KEYS = {
  PROMOTE_FORM: '@promote_form_data',
  SELECTED_PROMOTE_ID: 'selectedpromoteId',
};

export const PROMOTE_TYPES = {
  NEW: 'NEW_PROMOTION',
  REPROMOTE_NO_CHANGES: 'REPROMOTE_NO_CHANGES',
  REPROMOTE_WITH_CHANGES: 'REPROMOTE_WITH_CHANGES',
};

export const FORM_FIELDS = {
  // Basic info
  adType: null,
  advHeadline: '',
  description: '',
  
  // Post selection
  selectedPromoteId: null,
  postId: null,
  
  // Media
  selectedMediaFiles: [],
  selectedMediaIds: [],
  newFiles: [],
  
  // Business info
  country: null,
  selectedObjective: null,
  selectedObjectiveOne: null,
  categoryId: null,
  whatsappNumber: '',
  businessName: '',
  visitTypeId: null,
  selectedCTA: null,
  
  // Documents
  businessAddressDoc: null,
  officialLogo: null,
  
  // Budget
  budgetRange: [49, 4999],
  days: 3,
  selectedCountries: [],
  
  // Meta
  promoteType: PROMOTE_TYPES.NEW,
  savedAt: null,
};

export const VALIDATION_RULES = {
  advHeadline: { 
    required: true, 
    minLength: 5, 
    maxLength: 100,
    message: 'Headline must be between 5-100 characters'
  },
  description: { 
    required: true, 
    minLength: 10, 
    maxLength: 500,
    message: 'Description must be between 10-500 characters'
  },
  whatsappNumber: { 
    required: true, 
    pattern: /^[0-9]{10,15}$/,
    message: 'WhatsApp number must be 10-15 digits'
  },
  businessName: { 
    required: true, 
    minLength: 2,
    message: 'Business name must be at least 2 characters'
  },
  selectedCountries: {
    required: true,
    minLength: 1,
    message: 'Please select at least one target country'
  },
};

export const MAX_MEDIA_FILES = 10;
export const MAX_MEDIA_SIZE_MB = 50;

export const MEDIA_TYPES = {
  IMAGE: 'image',
  VIDEO: 'video',
};

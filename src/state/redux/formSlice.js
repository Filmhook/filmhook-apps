// store/formSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  propertyInfo: {
    firstName: '',
    middleName: '',
    lastName: '',
    dob: null,
    citizenship: '',
    placeOfBirth: '',
    proofOfIdentity: '',
    countryOfIssued: '',
    propertyName: '',
    propertyAddress: '',
    selectedDoc: null,
    searchText: '', // ✅ Add here
    industryId: null,
  },
  describeService: {
    crewSize: '',
    totalArea: '',
    selectedNumber: null,
    numberOfFloor: '',
    ceiling: '',
    selectedUnit: '',
    selectedFeatures: [],
    modernStyles: [],
    vintageStyles: [],
    industrialStyles: [],
    traditionalStyles: [],
  },
  facilities: {
    powerSupply: '',
    Conditioning: '',
    Internet: '',
    numWashrooms: '',
    bakupGeneratorsAndVoltage: [],
    checkedItems: {
      genderSpecific: false,
      hygieneStatus: false,
    },
    selectedWaterSupply: [],
    selectedChangingRooms: [],
    selectedKitchen: [],
    selectedFurniture: [],
    selectedNetural: [],
    selectedArtificial: [],
    selectedCapacity: [],
  },

  filmingRequirements: {
    droneUsage: '', // string (e.g., "Available")
    firearms: '', // string
    actionScenes: '', // string
    security: '', // string
    structuralModification: [], // array of strings
    temporary: '', // string (picker)
    dressing: '', // string (picker)
    permissions: [], // array of strings
    noiseRestrictions: [], // array of strings
    shootingTiming: [], // array of strings
    insuranceRequired: [], // array of strings
    legalAgreements: [], // array of strings
  },

  accessibilityRequirements: {
    roadAccessAndCondition: [],
    publicTransport: [],
    nearestAirportOrRailway: [],
    accommodationNearby: [],
    foodAndCatering: [],
    emergencyServicesNearby: [],
  },
  pricingRequirements: {
    rentalCost: [],
    securityDeposit: [],
    additionalCharges: [],
    paymentModelsAccepted: [],
    cancellationPolicy: [],
  },
  photoVideoStep: {
    description: '',
    price: '',
    selectedMedia: [],
    discount20Percent: false, // ✅ boolean for the 20% discount checkbox
    businessOwner: false, // ✅ boolean for business owner toggle
    highQualityPhotos: [], // ✅ array of selected photo features
    videoWalkthrough: [], // ✅ array of selected video features
  },

  businessForm: {
    location: '',
    selectedType: '',
    state: '',
    postalCode: '',
    description: '',
    address: '',
    address1: '',
    address2: '',
    address3: '',
    panOrGSTNumber: '',
  },
  verifyBankDetails: {
    beneficiaryName: '',
    mobileNumber: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    branch: '',
  },
  shootingLocationType: {
    selectedTypeId: null,
  },
  shootingLocation: {
    categoryId: null,
  },
  shootingLocationDetails: {
    subcategoryId: null,
    entireProperty: false,
    singleProperty: false,
  },
};

const formSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
    updateStepField: (state, action) => {
      const { step, field, value } = action.payload;
      state[step][field] = value;
    },
    setEntireStepData: (state, action) => {
      const { step, data } = action.payload;
      state[step] = { ...state[step], ...data };
    },
    resetForm: () => initialState,
  },
});

export const { updateStepField, setEntireStepData, resetForm } = formSlice.actions;
export default formSlice.reducer;

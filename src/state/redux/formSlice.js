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
    idCardDocs: {
      front: null,
      back: null,
    },
    searchText: '',
    industryId: null,
    map: '',
    number: '',
    description: '',
    media: [],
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
    Generators: " ",
    selectedWaterSupply: [],
    selectedChangingRooms: [],
    selectedKitchen: [],
    selectedFurniture: [],
    selectedNetural: [],
    selectedArtificial: [],
    selectedCapacity: [],
    GenderSpecific: [],
    HygieneStatus: [],
    VoltageCapacity: [],
  },

  filmingRequirements: {
    droneUsage: '',
    firearms: '',
    actionScenes: '',
    security: '',
    structuralModification: [],
    temporary: '',
    dressing: '',
    localAuthorities: '',
    government: '',
    ownerPermission: '',
    selfOwnedPropertyDocument: null,
    ownerDoc: null,
    mortgageDoc: null,
    insurance: {},
    availableDates: [],
    pauseDates: [],
  },

  pricingRequirements: {
    overtime: false,
    hourRate: '',
    singleProperty: false,
    entireProperty: false,

    spPerDayToggle: false,
    spPerDayPrice: '',
    spPerDayDiscount: false,
    spPerDayDiscountValue: '',
    spPerNightToggle: false,
    spPerNightPrice: '',
    spPerNightDiscount: false,
    spPerNightDiscountValue: '',
    spFullDayToggle: false,
    spFullDayPrice: '',
    spFullDayDiscount: false,
    spFullDayDiscountValue: '',

    perDayToggle: false,
    perDayPrice: '',
    perDayDiscount: false,
    perDayDiscountValue: '',
    perNightToggle: false,
    perNightPrice: '',
    perNightDiscount: false,
    perNightDiscountValue: '',
    fullDayToggle: false,
    fullDayPrice: '',
    fullDayDiscount: false,
    fullDayDiscountValue: '',

    isBusiness: false,
    location: 'India',
    selectedType: '',
    description: '',
    panOrGSTNumber: null,
    businessAddress: {
      sameAddress: false,
      address1: '',
      address2: '',
      address3: '',
      addressCount: 1,
      state: '',
      postalCode: '',
    },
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
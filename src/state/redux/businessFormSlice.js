import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  country: { name: 'India', cca2: 'IN' },
  businessType: '',
  BusinessFormformarket: '',
  panNumber: '',
  businessAddressLocation: { name: 'India', cca2: 'IN' },
  addressLine1: '',
  addressLine2: '',
  state: '',
  pinCode: '',
};

export const businessFormSlice = createSlice({
  name: ' BusinessFormformarket',
  initialState,
  reducers: {
    setBusinessFormField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    setBusinessFormAll: (state, action) => {
      return { ...state, ...action.payload };
    },
    resetBusinessForm: () => initialState,
  },
});

export const { setBusinessFormField, setBusinessFormAll, resetBusinessForm } =
  businessFormSlice.actions;
export default businessFormSlice.reducer;

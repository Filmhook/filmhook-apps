import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  firstName: '',
  lastName: '',
  citizenship: { name: 'India', cca2: 'IN' },
  placeOfBirth: { name: 'India', cca2: 'IN' },
  dob: '',
  proofOfIdentity: '',
  countryOfIssued: { name: 'India', cca2: 'IN' },
  nationalId: '',
  idExpiry: '',
  addressLine1: '',
  addressLine2: '',
  state: '',
  pinCode: '',
};
export const sellerFormSlice = createSlice({
  name: 'sellerForm',
  initialState,
  reducers: {
    setSellerFormField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    setSellerFormAll: (state, action) => {
      return { ...state, ...action.payload };
    },
    resetSellerForm: () => initialState,
  },
});

export const { setSellerFormField, setSellerFormAll, resetSellerForm } = sellerFormSlice.actions;
export default sellerFormSlice.reducer;

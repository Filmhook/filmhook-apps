// redux/slices/shopFormSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  shopName: '',
  shopLogo: null,
  phoneNumber: '',
  emails: [],
  isSellingElsewhere: '',
};

const shopFormSlice = createSlice({
  name: 'shopForm',
  initialState,
  reducers: {
    setShopFormData: (state, action) => {
      return { ...state, ...action.payload };
    },
    resetShopFormData: () => initialState,
  },
});

export const { setShopFormData, resetShopFormData } = shopFormSlice.actions;

export default shopFormSlice.reducer;

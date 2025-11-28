// redux/stepSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentStep: 0,
};

const stepSlice = createSlice({
  name: 'step',
  initialState,
  reducers: {
    nextStep: state => {
      state.currentStep += 1;
    },
    setStep: (state, action) => {
      state.currentStep = action.payload;
    },
    resetStep: state => {
      state.currentStep = 0;
    },
  },
});

export const { setStep, nextStep, resetStep } = stepSlice.actions;
export default stepSlice.reducer;

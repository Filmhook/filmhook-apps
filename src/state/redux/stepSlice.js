// redux/stepSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentStep: 0,
};

const stepSlice = createSlice({
  name: 'step',
  initialState,
  reducers: {
    nextStep: (state) => {
      state.currentStep += 1;
      if (state.currentStep > state.maxCompletedStep) {
        state.maxCompletedStep = state.currentStep;
      }
    },
    setStep: (state, action) => {
      state.currentStep = action.payload;
    },
    resetStep: state => {
      state.currentStep = 0;
    },

    setMaxCompletedStep: (state, action) => {
      if (action.payload > state.maxCompletedStep) {
        state.maxCompletedStep = action.payload;
      }
    },
  }
});

export const { setStep, nextStep, resetStep, setMaxCompletedStep } = stepSlice.actions;
export default stepSlice.reducer;

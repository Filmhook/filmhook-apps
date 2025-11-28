import { configureStore, combineReducers } from '@reduxjs/toolkit';
import stepReducer from './stepSlice';
import shopFormReducer from './shopFormSlice';
import businessFormReducer from './businessFormSlice';
import sellerFormReducer from './sellerFormSlice';
import themeReducer from './themeSlice';
import formReducer from './formSlice';

// 1️⃣ Combine all slices
const appReducer = combineReducers({
  step: stepReducer,
  shopForm: shopFormReducer,
  BusinessFormformarket: businessFormReducer,
  sellerForm: sellerFormReducer,
  theme: themeReducer,
  form: formReducer,
});

// 2️⃣ Add a global reset handler
const rootReducer = (state, action) => {
  if (action.type === 'RESET_ALL') {
    state = undefined;
  }
  return appReducer(state, action);
};

// 3️⃣ Configure store
export const store = configureStore({
  reducer: rootReducer,
});

// 4️⃣ Export the reset action type for use
export const resetAll = () => ({ type: 'RESET_ALL' });

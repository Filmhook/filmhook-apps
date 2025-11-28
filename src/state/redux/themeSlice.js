import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  theme: 'sys_def', // Default to system settings
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action) => {
      state.theme = action.payload;
      console.log(state.theme, 'Theme from slice');
    },
  },
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;

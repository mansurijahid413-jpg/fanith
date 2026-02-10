import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ConfigState {
  isLoading: boolean;
  hasNotifications: boolean;
}

const initialState: ConfigState = {
  isLoading: false,
  hasNotifications: false,
};

const ConfigSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    showLoading: state => {
      state.isLoading = true;
    },
    hideLoading: state => {
      state.isLoading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setHasNotifications: (state, action: PayloadAction<boolean>) => {
      state.hasNotifications = action.payload;
    },
  },
});

export const { showLoading, hideLoading, setLoading, setHasNotifications } = ConfigSlice.actions;

export default ConfigSlice.reducer;

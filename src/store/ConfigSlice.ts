import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ConfigState {
  isLoading: boolean;
  hasNotifications: boolean;
  notificationPermissionStatus: boolean;
}

const initialState: ConfigState = {
  isLoading: false,
  hasNotifications: false,
  notificationPermissionStatus: false,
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
    setNotificationPermissionStatus: (state, action: PayloadAction<boolean>) => {
      state.notificationPermissionStatus = action.payload;
    },
  },
});

export const { showLoading, hideLoading, setLoading, setHasNotifications, setNotificationPermissionStatus } = ConfigSlice.actions;

export default ConfigSlice.reducer;

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ConfigState {
  isLoading: boolean;
}

const initialState: ConfigState = {
  isLoading: false,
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
  },
});

export const { showLoading, hideLoading, setLoading } = ConfigSlice.actions;

export default ConfigSlice.reducer;

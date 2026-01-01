import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
    isTabBarVisible: boolean;
}

const initialState: UIState = {
    isTabBarVisible: true,
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setTabBarVisible: (state, action: PayloadAction<boolean>) => {
            state.isTabBarVisible = action.payload;
        },
    },
});

export const { setTabBarVisible } = uiSlice.actions;
export const UIManager = uiSlice.reducer;

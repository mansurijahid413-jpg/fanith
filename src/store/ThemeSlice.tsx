import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { themeType } from '../interface/theme.type';
import { DarkThemeColors, LightThemeColors } from '../utils/theme.utils';

type ThemeMode = 'light' | 'dark' | 'system';

type initialStateType = {
  isDarkTheme: boolean;
  themeColor: themeType;
  themeMode: ThemeMode;
};

const initialState: initialStateType = {
  isDarkTheme: false,
  themeColor: LightThemeColors,
  themeMode: 'system',
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, { payload }) => {
      state.themeColor = {
        ...state.themeColor,
        primary: payload.primary_color,
        secondery: payload.secondery_color,
        tertiary: payload.tertiary_color,
      };
    },

    ToggleTheme: state => {
      state.isDarkTheme = !state.isDarkTheme;
      state.themeColor = state.isDarkTheme ? DarkThemeColors : LightThemeColors;
      state.themeMode = state.isDarkTheme ? 'dark' : 'light';
    },

    setSystemTheme: (state, action: PayloadAction<string | null | undefined>) => {
      const systemScheme = action.payload;
      if (state.themeMode === 'system' || !state.themeMode) {
        state.themeMode = 'system'; // Ensure it is set
        const isDark = systemScheme === 'dark';
        state.isDarkTheme = isDark;
        state.themeColor = isDark ? DarkThemeColors : LightThemeColors;
      }
    },

    setThemeMode: (
      state,
      action: PayloadAction<{ mode: ThemeMode; systemScheme?: string | null | undefined }>,
    ) => {
      const { mode, systemScheme } = action.payload;
      state.themeMode = mode;

      if (mode === 'system') {
        const isDark = systemScheme === 'dark';
        state.isDarkTheme = isDark;
        state.themeColor = isDark ? DarkThemeColors : LightThemeColors;
      } else {
        const isDark = mode === 'dark';
        state.isDarkTheme = isDark;
        state.themeColor = isDark ? DarkThemeColors : LightThemeColors;
      }
    },
  },
});

export const ThemeManager = themeSlice.reducer;
export const { ToggleTheme, setTheme, setSystemTheme, setThemeMode } = themeSlice.actions;

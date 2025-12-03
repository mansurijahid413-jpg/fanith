import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { AuthManager } from './AuthSlice';
import { ThemeManager } from './ThemeSlice';
import { baseApi } from '../service/rtkQuery/baseApi';

const rootReducer = combineReducers({
  AuthManager,
  ThemeManager,
  [baseApi.reducerPath]: baseApi.reducer,
});

const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export { store };

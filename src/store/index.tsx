import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import { AuthManager } from './AuthSlice';
import { ThemeManager } from './ThemeSlice';
import { baseApi } from '../service/rtkQuery/baseApi';

const commonApiPersistConfig = {
  key: 'commonApi',
  storage: AsyncStorage,
  whitelist: ['homeData', 'cities', 'cityImages', 'news', 'businessCategory'],
  version: 1,
};

const rootReducer = combineReducers({
  AuthManager,
  ThemeManager,
  //   GeneralManager,
  //   CommonAPIManager: persistReducer(commonApiPersistConfig, CommonAPIManager),
  [baseApi.reducerPath]: baseApi.reducer,
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['AuthManager', 'ThemeManager', 'GeneralManager'],
  blacklist: [baseApi.reducerPath],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
          'persist/PERSIST',
          'persist/REHYDRATE',
        ],
      },
    }).concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
const persistor = persistStore(store);

export { store, persistor };

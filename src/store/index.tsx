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
import { UIManager } from './UISlice';
import { baseApi } from '../service/rtkQuery/baseApi';
import ConfigManager from './ConfigSlice';
import { GameRoomManager } from './GameRoomSlice';

const rootReducer = combineReducers({
  AuthManager,
  ThemeManager,
  UIManager,
  GameRoomManager,
  ConfigManager: ConfigManager, // Updated usage to reflect the renamed import
  [baseApi.reducerPath]: baseApi.reducer,
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['AuthManager', 'ThemeManager'],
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
export type AppDispatch = typeof store.dispatch;
const persistor = persistStore(store);

export { store, persistor };

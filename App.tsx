import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Application from './src/navigations/Applicaton';
import { Provider, useDispatch } from 'react-redux';
import { PersistGate } from 'redux-persist/lib/integration/react';
import { persistor, store } from './src/store';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useColorScheme, Appearance } from 'react-native';
import { setSystemTheme } from './src/store/ThemeSlice';
import { ToastProvider } from 'react-native-toast-notifications';
import { initAds } from '@/utils/ads';
import { SocketProvider } from '@/service/socket';
import { connectSocket, offEvent, onNewMessage } from '@/service/socket/socketService';

function ThemeInitializer() {
  const systemTheme = useColorScheme();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setSystemTheme(systemTheme));
  }, [systemTheme]);

  useEffect(() => {
    initAds();
  }, []);

  useEffect(() => {
    connectSocket();

    onNewMessage(msg => {
      console.log('📩 New Message:', msg);
    });

    return () => {
      offEvent('message:new');
    };
  }, []);


  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      dispatch(setSystemTheme(colorScheme));
    });

    return () => sub.remove();
  }, []);

  return (
    <SocketProvider>
      <Application />
    </SocketProvider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate persistor={persistor}>
            <KeyboardProvider>
              <ToastProvider>
                <ThemeInitializer />
              </ToastProvider>
            </KeyboardProvider>
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

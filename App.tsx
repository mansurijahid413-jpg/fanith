import React, { useEffect, memo, useCallback } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider, useDispatch } from 'react-redux';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { ToastProvider } from 'react-native-toast-notifications';

import Application from './src/navigations/Applicaton';
import { store } from './src/store';
import { setSystemTheme } from './src/store/ThemeSlice';

const ThemeInitializer = memo(() => {
  const systemTheme = useColorScheme();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setSystemTheme(systemTheme));
  }, [systemTheme, dispatch]);

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      dispatch(setSystemTheme(colorScheme));
    });
    return () => subscription.remove();
  }, [dispatch]);

  return <Application />;
});

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <KeyboardProvider>
            <ToastProvider>
              <ThemeInitializer />
            </ToastProvider>
          </KeyboardProvider>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

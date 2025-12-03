import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Application from './src/navigations/Applicaton';
import { Provider, useDispatch } from 'react-redux';
import { store } from './src/store';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useColorScheme, Appearance } from 'react-native';
import { setSystemTheme } from './src/store/ThemeSlice';
import { ToastProvider } from 'react-native-toast-notifications';

function ThemeInitializer() {
  const systemTheme = useColorScheme();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setSystemTheme(systemTheme));
  }, [systemTheme]);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      dispatch(setSystemTheme(colorScheme));
    });

    return () => sub.remove();
  }, []);

  return <Application />;
}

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

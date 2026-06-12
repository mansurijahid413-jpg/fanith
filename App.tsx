import React, { useEffect, useRef } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Application from './src/navigations/Applicaton';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/lib/integration/react';
import { persistor, store } from './src/store';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useColorScheme, Appearance, Linking } from 'react-native';
import { setSystemTheme } from './src/store/ThemeSlice';
import { ToastProvider } from 'react-native-toast-notifications';
import { initAds } from '@/utils/ads';
import { SocketProvider } from '@/service/socket';
import { initializeNotificationService } from '@/utils/notificationSrevice';
import { navigationRef } from '@/utils/navigation.utils';
import { AppEventsLogger, Settings } from 'react-native-fbsdk-next';
import { checkRetentionEvents } from '@/utils/helper.utils';
import * as Clarity from '@microsoft/react-native-clarity'
import { setReferralCode } from './src/store/ConfigSlice';
import { initAnalytics, trackAuthStateChange } from '@/utils/analytics';



function ThemeInitializer() {
  const systemTheme = useColorScheme();
  const dispatch = useDispatch();
  const hasNavigated = useRef(false);
  const { isGuest, token } = useSelector((state: any) => state.AuthManager);

  useEffect(() => {
    Clarity.initialize('w4uwjgt3ql', {
      logLevel: Clarity.LogLevel.None,
    });
    initAnalytics('Guest');
  }, []);

  useEffect(() => {
    if (token && !isGuest) {
      trackAuthStateChange('Registered');
    } else {
      trackAuthStateChange('Guest');
    }
  }, [isGuest, token]);

  useEffect(() => {
    dispatch(setSystemTheme(systemTheme));
  }, [systemTheme]);

  useEffect(() => {
    Settings.initializeSDK();
    Settings.setAdvertiserTrackingEnabled(true);
  }, []);

  useEffect(() => {
    initAds();
  }, []);

  useEffect(() => {
    initializeNotificationService();
  }, []);

  useEffect(() => {
    checkRetentionEvents();
  }, []);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      dispatch(setSystemTheme(colorScheme));
    });

    return () => sub.remove();
  }, []);


  const handleDeepLink = async (url: string | null) => {
    if (!url) return;
    console.log('Deep link received:', url);

    let postId: string | undefined;
    let referralCode: string | undefined;
    let roomIdParams: { matchId: string; team: string; supportedTeamId: string } | undefined;

    const customSchemePostMatch = url.match(/fanithapp:\/\/post\/([^/?]+)/);
    if (customSchemePostMatch) {
      postId = customSchemePostMatch[1];
    }

    const customSchemeReferralMatch = url.match(/ref\?code=([^&]+)/);
    if (customSchemeReferralMatch) {
      referralCode = customSchemeReferralMatch[1];
    }

    if (url.includes('room')) {
      const matchIdMatch = url.match(/\/room\/([^/?]+)/);
      const matchIdFromQuery = url.match(/[?&]matchId=([^&]+)/)?.[1];
      const matchId = matchIdFromQuery || matchIdMatch?.[1];
      const team = url.match(/[?&]team=([^&]+)/)?.[1];
      const supportedTeamId = url.match(/[?&]supportedTeamId=([^&]+)/)?.[1];
      if (matchId) {
        roomIdParams = { matchId, team: team || '', supportedTeamId: supportedTeamId || '' };
      }
    }

    // Handle HTTP/HTTPS URLs: /post/{postId}
    if (!postId && !referralCode && !roomIdParams) {
      const linkPostMatch = url.match(/\/post\/([^/?]+)/);
      if (linkPostMatch && linkPostMatch[1]) {
        postId = linkPostMatch[1];
      }
    }

    if (postId || referralCode || roomIdParams) {
      if (typeof globalThis !== 'undefined') {
        (globalThis as any).__isDeepLinkHandling = true;
        // Reset after 5 seconds to allow normal navigation logic to resume
        setTimeout(() => {
          (globalThis as any).__isDeepLinkHandling = false;
        }, 5000);
      }
      const navigateToDestination = () => {
        if (!navigationRef.isReady()) {
          setTimeout(navigateToDestination, 100);
          return;
        }

        const state = store.getState();
        const token = state.AuthManager.token;

        if (referralCode) {
          if (token) {
            console.log('User already logged in, navigating to FeedScreen');
            navigationRef.navigate('MainStack' as any, {
              screen: 'DrawerStack',
              params: {
                screen: 'TabStack',
                params: {
                  screen: 'FeedScreen'
                }
              }
            });
            return;
          }
          store.dispatch(setReferralCode(referralCode));
          navigationRef.navigate('AuthStack' as any, {
            screen: 'SignUpScreen',
            params: {
              referralCode: referralCode
            }
          });
          return;
        }

        if (postId) {
          if (!token) {
            navigationRef.navigate('AuthStack' as any);
            return;
          }
          navigationRef.navigate('MainStack' as any, {
            screen: 'PostDetailScreen',
            params: {
              postId: postId
            }
          });
          return;
        }

        if (roomIdParams) {
          if (!token) {
            navigationRef.navigate('AuthStack' as any);
            return;
          }
          navigationRef.navigate('MainStack' as any, {
            screen: 'DrawerStack',
            params: {
              screen: 'TabStack',
              params: {
                screen: 'GameRoomScreen'
              }
            }
          });
        }
      };

      navigateToDestination();
    }
  };


  useEffect(() => {
    const initDeepLink = async () => {
      const initialUrl = await Linking.getInitialURL();
      console.log('initialUrl : ', initialUrl);
      if (initialUrl) {
        await handleDeepLink(initialUrl);
      }
    };
    // LogBox.ignoreAllLogs();
    initDeepLink();

    // Handle deep link when app is already running (warm start)
    const linkingSubscription = Linking.addEventListener('url', ({ url }) => {
      if (!hasNavigated.current) {
        handleDeepLink(url);
      }
    });

    // Cleanup on unmount
    return () => {
      linkingSubscription.remove();
    };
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

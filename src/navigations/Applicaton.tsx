import React, { useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { store } from '@/store';
import type { RootState } from '@/store';
import type { TRootStack } from '@/interface/navigation.type';
import Loading from '@/components/layout/Loading';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { setGuest } from '@/store/AuthSlice';
import { setJoinedPredictionChallenges, setPendingPredictionChallenge } from '@/store/ConfigSlice';
import { trackEvent, trackScreen, routeToScreenName } from '@/utils/analytics';
import { navigationRef } from '@/utils/navigation.utils';
import { processPendingNotification } from '@/utils/notificationSrevice';
import { loadPredictionChallenges, updateStoredPredictionChallenges } from '@/utils/predictionChallenge.utils';
import { clearLegacyAuthCache, ensureGuestSession } from '@/utils/signInSession.utils';
import AuthStack from './AuthStack';
import MainStack from './MainStack';

const RootNavigator = createNativeStackNavigator<TRootStack>();

export default function Application() {
  const dispatch = useDispatch();
  const [navReady, setNavReady] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isChallengeStateHydrated, setChallengeStateHydrated] = useState(false);
  const routeNameRef = useRef<string | undefined>(undefined);
  const lastChallengeCode = useRef<string | undefined>(undefined);
  const { isLoading, pendingPredictionChallenge } = useSelector((state: RootState) => state.ConfigManager);
  const { isGuest, token } = useSelector((state: RootState) => state.AuthManager);
  useGetUserQuery(undefined, { skip: !token || !!isGuest });

  useEffect(() => {
    let mounted = true;
    void clearLegacyAuthCache().catch(() => {
      if (__DEV__) console.warn('[Auth] legacy_cache_cleanup_failed');
    });
    void loadPredictionChallenges().then(state => {
      if (!mounted) return;
      const pending = store.getState().ConfigManager.pendingPredictionChallenge;
      dispatch(setPendingPredictionChallenge(pending ?? state.pendingPredictionChallenge));
      dispatch(setJoinedPredictionChallenges(state.joinedPredictionChallenges));
    }).catch(() => {
      if (__DEV__) console.warn('[Application] prediction_challenge_hydration_failed');
    }).finally(() => {
      if (mounted) setChallengeStateHydrated(true);
    });
    return () => { mounted = false; };
  }, [dispatch]);

  useEffect(() => {
    if (!token && !isGuest) dispatch(setGuest(true));
    if (!isChallengeStateHydrated || token) return;

    // NetInfo provides the current connection on subscribe and retries on reconnect.
    return NetInfo.addEventListener(state => {
      if (!state.isConnected || state.isInternetReachable === false) return;
      const challengeCode = store.getState().ConfigManager.pendingPredictionChallenge?.challengeCode;
      void ensureGuestSession(challengeCode).then(() => {
        if (store.getState().AuthManager.isGuest && store.getState().AuthManager.token) {
          trackEvent('auth_guest_auto_login_event');
        }
      }).catch(() => {
        if (__DEV__) console.warn('[Auth] guest_bootstrap_failed');
      });
    });
  }, [dispatch, isChallengeStateHydrated, isGuest, token]);

  useEffect(() => {
    const challengeCode = pendingPredictionChallenge?.challengeCode;
    if (!navReady || isAuthOpen || !isChallengeStateHydrated || !token ||
        !challengeCode || challengeCode === lastChallengeCode.current) return;

    lastChallengeCode.current = challengeCode;
    dispatch(setPendingPredictionChallenge(null));
    void updateStoredPredictionChallenges(current => ({
      ...current,
      pendingPredictionChallenge: current.pendingPredictionChallenge?.challengeCode === challengeCode
        ? null
        : current.pendingPredictionChallenge,
    })).catch(() => {
      if (__DEV__) console.warn('[Application] prediction_challenge_pending_clear_failed');
    });
    navigationRef.navigate('MainStack', { screen: 'PredictionScreen', params: { challengeCode } });
  }, [dispatch, isAuthOpen, isChallengeStateHydrated, navReady, pendingPredictionChallenge, token]);

  useEffect(() => {
    if (navReady) processPendingNotification();
  }, [navReady]);

  const trackNavigation = () => {
    const root = navigationRef.getRootState();
    setIsAuthOpen(root?.routes[root.index]?.name === 'AuthStack');
    const routeName = navigationRef.getCurrentRoute()?.name;
    if (routeName && routeName !== routeNameRef.current) {
      void trackScreen(routeToScreenName(routeName));
    }
    routeNameRef.current = routeName;
  };

  return (
    <>
      {isLoading && <Loading />}
      <NavigationContainer
        ref={navigationRef}
        onReady={() => {
          setNavReady(true);
          trackNavigation();
        }}
        onStateChange={trackNavigation}
      >
        <RootNavigator.Navigator initialRouteName="MainStack" screenOptions={{ headerShown: false }}>
          <RootNavigator.Screen component={MainStack} name="MainStack" />
          <RootNavigator.Screen component={AuthStack} name="AuthStack" />
        </RootNavigator.Navigator>
      </NavigationContainer>
    </>
  );
}

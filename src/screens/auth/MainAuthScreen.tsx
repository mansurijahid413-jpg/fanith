import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useMemo } from 'react';
import { TMainAuthScreenStackProps } from '../../interface/navigation.type';
import { RootState } from '../../store';
import { useDispatch, useSelector } from 'react-redux';
import { themeType } from '../../interface/theme.type';
import CustomButton from '../../components/buttons/CustomButton';
import { AppleIcon, GoogleIcon, MicrosoftIcon } from '../../assets/svg/AuthSvg';
import AuthWrapper from '../../components/layout/AuthWrapper';
import {
  useGuestOnboardingMutation,
  useGoogleSignInMutation,
  useAppleSignInMutation,
} from '@/service/rtkQuery/endpoints/authEndpoints';
import { setUserData, setGuest } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { useToastMessage } from '@/hooks/useToastMessage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { getFCMToken } from '@/utils/notificationSrevice';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';
import { MetaEvents } from '@/utils/metaEvents';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId:
    '66077901050-bpne4if7jtl53s38abk5ovdf65rpp3fb.apps.googleusercontent.com',
  offlineAccess: true,
});

const MainAuthScreen = ({ navigation }: TMainAuthScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { referralCode } = useSelector((state: RootState) => state.ConfigManager);
  const [guestSignIn, guestSignInres] = useGuestOnboardingMutation();
  const [googleSignIn, googleSignInRes] = useGoogleSignInMutation();
  const [appleSignIn, appleSignInRes] = useAppleSignInMutation();
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const { showError, showSuccess, showInfo } = useToastMessage();
  const dispatch = useDispatch();
  const normalizedReferralCode = referralCode?.trim() || undefined;

  const handleGoogleSignIn = async () => {
    try {
      // Check if device supports Google Play services
      await GoogleSignin.hasPlayServices();

      // Sign in with Google
      const userInfo = await GoogleSignin.signIn();
      console.log('Google Sign-In user info:', userInfo);

      // Get the ID token
      const idToken = userInfo.data?.idToken;

      if (!idToken) {
        showError('Failed to get authentication token');
        return;
      }

      // Send the token to your backend
      const fcmToken = await getFCMToken();
      const payload = {
        token: idToken,
        fcmToken: fcmToken || '',
        referralCode: normalizedReferralCode,
      };

      console.log('Google Sign-In payload:', payload);

      const res = await googleSignIn(payload).unwrap();

      console.log("ress--------g", res);


      if (res?.success && res?.data) {
        dispatch(setUserData(res?.data));
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
        dispatch(setGuest(false));
        // This screen is Sign-Up: fire sign-up events (not login events)
        FirebaseAnalytics.logSignUp('google');
        FirebaseAnalytics.logSignUpBySocial('google');
        FirebaseAnalytics.logSignUpByGoogle();
        showSuccess(res?.message || 'Successfully signed in with Google');

        // NOTE: Backend now auto-generates username — no SetUsernameScreen needed.
        // To re-enable the username/onboarding flow, uncomment the block below:
        // if (!res?.data?.user?.username || res?.data?.user?.username.trim() === '') {
        //   (navigation as any).navigate('SetUsernameScreen');
        // } else if (res?.data?.user?.isOnboarded === false && res?.data?.user?.onboardingStep === 0) {
        //   MetaEvents.logRegistration();
        //   navigation.navigate('UpdateProfilePhotoScreen', { userId: res?.data?.user?.id, profilePhoto: res?.data?.user?.profilePhoto });
        // } else if (res?.data?.user?.onboardingStep === 1) {
        //   navigation.navigate('TeamSelectionScreen', {});
        // } else {
        //   navigateAndSimpleReset('MainStack');
        // }

        if (res?.data?.user?.isOnboarded === false && res?.data?.user?.onboardingStep === 0) {
          MetaEvents.logRegistration();
        }
        navigateAndSimpleReset('MainStack');
      }
    } catch (error: any) {
      console.log('Google Sign-In error:', error);

      if (error.code === 'SIGN_IN_CANCELLED') {
        showInfo('Sign in was cancelled');
      } else if (error.code === 'IN_PROGRESS') {
        showInfo('Sign in is already in progress');
      } else if (error.code === 'PLAY_SERVICES_NOT_AVAILABLE') {
        showError('Google Play Services not available');
      } else {
        showError(error?.data?.message || 'Failed to sign in with Google');
      }
    }
  };

  const handleAppleSignIn = async () => {
    try {
      if (!appleAuth.isSupported) {
        showError('Apple Sign-In is not supported on this device');
        return;
      }

      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
      });

      const credentialState = await appleAuth.getCredentialStateForUser(appleAuthRequestResponse.user);

      if (credentialState === appleAuth.State.AUTHORIZED) {
        const { identityToken, email, fullName } = appleAuthRequestResponse;

        if (!identityToken) {
          showError('Failed to get authentication token');
          return;
        }

        const fcmToken = await getFCMToken();
        const payload = {
          token: identityToken,
          fcmToken: fcmToken || '',
          deviceType: Platform.OS,
          referralCode: normalizedReferralCode,
        };

        console.log('Apple Sign-In payload:', payload);

        const res = await appleSignIn(payload).unwrap();

        if (res?.success && res?.data) {
          dispatch(setUserData(res?.data));
          await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
          dispatch(setGuest(false));
          // This screen is Sign-Up: fire sign-up events (not login events)
          FirebaseAnalytics.logSignUp('apple');
          FirebaseAnalytics.logSignUpBySocial('apple');
          FirebaseAnalytics.logSignUpByApple();
          showSuccess(res?.message || 'Successfully signed in with Apple');

          // NOTE: Backend now auto-generates username — no SetUsernameScreen needed.
          // To re-enable the username/onboarding flow, uncomment the block below:
          // if (!res?.data?.user?.username || res?.data?.user?.username.trim() === '') {
          //   (navigation as any).navigate('SetUsernameScreen');
          // } else if (res?.data?.user?.isOnboarded === false && res?.data?.user?.onboardingStep === 0) {
          //   MetaEvents.logRegistration();
          //   navigation.navigate('UpdateProfilePhotoScreen', { userId: res?.data?.user?.id, profilePhoto: res?.data?.user?.profilePhoto });
          // } else if (res?.data?.user?.onboardingStep === 1) {
          //   navigation.navigate('TeamSelectionScreen', {});
          // } else {
          //   navigateAndSimpleReset('MainStack');
          // }

          if (res?.data?.user?.isOnboarded === false && res?.data?.user?.onboardingStep === 0) {
            MetaEvents.logRegistration();
          }
          navigateAndSimpleReset('MainStack');
        }

      }
    } catch (error: any) {
      console.log('Apple Sign-In error:', error);
      if (error.code === appleAuth.Error.CANCELED) {
        showInfo('Sign in was cancelled');
      } else {
        showError(error?.message || 'Failed to sign in with Apple');
      }
    }
  };

  const guestLogin = async () => {
    // Track: user tapped "Continue as Guest" from sign-up screen
    FirebaseAnalytics.logButtonTap('guest_continue_btn', 'MainAuthScreen');
    // Client-requested distinct event: fires at intent moment (before API)
    FirebaseAnalytics.logEnterGuestMode('MainAuthScreen');

    try {
      const { getUniqueId, getModel } = require('react-native-device-info');
      const { getNotificationPermissionStatus, getFCMToken } = require('@/utils/notificationSrevice');
      
      const hasPermission = await getNotificationPermissionStatus();
      const fcmToken = hasPermission ? await getFCMToken() : null;
      const deviceId = await getUniqueId();
      const deviceModel = getModel();

      const payload: any = {
        platform: Platform.OS,
        deviceId,
        deviceModel,
      };

      if (fcmToken) {
        payload.fcmToken = fcmToken;
      }

      const res = await guestSignIn(payload).unwrap();

      console.log("ressss------>", res);

      if (res?.success && res?.data) {
        dispatch(setUserData(res?.data));
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
        dispatch(setGuest(true));
        FirebaseAnalytics.logLogin('guest');
        FirebaseAnalytics.logGuestLogin();
        // showSuccess(res?.message);
        navigateAndSimpleReset('MainStack');
      }
    } catch (error: any) {
      console.log('Login error:', error);
      showError(error?.data?.message || 'Something went wrong');
    }
  };

  return (
    <AuthWrapper
      title="Welcome to your own Stadium"
      subtitle="Where the fans are louder than the commentary"
      titleStyle={{ width: '95%', textAlign: 'center' }}
      onBack={() => navigation.goBack()}
    >
      <Text style={[styles.subtitle, { color: themeColor.white }]}>
        Sign up with
      </Text>

      <View style={styles.btnContainer}>
        <CustomButton
          title="Continue with Google"
          icon={<GoogleIcon />}
          mainStyle={[
            styles.socialBtn,
            { backgroundColor: themeColor.primaryLight },
          ]}
          textStyle={{ color: themeColor.text }}
          loading={googleSignInRes.isLoading}
          disable={googleSignInRes.isLoading}
          onPress={handleGoogleSignIn}
        />

        {Platform.OS === 'ios' && (
          <CustomButton
            title="Continue with Apple"
            icon={<AppleIcon fill={themeColor.text} />}
            mainStyle={[
              styles.socialBtn,
              { backgroundColor: themeColor.primaryLight },
            ]}
            textStyle={{ color: themeColor.text }}
            loading={appleSignInRes.isLoading}
            disable={appleSignInRes.isLoading}
            onPress={handleAppleSignIn}
          />
        )}

        {/* <CustomButton
          title="Continue with Microsoft"
          icon={<MicrosoftIcon />}
          mainStyle={[
            styles.socialBtn,
            { backgroundColor: themeColor.primaryLight },
          ]}
          textStyle={{ color: themeColor.text }}
          onPress={() => { }}
        /> */}

        <View style={styles.dividerRow}>
          <View style={styles.line} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.line} />
        </View>

        <CustomButton
          title="Create Account"
          mainStyle={[
            styles.createBtn,
            { backgroundColor: themeColor.secondery },
          ]}
          onPress={() => {
            // Track: user tapped Create Account (email/phone registration)
            FirebaseAnalytics.logButtonTap('create_account_btn', 'MainAuthScreen');
            navigation.navigate('SignUpScreen');
          }}
        />
      </View>

      <View style={styles.bottomText}>
        <Text style={styles.infoText}>
          By creating an account, you agree to our{' '}
          <Text
            style={styles.link}
            onPress={() => navigation.navigate('CmsScreen', { type: 'TERMS_AND_CONDITIONS' })}
          >
            Terms & Conditions
          </Text>{' '}
          and{' '}
          <Text
            style={styles.link}
            onPress={() => navigation.navigate('CmsScreen', { type: 'PRIVACY_POLICY' })}
          >
            Privacy Policy
          </Text>
        </Text>

        <Text style={styles.footerRow}>
          Already have an account?{' '}
          <Text
            style={styles.link}
            onPress={() => navigation.replace('LoginScreen')}
          >
            Sign In
          </Text>
        </Text>

        <Pressable onPress={guestLogin}>
          {guestSignInres.isLoading ? (
            <ActivityIndicator size="small" color={themeColor.secondery} />
          ) : (
            <Text style={[styles.link, { marginTop: vs(20) }]}>
              Continue as Guest
            </Text>
          )}
        </Pressable>
      </View>
    </AuthWrapper>
  );
};

export default MainAuthScreen;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    subtitle: {
      marginTop: vs(35),
      color: theme.gray,
      fontSize: ms(14),
      textAlign: 'center',
    },
    btnContainer: {
      paddingHorizontal: s(20),
    },
    socialBtn: {
      backgroundColor: theme.primaryLight,
      marginTop: vs(15),
      borderRadius: s(20),
    },
    dividerRow: {
      marginTop: vs(25),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    line: {
      flex: 1,
      height: vs(1),
      backgroundColor: theme.lightBlack,
    },
    orText: {
      marginHorizontal: s(10),
      color: theme.lightBlack,
      fontWeight: '600',
    },
    createBtn: {
      marginTop: vs(30),
      backgroundColor: theme.secondery,
      borderRadius: s(20),
    },
    bottomText: {
      alignItems: 'center',
      marginTop: vs(25),
      paddingHorizontal: s(30),
    },
    infoText: {
      fontSize: ms(12),
      color: theme.text,
      textAlign: 'center',
      width: '70%',
    },
    link: {
      color: theme.secondery,
      fontWeight: '600',
    },
    footerRow: {
      marginTop: vs(30),
      color: theme.text,
      fontSize: ms(14),
    },
  });

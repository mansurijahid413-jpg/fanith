import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, Text, Pressable, ActivityIndicator, Platform } from 'react-native';
import Video from 'react-native-video';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import CustomButton from '../../components/buttons/CustomButton';
import { VIDEOS } from '../../assets';
import SafeAreaWrapper from '../../components/hoc/SafeAreaWrapper';
import { TInitialAuthScreenStackProps } from '../../interface/navigation.type';
import { themeType } from '../../interface/theme.type';
import { fontFamily } from '../../utils/fontIcon.utils';
import FastImage from '@d11/react-native-fast-image';
import { useGuestOnboardingMutation } from '@/service/rtkQuery/endpoints/authEndpoints';
import { setUserData, setGuest } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { useToastMessage } from '@/hooks/useToastMessage';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

const InitialAuthScreen = ({ navigation }: TInitialAuthScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const [guestSignIn, guestSignInres] = useGuestOnboardingMutation();
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const { showError } = useToastMessage();
  const dispatch = useDispatch();

  const onPressSignUp = useCallback(() => {
    // Track: user tapped "Sign Up" on the initial screen
    FirebaseAnalytics.logButtonTap('signup_btn', 'InitialAuthScreen');
    navigation.navigate('MainAuthScreen');
  }, []);

  const onPressLogin = useCallback(() => {
    // Track: user tapped "Login" on the initial screen
    FirebaseAnalytics.logButtonTap('login_btn', 'InitialAuthScreen');
    navigation.navigate('LoginScreen');
  }, []);

  const guestLogin = async () => {
    // Track: user tapped "Continue as Guest"
    FirebaseAnalytics.logButtonTap('guest_continue_btn', 'InitialAuthScreen');
    // Client-requested distinct event: fires at intent moment (before API)
    FirebaseAnalytics.logEnterGuestMode('InitialAuthScreen');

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
      if (res?.success && res?.data) {
        dispatch(setUserData(res?.data));
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
        dispatch(setGuest(true));
        // Track: guest login succeeded
        FirebaseAnalytics.logLogin('guest');
        FirebaseAnalytics.logGuestLogin();
        navigateAndSimpleReset('MainStack');
      }
    } catch (error: any) {
      console.log('Login error:', error);
      showError(error?.data?.message || 'Something went wrong');
    }
  };

  return (
    <SafeAreaWrapper
      useSafeArea={false}
      StatusBarStyle="light-content"
      statusBarColor="transparent"
    >
      <View style={styles.container}>
        <Video
          source={VIDEOS.FanithAuthVideo}
          style={styles.video}
          muted={true}
          repeat={true}
          controls={false}
          resizeMode='cover'
        // resizeMode={FastImage.resizeMode.cover}
        />

        <View style={styles.bottomContainer}>
          <View style={styles.btnRow}>
            <CustomButton
              title="Sign Up"
              onPress={onPressSignUp}
              mainStyle={styles.btn}
              textStyle={styles.btnText}
            />

            <CustomButton
              title="Login"
              onPress={onPressLogin}
              mainStyle={styles.btnSecondary}
              textStyle={styles.btnSecondaryText}
            />
          </View>

          <Pressable onPress={guestLogin} style={styles.guestButton}>
            {guestSignInres.isLoading ? (
              <ActivityIndicator size="small" color={themeColor.secondery} />
            ) : (
              <Text style={styles.link}>
                Continue as Guest
              </Text>
            )}
          </Pressable>
        </View>
      </View>
    </SafeAreaWrapper>
  );
};

export default InitialAuthScreen;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: s(15),
      paddingVertical: vs(10),
    },

    video: {
      ...StyleSheet.absoluteFillObject,
    },

    bottomContainer: {
      position: 'absolute',
      bottom: vs(40),
      left: s(15),
      right: s(15),
      alignItems: 'center',
    },

    btnRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
      marginBottom: vs(25),
    },

    btn: {
      width: '45%',
      borderRadius: s(20),
    },

    btnSecondary: {
      width: '45%',
      borderRadius: s(20),
      backgroundColor: theme.primaryLight,
    },

    btnText: {
      fontFamily: fontFamily.semifont,
    },

    btnSecondaryText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
    },

    guestButton: {
      marginTop: vs(10),
    },

    link: {
      color: theme.secondery,
      fontWeight: '600',
      fontSize: ms(14),
    },
  });

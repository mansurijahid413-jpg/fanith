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

const InitialAuthScreen = ({ navigation }: TInitialAuthScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const [guestSignIn, guestSignInres] = useGuestOnboardingMutation();
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const { showError } = useToastMessage();
  const dispatch = useDispatch();

  const onPressSignUp = useCallback(() => {
    navigation.navigate('MainAuthScreen');
  }, []);

  const onPressLogin = useCallback(() => {
    navigation.navigate('LoginScreen');
  }, []);

  const guestLogin = async () => {
    const payload = {
      platform: Platform.OS,
      deviceId: '',
      deviceModel: '',
    };

    try {
      const res = await guestSignIn(payload).unwrap();
      if (res?.success && res?.data) {
        dispatch(setUserData(res?.data));
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
        dispatch(setGuest(true));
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
        <FastImage
          source={VIDEOS.FanithAuth}
          style={styles.video}
          resizeMode={FastImage.resizeMode.cover}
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
      paddingHorizontal: 15,
      paddingVertical: 10,
    },

    video: {
      ...StyleSheet.absoluteFillObject,
    },

    bottomContainer: {
      position: 'absolute',
      bottom: 40,
      left: 15,
      right: 15,
      alignItems: 'center',
    },

    btnRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
      marginBottom: 25,
    },

    btn: {
      width: '45%',
      borderRadius: 20,
    },

    btnSecondary: {
      width: '45%',
      borderRadius: 20,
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
      marginTop: 10,
    },

    link: {
      color: theme.secondery,
      fontWeight: '600',
      fontSize: 14,
    },
  });

import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useMemo } from 'react';
import { TMianAuthScreenStackProps } from '../../interface/navigation.type';
import { RootState } from '../../store';
import { useDispatch, useSelector } from 'react-redux';
import { themeType } from '../../interface/theme.type';
import CustomButton from '../../components/buttons/CustomButton';
import { AppleIcon, GoogleIcon, MicrosoftIcon } from '../../assets/svg/AuthSvg';
import AuthWrapper from '../../components/layout/AuthWrapper';
import { useGuestOnboardingMutation } from '@/service/rtkQuery/endpoints/authEndpoints';
import { setUserData, setGuest } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { useToastMessage } from '@/hooks/useToastMessage';

const MianAuthScreen = ({ navigation }: TMianAuthScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const [guestSignIn, guestSignInres] = useGuestOnboardingMutation();
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const { showError, showSuccess, showInfo } = useToastMessage();
  const dispatch = useDispatch();
  const guestLogin = async () => {
    const payload = {
      // deviceId: DeviceInfo.getUniqueId(), // Assuming react-native-device-info is installed and imported as DeviceInfo
      platform: Platform.OS,
      // deviceModel: DeviceInfo.getModel(), // Assuming react-native-device-info is installed and imported as DeviceInfo
      deviceId: '',
      deviceModel: '',
    };

    try {
      const res = await guestSignIn(payload).unwrap();
      if (res?.success && res?.data) {
        dispatch(setUserData(res?.data));
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
        dispatch(setGuest(true));
        showSuccess(res?.message);
        navigateAndSimpleReset('MainStack');
      }
    } catch (error: any) {
      console.log('Login error:', error);
      showError(error?.data?.message || 'Something went wrong');
    }
  };

  return (
    <AuthWrapper
      title="Join the FanTribe"
      subtitle="Build your tribe. Earn your place."
      onBack={() => navigation.goBack()}
    >
      <Text style={[styles.subtitle, { color: themeColor.white }]}>
        Sign up with
      </Text>

      {/* Auth Buttons */}
      <View style={styles.btnContainer}>
        <CustomButton
          title="Continue with Google"
          icon={<GoogleIcon />}
          mainStyle={[
            styles.socialBtn,
            { backgroundColor: themeColor.primaryLight },
          ]}
          textStyle={{ color: themeColor.text }}
          onPress={() => {}}
        />

        <CustomButton
          title="Continue with Apple"
          icon={<AppleIcon fill={themeColor.text} />}
          mainStyle={[
            styles.socialBtn,
            { backgroundColor: themeColor.primaryLight },
          ]}
          textStyle={{ color: themeColor.text }}
          onPress={() => {}}
        />

        <CustomButton
          title="Continue with Microsoft"
          icon={<MicrosoftIcon />}
          mainStyle={[
            styles.socialBtn,
            { backgroundColor: themeColor.primaryLight },
          ]}
          textStyle={{ color: themeColor.text }}
          onPress={() => {}}
        />

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.line} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.line} />
        </View>

        {/* Create Account Button */}
        <CustomButton
          title="Create Account"
          mainStyle={[
            styles.createBtn,
            { backgroundColor: themeColor.secondery },
          ]}
          onPress={() => {
            navigation.navigate('SignUpScreen');
          }}
        />
      </View>

      {/* Footer Links */}
      <View style={styles.bottomText}>
        <Text style={styles.infoText}>
          By creating an account, you agree to our{' '}
          <Text style={styles.link}>Terms & Conditions</Text> and{' '}
          <Text style={styles.link}>Privacy Policy</Text>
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
            <Text style={[styles.link, { marginTop: 5 }]}>
              Continue as Guest
            </Text>
          )}
        </Pressable>
      </View>
    </AuthWrapper>
  );
};

export default MianAuthScreen;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    subtitle: {
      marginTop: 8,
      color: theme.gray,
      fontSize: 14,
      textAlign: 'center',
    },
    btnContainer: {
      paddingHorizontal: 20,
      marginTop: 30,
    },
    socialBtn: {
      backgroundColor: theme.primaryLight,
      marginTop: 15,
      borderRadius: 20,
    },
    dividerRow: {
      marginTop: 25,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    line: {
      flex: 1,
      height: 1,
      backgroundColor: theme.lightText,
    },
    orText: {
      marginHorizontal: 10,
      color: theme.lightText,
      fontWeight: '600',
    },
    createBtn: {
      marginTop: 30,
      backgroundColor: theme.secondery,
      borderRadius: 20,
    },
    bottomText: {
      alignItems: 'center',
      marginTop: 25,
      paddingHorizontal: 30,
    },
    infoText: {
      fontSize: 12,
      color: theme.text,
      textAlign: 'center',
      width: '70%',
    },
    link: {
      color: theme.secondery,
      fontWeight: '600',
    },
    footerRow: {
      marginTop: 20,
      color: theme.text,
      fontSize: 14,
    },
  });

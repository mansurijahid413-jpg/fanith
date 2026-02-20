import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { TVerifyOtpSCreenStackProps } from '../../interface/navigation.type';
import AuthWrapper from '../../components/layout/AuthWrapper';
import { themeType } from '../../interface/theme.type';
import { RootState } from '../../store';
import { useSelector } from 'react-redux';
import { OtpInput } from 'react-native-otp-entry';
import CustomButton from '../../components/buttons/CustomButton';
import {
  useVerifyOtpMutation,
  useVerifyLoginOtpMutation,
  useSendLoginOtpMutation,
} from '../../service/rtkQuery/endpoints/authEndpoints';
import { getFCMToken } from '@/utils/notificationSrevice';
import { setUserData, setProfilePhotoSkipped } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { useToastMessage } from '@/hooks/useToastMessage';

const VerifyOtpScreen = ({ navigation, route }: TVerifyOtpSCreenStackProps) => {
  const { identifier, type } = route.params || {};
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const dispatch = useDispatch();
  const { showError, showSuccess } = useToastMessage();

  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [verify, { isLoading }] = useVerifyOtpMutation();
  const [verifyLoginOtp, { isLoading: isVerifyLoginLoading }] =
    useVerifyLoginOtpMutation();
  const [sendLoginOtp] = useSendLoginOtpMutation();

  const isLoginFlow = type === 'login';

  useEffect(() => {
    if (timer > 0) {
      timerRef.current = setTimeout(() => {
        setTimer(timer - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [timer]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit code');
      return;
    }

    if (isLoginFlow) {
      try {
        const response = await verifyLoginOtp({
          identifier: identifier || '',
          code: otp,
        }).unwrap();

        if (response?.success && response?.data) {
          dispatch(setUserData(response?.data));
          dispatch(setProfilePhotoSkipped(true));
          await setAsyncStorage(
            ASYNC_KEYS.ACCESS_TOKEN,
            response?.data?.accessToken,
          );
          navigateAndSimpleReset('MainStack');
        }
      } catch (error: any) {
        console.log('Verify login OTP error:', error);
        showError(error?.data?.message || 'Invalid or expired code');
      }
      return;
    }

    const fcmToken = await getFCMToken();
    const payload: any = {
      identifier: identifier || '',
      code: otp || '',
      type: type || '',
      fcmToken: fcmToken || '',
    };
    try {
      const response = await verify(payload).unwrap();
      console.log("verificationToken----->", response);


      if (response?.success === true && response?.data?.userId) {
        navigation.navigate('SetPasswordScreen', {
          userId: response?.data?.userId,
          verificationToken: response?.data?.verificationToken
        });
      }
    } catch (error) {
      console.log('error -----', error);
      showError((error as any)?.data?.message || 'Invalid or expired code');
    }
  };

  const handleResendOTP = async () => {
    if (!canResend) return;

    if (isLoginFlow && identifier) {
      try {
        await sendLoginOtp({ identifier }).unwrap();
        setTimer(30);
        setCanResend(false);
        setOtp('');
        showSuccess('OTP has been resent!');
      } catch (error: any) {
        showError(error?.data?.message || 'Failed to resend OTP');
      }
      return;
    }

    setTimer(30);
    setCanResend(false);
    setOtp('');
    Alert.alert('Success', 'OTP has been resent!');
  };

  return (
    <AuthWrapper
      title={isLoginFlow ? 'Verify Login' : 'Verify Your Account'}
      subtitle="Enter the 6-digit code sent to your Email/Phone."
      onBack={() => navigation.goBack()}
    >
      <View style={styles.container}>
        {/* OTP Input */}
        <OtpInput
          numberOfDigits={6}
          focusColor={themeColor.primary || '#8B2D2D'}
          focusStickBlinkingDuration={500}
          onTextChange={text => setOtp(text)}
          onFilled={text => console.log('OTP is', text)}
          theme={{
            containerStyle: styles.otpContainer,
            pinCodeContainerStyle: styles.pinCodeContainer,
            pinCodeTextStyle: styles.pinCodeText,
            focusStickStyle: styles.focusStick,
            focusedPinCodeContainerStyle: styles.focusedPinCodeContainer,
          }}
        />

        {/* Verify Button */}

        <CustomButton
          title="Continue"
          onPress={handleVerify}
          mainStyle={{
            backgroundColor: themeColor.secondery,
            borderRadius: 20,
          }}
          loading={isLoading || isVerifyLoginLoading}
        />

        <View style={styles.resendContainer}>
          <Text style={styles.didntReceiveText}>Didn't Receive the code?</Text>
          <TouchableOpacity
            onPress={handleResendOTP}
            disabled={!canResend}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.resendText,
                !canResend && styles.resendTextDisabled,
              ]}
            >
              Resend OTP {!canResend && `(${timer} s)`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </AuthWrapper>
  );
};

export default VerifyOtpScreen;

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 40,
    },
    otpContainer: {
      marginBottom: 40,
      alignItems: 'center',
    },
    pinCodeContainer: {
      width: 50,
      height: 50,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: theme.primaryLight,
      backgroundColor: theme.primaryLight,
    },
    focusedPinCodeContainer: {
      borderColor: theme.secondery || '#8B2D2D',
      backgroundColor: theme.primaryLight,
    },
    pinCodeText: {
      fontSize: 24,
      fontWeight: '600',
      color: theme.text,
    },
    focusStick: {
      backgroundColor: theme.secondery,
      height: 30,
    },
    verifyButton: {
      backgroundColor: theme.primary || '#8B2D2D',
      borderRadius: 28,
      paddingVertical: 18,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
      shadowColor: theme.primary || '#8B2D2D',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
    verifyButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: 0.5,
    },
    resendContainer: {
      alignItems: 'center',
      gap: 8,
      marginTop: 20,
    },
    didntReceiveText: {
      fontSize: 14,
      color: theme.lightText || '#666666',
      fontWeight: '400',
    },
    resendText: {
      fontSize: 14,
      color: theme.secondery,
      fontWeight: '600',
    },
    resendTextDisabled: {
      color: '#999999',
    },
  });

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { getUniqueId } from 'react-native-device-info';
import { OtpInput, OtpInputRef } from 'react-native-otp-entry';
import { useSelector } from 'react-redux';
import { AppLogo } from '@/assets/svg/AuthSvg';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import type { TVerifyMobileOtpScreenProps } from '@/interface/navigation.type';
import type { themeType } from '@/interface/theme.type';
import { useSendMobileOtpMutation, useVerifyMobileOtpMutation } from '@/service/rtkQuery/endpoints/authEndpoints';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { getAuthErrorMessage, getOtpDeadlines, getOtpErrorKind } from '@/utils/mobileSignIn.utils';
import { completeSignIn, getOptionalPushToken, waitForGuestBootstrap } from '@/utils/signInSession.utils';

export default function VerifyMobileOtpScreen({ navigation, route }: TVerifyMobileOtpScreenProps) {
  const { mobile, referralCode } = route.params;
  const theme = useSelector((state: RootState) => state.ThemeManager.themeColor);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [deadlines, setDeadlines] = useState({ resendAt: route.params.resendAt, expiresAt: route.params.expiresAt });
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState('');
  const [codeDisabled, setCodeDisabled] = useState(false);
  const [dailyLimit, setDailyLimit] = useState(false);
  const [operation, setOperation] = useState<'verify' | 'resend'>();
  const busy = useRef(false);
  const otpInput = useRef<OtpInputRef>(null);
  const [sendOtp] = useSendMobileOtpMutation();
  const [verifyOtp] = useVerifyMobileOtpMutation();

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const secondsLeft = Math.max(0, Math.ceil((deadlines.resendAt - now) / 1000));
  const expired = now >= deadlines.expiresAt;

  const verify = async (code: string) => {
    if (busy.current || codeDisabled || Date.now() >= deadlines.expiresAt || !/^\d{6}$/.test(code)) return;
    busy.current = true;
    setOperation('verify');
    setError('');
    try {
      await waitForGuestBootstrap()?.catch(() => {});
      const [fcmToken, deviceId] = await Promise.all([
        getOptionalPushToken(),
        getUniqueId().catch(() => undefined),
      ]);
      if (!navigation.isFocused()) return;
      const response = await verifyOtp({
        mobile,
        code,
        fcmToken,
        deviceId,
        deviceType: Platform.OS === 'ios' ? 'ios' : 'android',
      }).unwrap();
      await completeSignIn(response, 'phone', navigation.isFocused);
    } catch (failure) {
      if (!navigation.isFocused()) return;
      const message = getAuthErrorMessage(failure, 'Could not verify OTP. Please try again.');
      const kind = getOtpErrorKind(message);
      otpInput.current?.clear();
      if (kind === 'restricted') {
        Alert.alert('Sign-in unavailable', message);
      } else {
        setError(kind === 'wrongCode' ? 'Wrong OTP. Try again.' : message);
        if (kind === 'deadCode') setCodeDisabled(true);
      }
    } finally {
      busy.current = false;
      setOperation(undefined);
    }
  };

  const resend = async () => {
    if (busy.current || dailyLimit || Date.now() < deadlines.resendAt) return;
    busy.current = true;
    setOperation('resend');
    setError('');
    try {
      const response = await sendOtp({ mobile, referralCode }).unwrap();
      if (!response.success || !response.data) throw new Error(response.message || 'Could not resend OTP.');
      if (!navigation.isFocused()) return;
      setNow(Date.now());
      setDeadlines(getOtpDeadlines(response.data));
      setCodeDisabled(false);
      otpInput.current?.clear();
    } catch (failure) {
      if (!navigation.isFocused()) return;
      const message = getAuthErrorMessage(failure, 'Could not resend OTP. Please try again.');
      const kind = getOtpErrorKind(message);
      if (kind === 'cooldown') {
        setDeadlines(current => ({ ...current, resendAt: Date.now() + 30000 }));
      }
      if (kind === 'dailyLimit' || kind === 'restricted') {
        if (kind === 'dailyLimit') setDailyLimit(true);
        Alert.alert('Could not resend OTP', message);
      }
      setError(message);
    } finally {
      busy.current = false;
      setOperation(undefined);
    }
  };

  return (
    <SafeAreaWrapper>
      <KeyboardAwareScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <AppLogo width={100} height={64} style={styles.logo} />
        <Text style={styles.title} accessibilityRole="header">Verify OTP</Text>
        <Text style={styles.description}>Enter the 6-digit code sent to +91 {'•••••••'}{mobile.slice(-3)}</Text>
        <OtpInput
          ref={otpInput}
          numberOfDigits={6}
          autoFocus
          blurOnFilled
          disabled={!!operation || expired || codeDisabled}
          type="numeric"
          focusColor={theme.secondery}
          onFilled={value => void verify(value)}
          textInputProps={{
            accessibilityLabel: 'Six-digit verification code',
            autoComplete: Platform.OS === 'android' ? 'sms-otp' : 'one-time-code',
            textContentType: 'oneTimeCode',
          }}
          theme={{ containerStyle: styles.otpRow, pinCodeContainerStyle: styles.otpCell, pinCodeTextStyle: styles.digit }}
        />
        {error || expired ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>{error || 'OTP expired. Request a new code.'}</Text>
        ) : null}
        {operation ? <ActivityIndicator style={styles.progress} color={theme.secondery} accessibilityLabel={operation === 'verify' ? 'Verifying code' : 'Sending code'} /> : null}
        <View style={styles.actions}>
          <Text style={styles.description}>Didn’t receive the code?</Text>
          {secondsLeft > 0 ? <Text style={styles.description}>Resend OTP ({secondsLeft} s)</Text> : (
            <Pressable accessibilityRole="button" disabled={!!operation || dailyLimit} onPress={() => void resend()}>
              <Text style={dailyLimit ? styles.description : styles.link}>Resend OTP</Text>
            </Pressable>
          )}
        </View>
        <Pressable style={styles.edit} accessibilityRole="button" disabled={!!operation} onPress={() => navigation.goBack()}>
          <Text style={styles.link}>Change mobile number</Text>
        </Pressable>
      </KeyboardAwareScrollView>
    </SafeAreaWrapper>
  );
}

const createStyles = (theme: themeType) => StyleSheet.create({
  content: { flexGrow: 1, padding: 20, paddingTop: 22 },
  logo: { alignSelf: 'center', marginBottom: 30 },
  title: { fontSize: 24, fontFamily: fontFamily.boldfont, color: theme.text, marginBottom: 14 },
  description: { fontSize: 14, color: theme.text, fontFamily: fontFamily.normalfont },
  otpRow: { marginTop: 16, gap: 6 },
  otpCell: { width: 'auto', flex: 1, minWidth: 0, height: 48, borderWidth: 0, borderRadius: 13, backgroundColor: theme.primaryLight },
  digit: { color: theme.text, fontSize: 17, fontFamily: fontFamily.semifont },
  error: { color: theme.red, marginTop: 8, fontSize: 13 },
  progress: { marginTop: 8 },
  actions: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  link: { color: theme.secondery, fontFamily: fontFamily.semifont },
  edit: { alignSelf: 'center', padding: 15 },
});

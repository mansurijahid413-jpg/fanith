import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { useSelector } from 'react-redux';
import { AppLogo, AppleIcon, GoogleIcon } from '@/assets/svg/AuthSvg';
import CustomButton from '@/components/buttons/CustomButton';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import type { TMainAuthScreenStackProps } from '@/interface/navigation.type';
import type { themeType } from '@/interface/theme.type';
import {
  useAppleSignInMutation,
  useGoogleSignInMutation,
  useSendMobileOtpMutation,
} from '@/service/rtkQuery/endpoints/authEndpoints';
import type { RootState } from '@/store';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';
import { fontFamily } from '@/utils/fontIcon.utils';
import { getAuthErrorMessage, getNationalMobile, getOtpDeadlines, getOtpErrorKind, isIndianMobile } from '@/utils/mobileSignIn.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { completeSignIn, ensureGuestSession, getOptionalPushToken, waitForGuestBootstrap } from '@/utils/signInSession.utils';

GoogleSignin.configure({
  webClientId: '66077901050-bpne4if7jtl53s38abk5ovdf65rpp3fb.apps.googleusercontent.com',
  offlineAccess: true,
});

type Operation = 'mobile' | 'google' | 'apple' | 'guest';

export default function MainAuthScreen({ navigation }: TMainAuthScreenStackProps) {
  const theme = useSelector((state: RootState) => state.ThemeManager.themeColor);
  const linkedReferral = useSelector((state: RootState) => state.ConfigManager.referralCode);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [mobile, setMobile] = useState('');
  const [referral, setReferral] = useState(linkedReferral ?? '');
  const [accepted, setAccepted] = useState(false);
  const [mobileError, setMobileError] = useState('');
  const [referralError, setReferralError] = useState('');
  const [operation, setOperation] = useState<Operation>();
  const busy = useRef(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [rateLimitedMobile, setRateLimitedMobile] = useState('');
  const [sendMobileOtp] = useSendMobileOtpMutation();
  const [googleSignIn] = useGoogleSignInMutation();
  const [appleSignIn] = useAppleSignInMutation();

  useEffect(() => {
    if (linkedReferral) {
      setReferral(linkedReferral);
      setReferralError('');
    }
  }, [linkedReferral]);

  useEffect(() => {
    if (!cooldownUntil) return;
    const timeout = setTimeout(() => setCooldownUntil(0), Math.max(0, cooldownUntil - Date.now()));
    return () => clearTimeout(timeout);
  }, [cooldownUntil]);

  const showApple = Platform.OS === 'ios' && appleAuth.isSupported;
  const canSend = accepted && isIndianMobile(mobile) && !cooldownUntil && mobile !== rateLimitedMobile;

  const run = async (method: Operation) => {
    if (busy.current || (method === 'mobile' && !canSend)) return;
    busy.current = true;
    setOperation(method);
    const referralCode = referral.trim() || undefined;

    try {
      if (method === 'mobile') {
        setMobileError('');
        setReferralError('');
        const response = await sendMobileOtp({ mobile, referralCode }).unwrap();
        if (!response.success || !response.data) throw new Error(response.message || 'Could not send OTP.');
        if (navigation.isFocused()) {
          const deadlines = getOtpDeadlines(response.data);
          setCooldownUntil(deadlines.resendAt);
          navigation.navigate('VerifyMobileOtpScreen', {
            mobile,
            referralCode,
            ...deadlines,
          });
        }
        return;
      }

      if (method === 'guest') {
        void FirebaseAnalytics.logEnterGuestMode('MainAuthScreen').catch(() => {});
        try {
          await ensureGuestSession();
        } catch {
          if (__DEV__) console.warn('[Auth] guest_bootstrap_failed');
        }
        if (navigation.isFocused()) navigateAndSimpleReset('MainStack');
        return;
      }

      if (method === 'google') {
        if (Platform.OS === 'android') await GoogleSignin.hasPlayServices();
        const result = await GoogleSignin.signIn();
        if (result.type === 'cancelled') return;
        const token = result.data?.idToken;
        if (!token) throw new Error('Google did not return a sign-in token.');
        await waitForGuestBootstrap()?.catch(() => {});
        const fcmToken = await getOptionalPushToken();
        if (!navigation.isFocused()) return;
        const response = await googleSignIn({ token, fcmToken: fcmToken ?? '', referralCode }).unwrap();
        await completeSignIn(response, method, navigation.isFocused);
        return;
      }

      const apple = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
      });
      const credentialState = await appleAuth.getCredentialStateForUser(apple.user);
      if (credentialState !== appleAuth.State.AUTHORIZED || !apple.identityToken) {
        throw new Error('Apple did not return an authorized sign-in token.');
      }
      await waitForGuestBootstrap()?.catch(() => {});
      const fcmToken = await getOptionalPushToken();
      if (!navigation.isFocused()) return;
      const response = await appleSignIn({
        token: apple.identityToken,
        fcmToken: fcmToken ?? '',
        deviceType: Platform.OS,
        referralCode,
      }).unwrap();
      await completeSignIn(response, method, navigation.isFocused);
    } catch (error) {
      if (!navigation.isFocused()) return;
      const code = (error as { code?: string })?.code;
      if (code === statusCodes.SIGN_IN_CANCELLED || code === appleAuth.Error.CANCELED) return;
      const message = getAuthErrorMessage(error, method === 'mobile' ? 'Could not send OTP. Try again.' : 'Could not sign in. Try again.');
      if (method === 'mobile') {
        const kind = getOtpErrorKind(message);
        if (kind === 'referral') {
          setReferralError(message);
          return;
        }
        if (kind === 'cooldown') {
          setCooldownUntil(Date.now() + 30000);
        }
        if (kind === 'dailyLimit') setRateLimitedMobile(mobile);
        if (kind === 'mobile' || kind === 'cooldown' || kind === 'other') {
          setMobileError(message);
          return;
        }
      }
      Alert.alert(method === 'mobile' ? 'Could not send OTP' : 'Sign-in unavailable', message);
    } finally {
      busy.current = false;
      setOperation(undefined);
    }
  };

  return (
    <SafeAreaWrapper>
      <KeyboardAwareScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <AppLogo width={112} height={68} style={styles.logo} />
        <Text accessibilityRole="header" style={styles.title}>Welcome to your own Stadium</Text>
        <Text style={styles.subtitle}>Where the fans are louder than the commentary</Text>

        <View style={styles.phoneRow}>
          <Text style={styles.prefix}>🇮🇳 +91</Text>
          <TextInput
            accessibilityLabel="Mobile number"
            value={mobile}
            onChangeText={value => {
              setMobile(getNationalMobile(value));
              setMobileError('');
              setCooldownUntil(0);
            }}
            keyboardType="number-pad"
            autoComplete="tel-national"
            placeholder="Enter mobile number"
            placeholderTextColor={theme.gray}
            editable={!operation}
            style={styles.phoneInput}
          />
        </View>
        {mobileError ? <Text accessibilityLiveRegion="polite" style={styles.error}>{mobileError}</Text> : null}
        <TextInput
          accessibilityLabel="Referral code, optional"
          value={referral}
          onChangeText={value => {
            setReferral(value);
            setReferralError('');
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="Referral code (optional)"
          placeholderTextColor={theme.gray}
          editable={!operation}
          style={styles.referralInput}
        />
        {referralError ? <Text accessibilityLiveRegion="polite" style={styles.error}>{referralError}</Text> : null}
        <View style={styles.consent}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityLabel="Accept Terms and Conditions and Privacy Policy"
            accessibilityState={{ checked: accepted }}
            disabled={!!operation}
            hitSlop={8}
            onPress={() => setAccepted(value => !value)}
            style={styles.checkbox}
          >
            {accepted ? <Text style={styles.check}>✓</Text> : null}
          </Pressable>
          <Text style={styles.legal}>
            I accept the{' '}
            <Text style={styles.link} accessibilityRole="link" onPress={() => navigation.navigate('CmsScreen', { type: 'TERMS_AND_CONDITIONS' })}>Terms & Conditions</Text>
            {' '}and{' '}
            <Text style={styles.link} accessibilityRole="link" onPress={() => navigation.navigate('CmsScreen', { type: 'PRIVACY_POLICY' })}>Privacy Policy</Text>
          </Text>
        </View>
        <CustomButton title="Continue" onPress={() => void run('mobile')} loading={operation === 'mobile'}
          disable={!canSend || !!operation} mainStyle={[styles.primary, !canSend && styles.disabled]} />
        <Text style={styles.divider}>OR</Text>
        <CustomButton title="Continue with Google" icon={<GoogleIcon />} onPress={() => void run('google')}
          loading={operation === 'google'} disable={!!operation} mainStyle={styles.provider} textStyle={styles.providerText} />
        {showApple ? (
          <CustomButton title="Continue with Apple" icon={<AppleIcon fill={theme.text} />} onPress={() => void run('apple')}
            loading={operation === 'apple'} disable={!!operation} mainStyle={styles.provider} textStyle={styles.providerText} />
        ) : null}
        <Text style={styles.divider}>OR</Text>
        <Pressable accessibilityRole="button" disabled={!!operation} onPress={() => void run('guest')} style={styles.guest}>
          <Text style={styles.link}>{operation === 'guest' ? 'Opening Hub…' : 'Continue as Guest'}</Text>
        </Pressable>
      </KeyboardAwareScrollView>
    </SafeAreaWrapper>
  );
}

const createStyles = (theme: themeType) => StyleSheet.create({
  content: { flexGrow: 1, padding: 20, paddingTop: 24, paddingBottom: 32 },
  logo: { alignSelf: 'center', marginBottom: 18 },
  title: { color: theme.text, fontFamily: fontFamily.boldfont, fontSize: 27, textAlign: 'center' },
  subtitle: { color: theme.gray, fontFamily: fontFamily.normalfont, textAlign: 'center', marginTop: 6, marginBottom: 30 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', minHeight: 50, borderRadius: 20, backgroundColor: theme.primaryLight, paddingHorizontal: 8 },
  prefix: { color: theme.text, backgroundColor: theme.primary, borderRadius: 16, padding: 9 },
  phoneInput: { flex: 1, minHeight: 50, paddingHorizontal: 12, color: theme.text, fontFamily: fontFamily.normalfont },
  referralInput: { backgroundColor: theme.primaryLight, borderRadius: 20, minHeight: 50, marginTop: 9, paddingHorizontal: 18, color: theme.text, fontFamily: fontFamily.normalfont },
  consent: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, marginHorizontal: 5 },
  checkbox: { width: 19, height: 19, borderWidth: 1, borderColor: theme.gray, borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  check: { color: theme.text, fontSize: 13 },
  legal: { flex: 1, color: theme.text, fontFamily: fontFamily.normalfont, fontSize: 12 },
  error: { color: theme.red, fontSize: 12, marginTop: 5, marginLeft: 8 },
  link: { color: theme.secondery, fontFamily: fontFamily.semifont, textDecorationLine: 'underline' },
  primary: { marginTop: 14, borderRadius: 20 },
  disabled: { opacity: 0.45 },
  provider: { backgroundColor: theme.primaryLight, borderRadius: 20, marginTop: 12 },
  providerText: { color: theme.text, fontFamily: fontFamily.semifont },
  divider: { textAlign: 'center', color: theme.gray, marginTop: 14 },
  guest: { alignSelf: 'center', padding: 14 },
});

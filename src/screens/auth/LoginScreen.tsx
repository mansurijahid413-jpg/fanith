import {
  ActivityIndicator,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { TLoginScreenStackProps } from '../../interface/navigation.type';
import { themeType } from '../../interface/theme.type';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import AuthWrapper from '../../components/layout/AuthWrapper';
import CustomTextInput from '../../components/input/CustomTextInput';
import CustomMobileNumberInput from '../../components/input/CustomMobileNumberInput';
import CustomButton from '../../components/buttons/CustomButton';
import { Formik } from 'formik';
import * as Yup from 'yup';
import {
  loginInitialValues,
} from '../../utils/form.utils';
import { fontFamily } from '../../utils/fontIcon.utils';
import { AppleIcon, GoogleIcon } from '../../assets/svg/AuthSvg';
import {
  useGoogleSignInMutation,
  useAppleSignInMutation,
  useLoginMutation,
  useSendLoginOtpMutation,
  useVerifyLoginOtpMutation,
} from '../../service/rtkQuery/endpoints/authEndpoints';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { setGuest, setProfilePhotoSkipped, setUserData } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { hideLoading, showLoading } from '@/store/ConfigSlice';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useToastMessage } from '@/hooks/useToastMessage';
import { getFCMToken } from '@/utils/notificationSrevice';
import { OtpInput } from 'react-native-otp-entry';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';
import { MetaEvents } from '@/utils/metaEvents';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId:
    '66077901050-bpne4if7jtl53s38abk5ovdf65rpp3fb.apps.googleusercontent.com',
  offlineAccess: true,
});

type TLoginMode = 'selection' | 'password' | 'otp';

const LoginScreen = ({ navigation }: TLoginScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { referralCode } = useSelector((state: RootState) => state.ConfigManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const dispatch = useDispatch();

  const [loginMode, setLoginMode] = useState<TLoginMode>('selection');
  const [loginMutation] = useLoginMutation();
  const [sendLoginOtp] = useSendLoginOtpMutation();
  const [verifyLoginOtp] = useVerifyLoginOtpMutation();
  const [googleSignIn, googleSignInRes] = useGoogleSignInMutation();
  const [appleSignIn, appleSignInRes] = useAppleSignInMutation();
  const { showError, showSuccess, showInfo } = useToastMessage();
  const normalizedReferralCode = referralCode?.trim() || undefined;

  // OTP Timer State
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (loginMode === 'otp' && timer > 0) {
      timerRef.current = setTimeout(() => {
        setTimer(timer - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [timer, loginMode]);

  const validationSchema = Yup.object().shape({
    identifier: Yup.string()
      .required('Username, phone or email is required')
      .test('is-valid-identifier', 'Please enter a valid username, email or phone', value => {
        if (!value) return false;
        // Basic check: at least 3 chars for username, or email format, or 6+ digits for phone
        return value.length >= 3;
      }),
    password: Yup.string().when('loginMode', {
      is: 'password',
      then: schema => schema.required('Password is required').min(6, 'Password must be at least 8 characters'),
      otherwise: schema => schema.notRequired(),
    }),
    otp: Yup.string().when('loginMode', {
      is: 'otp',
      then: schema => schema.required('OTP is required').length(6, 'OTP must be 6 digits'),
      otherwise: schema => schema.notRequired(),
    }),
  });

  const handleLogin = async (values: any, { setFieldError }: any) => {
    const fcmToken = await getFCMToken();
    const identifier = values.identifier.trim();

    try {
      dispatch(showLoading());
      if (loginMode === 'password') {
        const payload = {
          identifier: /[a-zA-Z]/.test(identifier) ? identifier.toLowerCase() : identifier,
          password: values.password,
          fcmToken: fcmToken || '',
        };

        console.log("payload------>", payload);

        const res = await loginMutation(payload).unwrap();
        if (res?.success && res?.data) {
          await handleLoginSuccess(res.data);
        }
      } else if (loginMode === 'otp') {
        const isPhone = isPhoneIdentifier(identifier);
        const finalIdentifier = isPhone ? ((values.countryCode || '+91') + identifier) : identifier.toLowerCase();
        console.log("opt=====>", finalIdentifier);
        const res = await verifyLoginOtp({
          identifier: finalIdentifier,
          code: values.otp,
        }).unwrap();
        if (res?.success && res?.data) {
          await handleLoginSuccess(res.data);
        }
      }
    } catch (error: any) {
      console.log('Login error:', error);
      const msg = error?.data?.message || 'Login failed';
      showError(msg);
      if (msg.toLowerCase().includes('password')) {
        setFieldError('password', msg);
      } else if (msg.toLowerCase().includes('otp') || msg.toLowerCase().includes('code')) {
        setFieldError('otp', msg);
      } else {
        setFieldError('identifier', msg);
      }
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleLoginSuccess = async (data: any) => {
    dispatch(setUserData(data));
    dispatch(setProfilePhotoSkipped(true));
    await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, data?.accessToken);

    // Analytics — distinguish the exact login method
    if (loginMode === 'password') {
      FirebaseAnalytics.logLogin('password');
      FirebaseAnalytics.logLoginByPassword();
      if (data?.user?.email) {
        FirebaseAnalytics.logLoginByEmail();
      } else if (data?.user?.mobile) {
        FirebaseAnalytics.logLoginByPhone();
      }
    } else if (loginMode === 'otp') {
      FirebaseAnalytics.logLogin('otp');
      FirebaseAnalytics.logLoginByPhone();
    } else {
      FirebaseAnalytics.logLogin('unknown');
    }

    navigateAndSimpleReset('MainStack');
  };

  const handleRegistrationEvent = (data: any) => {
    if (data?.user?.isOnboarded === false && data?.user?.onboardingStep === 0) {
      MetaEvents.logRegistration();
    }
  };

  const handleSendOtp = async (values: any, setFieldValue: any) => {
    const identifier = values.identifier.trim();
    if (!identifier) return;

    const isPhone = isPhoneIdentifier(identifier);
    const finalIdentifier = isPhone ? ((values.countryCode || '+91') + identifier) : identifier.toLowerCase();

    console.log("finalIdentifier====>", finalIdentifier);

    try {
      dispatch(showLoading());
      const res = await sendLoginOtp({ identifier: finalIdentifier }).unwrap();
      console.log("res---->", res);

      if (res?.success) {
        showSuccess('OTP sent successfully');
        setLoginMode('otp');
        setTimer(30);
        setCanResend(false);
      }
    } catch (error: any) {
      console.log("error---->", error);
      showError(error?.data?.message || 'Failed to send OTP');
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;
      if (!idToken) {
        showError('Failed to get authentication token');
        return;
      }
      const fcmToken = await getFCMToken();
      const payload = {
        token: idToken,
        fcmToken: fcmToken || '',
        referralCode: normalizedReferralCode,
      };
      const res = await googleSignIn(payload).unwrap();

      if (res?.success && res?.data) {
        dispatch(setUserData(res?.data));
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
        dispatch(setGuest(false));
        // This is a LOGIN flow: fire login events
        FirebaseAnalytics.logLogin('google');
        FirebaseAnalytics.logLoginBySocial('google');
        FirebaseAnalytics.logLoginByGoogle();
        showSuccess(res?.message || 'Successfully signed in with Google');
        handleRegistrationEvent(res?.data);

        // NOTE: Backend now auto-generates username — no SetUsernameScreen needed.
        // To re-enable the username/onboarding flow, uncomment the block below:
        // if (!res?.data?.user?.username || res?.data?.user?.username.trim() === '') {
        //   (navigation as any).navigate('SetUsernameScreen');
        // } else if (res?.data?.user?.isOnboarded === false && res?.data?.user?.onboardingStep === 0) {
        //   (navigation as any).navigate('UpdateProfilePhotoScreen', { userId: res?.data?.user?.id, profilePhoto: res?.data?.user?.profilePhoto });
        // } else if (res?.data?.user?.onboardingStep === 1) {
        //   (navigation as any).navigate('TeamSelectionScreen');
        // } else {
        //   navigateAndSimpleReset('MainStack');
        // }

        navigateAndSimpleReset('MainStack');
      }
    } catch (error: any) {
      console.log('Google Sign-In error:', error);
      if (error.code === 'SIGN_IN_CANCELLED') showInfo('Sign in was cancelled');
      else showError(error?.data?.message || 'Failed to sign in with Google');
    }
  };

  const handleAppleLogin = async () => {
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
          // This is a LOGIN flow: fire login events
          FirebaseAnalytics.logLogin('apple');
          FirebaseAnalytics.logLoginBySocial('apple');
          FirebaseAnalytics.logLoginByApple();
          showSuccess(res?.message || 'Successfully signed in with Apple');
          handleRegistrationEvent(res?.data);

          // NOTE: Backend now auto-generates username — no SetUsernameScreen needed.
          // To re-enable the username/onboarding flow, uncomment the block below:
          // if (!res?.data?.user?.username || res?.data?.user?.username.trim() === '') {
          //   (navigation as any).navigate('SetUsernameScreen');
          // } else if (res?.data?.user?.isOnboarded === false && res?.data?.user?.onboardingStep === 0) {
          //   (navigation as any).navigate('UpdateProfilePhotoScreen', { userId: res?.data?.user?.id, profilePhoto: res?.data?.user?.profilePhoto });
          // } else if (res?.data?.user?.onboardingStep === 1) {
          //   (navigation as any).navigate('TeamSelectionScreen');
          // } else {
          //   navigateAndSimpleReset('MainStack');
          // }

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

  const handleResendOtp = (values: any) => {
    if (!canResend) return;
    handleSendOtp(values, () => { });
  };

  // Helper to determine if the identifier is a phone number
  const isPhoneIdentifier = (identifier: string) => {
    // Switch to phone input if it's between 8 and 10 digits
    return identifier.length >= 10 && identifier.length <= 10 && /^\d+$/.test(identifier);
  };

  const isEmailIdentifier = (identifier: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
  };

  return (
    <AuthWrapper
      title="Resume the Roar"
      subtitle="Don't just watch. Get back in the conversation."
      topSectionStyle={{ rowGap: 10 }}
      showBack={true}
      onBack={() => {
        if (loginMode !== 'selection') {
          setLoginMode('selection');
        } else {
          navigation.goBack();
        }
      }}
    >
      <View style={styles.container}>
        <Formik
          initialValues={{ ...loginInitialValues, otp: '', formattedPhoneNumber: '', countryCode: '+91', loginMode: 'selection' }}
          enableReinitialize={true}
          validationSchema={validationSchema}
          onSubmit={handleLogin}
        >
          {({ handleChange, handleSubmit, values, errors, touched, setFieldValue, setFieldError }) => {
            const isPhone = isPhoneIdentifier(values.identifier);

            return (
              <KeyboardAwareScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
              >
                {/* Identifier Input */}
                <View style={styles.inputSection}>
                  {isPhone ? (
                    <CustomMobileNumberInput
                      label="Username, phone or email"
                      placeholder="00000 00000"
                      value={values.identifier}
                      autoFocus
                      onChangeText={text => {
                        setFieldValue('identifier', text);
                        if (!isPhoneIdentifier(text)) {
                          setFieldValue('formattedPhoneNumber', '');
                        }
                      }}
                      onChangeFormattedText={text => setFieldValue('formattedPhoneNumber', text)}
                      errorMsg={touched.identifier ? (errors.identifier as string) : ''}
                      isRequired
                    />
                  ) : (
                    <CustomTextInput
                      label="Username, phone or email"
                      placeholder="Enter username, phone or email"
                      value={values.identifier}
                      autoFocus
                      onChangeText={text => {
                        const trimmed = text.trim();
                        setFieldValue('identifier', trimmed);
                        if (!isPhoneIdentifier(trimmed)) {
                          setFieldValue('formattedPhoneNumber', '');
                        }
                      }}
                      keyboardType="email-address"
                      errorMsg={touched.identifier ? (errors.identifier as string) : ''}
                      isRequired
                    />
                  )
                  }
                  {loginMode !== 'otp' && (
                    <Pressable
                      onPress={() =>
                        (navigation as any).navigate('ForgotPassOrUserNameScreen', {
                          type: 'username',
                        })
                      }
                      style={styles.forgotUsernameButton}
                    >
                      <Text style={styles.forgotLinkText}>Forgot Username?</Text>
                    </Pressable>
                  )}
                </View>

                {/* Password Mode UI */}
                {loginMode === 'password' && (
                  <View style={styles.modeTransitionContainer}>
                    <CustomTextInput
                      label="Password"
                      placeholder="Enter your password"
                      value={values.password}
                      onChangeText={handleChange('password')}
                      mode="password"
                      errorMsg={touched.password ? (errors.password as string) : ''}
                      isRequired
                    />
                    <Pressable
                      onPress={() =>
                        (navigation as any).navigate('ForgotPassOrUserNameScreen', {
                          type: 'password',
                        })
                      }
                      style={styles.forgotPasswordButton}
                    >
                      <Text style={styles.forgotLinkText}>Forgot Password?</Text>
                    </Pressable>

                    <CustomButton
                      title="Log In"
                      onPress={() => {
                        setFieldValue('loginMode', 'password');
                        handleSubmit();
                      }}
                      mainStyle={styles.mainActionButton}
                    />
                  </View>
                )}

                {/* OTP Mode UI */}
                {loginMode === 'otp' && (
                  <View style={styles.modeTransitionContainer}>
                    <Text style={styles.otpLabel}>Enter 6-digit code</Text>
                    <OtpInput
                      numberOfDigits={6}
                      focusColor={themeColor.secondery}
                      focusStickBlinkingDuration={500}
                      onTextChange={text => setFieldValue('otp', text)}
                      theme={{
                        containerStyle: styles.otpContainer,
                        pinCodeContainerStyle: styles.pinCodeContainer,
                        pinCodeTextStyle: styles.pinCodeText,
                        focusStickStyle: styles.focusStick,
                        focusedPinCodeContainerStyle: styles.focusedPinCodeContainer,
                      }}
                    />
                    <View style={styles.otpFooter}>
                      {/* <TouchableOpacity onPress={() => showError('Call feature coming soon')}>
                        <Text style={styles.otpFooterLink}>Call me instead</Text>
                      </TouchableOpacity> */}
                      <TouchableOpacity
                        onPress={() => handleResendOtp(values)}
                        disabled={!canResend}
                      >
                        <Text style={[styles.otpFooterLink, !canResend && styles.disabledText]}>
                          Resend OTP {!canResend && `(${timer} s)`}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <CustomButton
                      title="Verify & Log In"
                      onPress={() => {
                        setFieldValue('loginMode', 'otp');
                        handleSubmit();
                      }}
                      mainStyle={styles.mainActionButton}
                    />
                  </View>
                )}

                {/* Initial Selection Mode Buttons */}
                {loginMode === 'selection' && (
                  <View style={styles.selectionContainer}>
                    <CustomButton
                      title="Log In with OTP"
                      onPress={() => {
                        if (!values.identifier) {
                          setFieldError('identifier', 'Please enter identifier first');
                          return;
                        }
                        const isPhone = isPhoneIdentifier(values.identifier);
                        const isEmail = isEmailIdentifier(values.identifier);

                        if (!isPhone && !isEmail) {
                          showInfo('Please use password login for username');
                          return;
                        }
                        // Track: user chose OTP login method
                        FirebaseAnalytics.logButtonTap('login_with_otp_btn', 'LoginScreen');
                        handleSendOtp(values, setFieldValue);
                      }}
                      mainStyle={[
                        styles.selectionButton,
                        values.identifier.length > 0 &&
                        !isPhoneIdentifier(values.identifier) &&
                        !isEmailIdentifier(values.identifier) && {
                          backgroundColor: themeColor.primaryLight,
                          opacity: 0.6,
                        },
                      ]}
                      textStyle={values.identifier.length > 0 &&
                        !isPhoneIdentifier(values.identifier) &&
                        !isEmailIdentifier(values.identifier) ? {
                        color: themeColor.lightBlack,
                        opacity: 0.6,
                      } : {
                        color: themeColor.white,
                      }
                      }
                    />

                    <View style={styles.orDivider}>
                      <View style={styles.dividerLine} />
                      <Text style={styles.orText}>OR</Text>
                      <View style={styles.dividerLine} />
                    </View>

                    <CustomButton
                      title="Log In with Password"
                      onPress={() => {
                        if (!values.identifier) {
                          setFieldError('identifier', 'Please enter identifier first');
                          return;
                        }
                        // Track: user chose password login method
                        FirebaseAnalytics.logButtonTap('login_with_password_btn', 'LoginScreen');
                        setLoginMode('password');
                      }}
                      mainStyle={styles.selectionButton}
                    />
                  </View>
                )}

                {/* Account Footer */}
                <View style={styles.signUpContainer}>
                  <Text style={styles.signUpText}>Don't have an account? </Text>
                  <Pressable onPress={() => (navigation as any).replace('SignUpScreen')}>
                    <Text style={styles.signUpLink}>Sign Up</Text>
                  </Pressable>
                </View>

                {/* Social Login Section */}
                <View style={styles.socialSection}>
                  <View style={styles.dividerContainer}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>or continue with</Text>
                    <View style={styles.dividerLine} />
                  </View>

                  <View style={styles.socialIconsRow}>
                    <TouchableOpacity
                      style={[styles.socialIconWrapper, { backgroundColor: themeColor.primaryLight }]}
                      onPress={handleGoogleLogin}
                      disabled={googleSignInRes.isLoading}
                    >
                      {googleSignInRes.isLoading || appleSignInRes?.isLoading ? (
                        <ActivityIndicator size="small" color={themeColor.secondery} />
                      ) : (
                        <GoogleIcon />
                      )}
                    </TouchableOpacity>

                    {Platform.OS === 'ios' && (
                      <TouchableOpacity
                        style={[styles.socialIconWrapper, { backgroundColor: themeColor.primaryLight }]}
                        onPress={handleAppleLogin}
                        disabled={appleSignInRes?.isLoading || googleSignInRes.isLoading}
                      >
                        {appleSignInRes?.isLoading ? (
                          <ActivityIndicator size="small" color={themeColor.secondery} />
                        ) : (
                          <AppleIcon fill={themeColor.text} />
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </KeyboardAwareScrollView>
            );
          }}
        </Formik>
      </View>
    </AuthWrapper>
  );
};

export default LoginScreen;

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: s(20),
      flex: 1,
      marginTop: vs(25)
    },
    scrollContainer: {
      paddingBottom: vs(40),
    },
    inputSection: {
      marginBottom: vs(10),
    },
    forgotUsernameButton: {
      alignSelf: 'flex-end',
      marginTop: vs(8),
    },
    forgotPasswordButton: {
      alignSelf: 'flex-end',
      marginTop: vs(8),
      marginBottom: vs(15),
    },
    forgotLinkText: {
      color: theme.secondery,
      fontFamily: fontFamily.semifont,
      fontSize: ms(13),
      textDecorationLine: 'underline',
    },
    selectionContainer: {
      marginTop: vs(20),
    },
    selectionButton: {
      backgroundColor: theme.secondery,
      borderRadius: s(20),
      height: vs(50),
      marginTop: vs(0)
    },
    orDivider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: vs(10),
    },
    orText: {
      marginHorizontal: s(10),
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(14),
    },
    modeTransitionContainer: {
      marginTop: vs(10),
    },
    mainActionButton: {
      backgroundColor: theme.secondery,
      borderRadius: s(20),
      marginTop: vs(20),
      height: vs(56),
    },
    otpLabel: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
      marginBottom: vs(15),
      marginLeft: 5,
    },
    otpContainer: {
      marginBottom: vs(10),
      justifyContent: 'space-between',
    },
    pinCodeContainer: {
      width: '14%',
      height: vs(50),
      borderRadius: s(12),
      borderWidth: 0,
      backgroundColor: theme.primaryLight,
    },
    focusedPinCodeContainer: {
      borderWidth: 1,
      borderColor: theme.secondery,
    },
    pinCodeText: {
      fontSize: ms(20),
      fontFamily: fontFamily.boldfont,
      color: theme.text,
    },
    focusStick: {
      backgroundColor: theme.secondery,
    },
    otpFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: vs(10),
    },
    otpFooterLink: {
      color: theme.secondery,
      fontFamily: fontFamily.semifont,
      fontSize: ms(13),
      textDecorationLine: 'underline',
    },
    disabledText: {
      color: theme.gray,
    },
    dividerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: vs(25),
    },
    dividerLine: {
      flex: 1,
      height: vs(1),
      backgroundColor: theme.primaryLight,
    },
    dividerText: {
      marginHorizontal: s(15),
      color: theme.gray,
      fontFamily: fontFamily.normalfont,
      fontSize: ms(13),
    },
    socialSection: {
      marginTop: vs(10),
    },
    socialIconsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 20,
    },
    socialIconWrapper: {
      width: s(56),
      height: vs(56),
      borderRadius: s(16),
      alignItems: 'center',
      justifyContent: 'center',
    },
    signUpContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: vs(30),
    },
    signUpText: {
      color: theme.text,
      fontFamily: fontFamily.normalfont,
      fontSize: ms(14),
    },
    signUpLink: {
      color: theme.secondery,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(14),
    },
  });

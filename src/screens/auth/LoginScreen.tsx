import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useMemo } from 'react';
import { TLoginScreenStackProps } from '../../interface/navigation.type';
import { themeType } from '../../interface/theme.type';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import AuthWrapper from '../../components/layout/AuthWrapper';
import CustomTextInput from '../../components/input/CustomTextInput';
import CustomButton from '../../components/buttons/CustomButton';
import { Formik } from 'formik';
import {
  loginValidationSchema,
  loginInitialValues,
} from '../../utils/form.utils';
import { fontFamily } from '../../utils/fontIcon.utils';
import { AppleIcon, GoogleIcon, MicrosoftIcon } from '../../assets/svg/AuthSvg';
import { useGoogleSignInMutation, useLoginMutation } from '../../service/rtkQuery/endpoints/authEndpoints';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { setGuest, setProfilePhotoSkipped, setUserData } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { hideLoading, showLoading } from '@/store/ConfigSlice';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useToastMessage } from '@/hooks/useToastMessage';
import { getFCMToken } from '@/utils/notificationSrevice';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId:
    '66077901050-bpne4if7jtl53s38abk5ovdf65rpp3fb.apps.googleusercontent.com',
  offlineAccess: true,
});

const LoginScreen = ({ navigation }: TLoginScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const dispatch = useDispatch();
  const [loginMutation, loginres] = useLoginMutation();
  const [googleSignIn, googleSignInRes] = useGoogleSignInMutation();
  const { showError, showSuccess, showInfo } = useToastMessage();

  const handleLogin = async (
    values: typeof loginInitialValues,
    { setFieldError }: any,
  ) => {
    const fcmToken = await getFCMToken();
    const payload = {
      identifier: /[a-zA-Z]/.test(values.identifier)
        ? values.identifier.toLocaleLowerCase()
        : values.identifier,
      password: values.password,
      fcmToken: fcmToken || '',
    };

    try {
      dispatch(showLoading());
      const res = await loginMutation(payload).unwrap();
      if (res?.success && res?.data) {
        dispatch(setUserData(res?.data));
        dispatch(setProfilePhotoSkipped(true));
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
        navigateAndSimpleReset('MainStack');
      }
    } catch (error: any) {
      console.log('Login API error:', error);

      const msg = error?.data?.message?.toLowerCase() || '';

      if (
        msg.includes('email') ||
        msg.includes('username') ||
        msg.includes('user') ||
        msg.includes('account') ||
        msg.includes('not found')
      ) {
        setFieldError('identifier', error?.data?.message);
        return;
      }
      if (msg.includes('password') || msg.includes('incorrect')) {
        setFieldError('password', error?.data?.message);
        return;
      }

      setFieldError('identifier', error?.data?.message || 'Login failed');
      showError(error?.data?.message || 'Login failed');
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleGoogleLogin = async () => {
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
      };

      console.log('Google Sign-In payload:', payload);

      const res = await googleSignIn(payload).unwrap();

      console.log('ress--------g', res);

      if (res?.success && res?.data) {
        dispatch(setUserData(res?.data));
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
        dispatch(setGuest(false));
        showSuccess(res?.message || 'Successfully signed in with Google');

        // Check if username is null or empty
        if (!res?.data?.user?.username || res?.data?.user?.username.trim() === '') {
          navigation.navigate('SetUsernameScreen');
        } else if (
          res?.data?.user?.isOnboarded === false &&
          res?.data?.user?.onboardingStep === 0
        ) {
          navigation.navigate('UpdateProfilePhotoScreen', {
            userId: res?.data?.user?.id,
            profilePhoto: res?.data?.user?.profilePhoto,
          });
        } else if (res?.data?.user?.onboardingStep === 1) {
          navigation.navigate('TeamSelectionScreen');
        } else {
          navigateAndSimpleReset('MainStack');
        }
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

  const handleForgotPassword = () => {
    console.log('Forgot Password Pressed');
  };

  const handleSignUp = () => {
    navigation.replace('SignUpScreen');
  };
  const handleOtpLogin = () => {
    navigation.navigate('LoginWithOtp');
  };

  return (
    <AuthWrapper
      title="Resume the Roar"
      subtitle="Don't just watch. Get back in the conversation"
      onBack={() => navigation.goBack()}
    >
      <View style={styles.container}>
        <Formik
          initialValues={loginInitialValues}
          validationSchema={loginValidationSchema}
          onSubmit={(values, helpers) => handleLogin(values, helpers)}
        >
          {({ handleChange, handleSubmit, values, errors, touched }) => (
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContainer}
            >
              <CustomTextInput
                label="Email"
                placeholder="Enter username, phone or email"
                value={values.identifier}
                onChangeText={text => handleChange('identifier')(text.trim())}
                keyboardType="email-address"
                errorMsg={touched.identifier ? errors.identifier : ''}
                isRequired
                style={styles.inputWrapper}
              />

              <CustomTextInput
                label="Password"
                placeholder="Enter your password"
                value={values.password}
                onChangeText={handleChange('password')}
                mode="password"
                errorMsg={touched.password ? errors.password : ''}
                isRequired
                style={styles.inputWrapper}
              />

              <View style={styles.forgotCredentialsContainer}>
                <Pressable
                  onPress={() =>
                    navigation.navigate('ForgotPassOrUserNameScreen', {
                      type: 'username',
                    })
                  }
                  style={styles.forgotPasswordButton}
                >
                  <Text style={styles.forgotPasswordText}>
                    Forgot Username?
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    navigation.navigate('ForgotPassOrUserNameScreen', {
                      type: 'password',
                    })
                  }
                  style={styles.forgotPasswordButton}
                >
                  <Text style={styles.forgotPasswordText}>
                    Forgot Password?
                  </Text>
                </Pressable>
              </View>

              <Pressable style={styles.otpButton} onPress={handleOtpLogin}>
                <Text style={styles.otpButtonText}>or log in with OTP</Text>
              </Pressable>

              {/* Login Button */}
              <CustomButton
                title="Log In"
                onPress={() => handleSubmit()}
                mainStyle={{
                  backgroundColor: themeColor.secondery,
                  borderRadius: 20,
                  marginTop: 10,
                }}
              // loading={loginres.isLoading}
              />

              {/* Sign Up Link */}
              <View style={styles.signUpContainer}>
                <Text style={styles.signUpText}>Don't have an account? </Text>
                <Pressable onPress={handleSignUp}>
                  <Text style={styles.signUpLink}>Sign Up</Text>
                </Pressable>
              </View>

              {/* Divider */}
              <View style={styles.dividerContainer}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Or continue with</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social Login Buttons */}
              <View style={styles.socialLoginContainer}>
                <View style={styles.socialIconsRow}>
                  <TouchableOpacity
                    style={[
                      styles.socialIconWrapper,
                      { backgroundColor: themeColor.primaryLight },
                    ]}
                    onPress={handleGoogleLogin}
                    disabled={googleSignInRes.isLoading}
                  >
                    {googleSignInRes.isLoading ? (
                      <ActivityIndicator
                        size="small"
                        color={themeColor.secondery}
                      />
                    ) : (
                      <GoogleIcon />
                    )}
                  </TouchableOpacity>

                  {Platform.OS === 'ios' && (
                    <TouchableOpacity
                      style={[
                        styles.socialIconWrapper,
                        { backgroundColor: themeColor.primaryLight },
                      ]}
                      onPress={() => { }}
                    >
                      <AppleIcon fill={themeColor.text} />
                    </TouchableOpacity>
                  )}

                  {/* <TouchableOpacity
                    style={[
                      styles.socialIconWrapper,
                      { backgroundColor: themeColor.primaryLight },
                    ]}
                    onPress={() => {}}
                  >
                    <MicrosoftIcon />
                  </TouchableOpacity> */}
                </View>
              </View>
            </KeyboardAwareScrollView>
          )}
        </Formik>
      </View>
    </AuthWrapper>
  );
};

export default LoginScreen;

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 15,
      flex: 1,
    },
    scrollContainer: {
      paddingBottom: 30,
    },
    inputWrapper: {
      marginBottom: 16,
    },
    forgotPasswordButton: {
      alignSelf: 'flex-end',
      marginBottom: 10,
      marginTop: -10,
    },
    forgotPasswordText: {
      color: theme.secondery,
      fontFamily: fontFamily.semifont,
      fontSize: 13,
      textDecorationLine: 'underline',
    },
    dividerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 25,
      marginBottom: 20,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.borderColor || '#E0E0E0',
    },
    dividerText: {
      marginHorizontal: 15,
      color: theme.gray,
      fontFamily: fontFamily.normalfont,
      fontSize: 13,
    },
    socialLoginContainer: {
      marginBottom: 20,
    },
    signUpContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: '15%',
    },
    signUpText: {
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 14,
      fontWeight: 'bold',
    },
    signUpLink: {
      color: theme.secondery,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      textDecorationLine: 'underline',
    },
    socialBtn: {
      backgroundColor: theme.primaryLight,
      marginTop: 15,
      borderRadius: 20,
    },
    socialIconWrapper: {
      width: 50,
      height: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: 10,
    },
    socialIconsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-evenly',
      marginTop: 20,
    },
    forgotCredentialsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 10,
    },
    otpButton: {
      marginVertical: 15,
    },
    otpButtonText: {
      color: theme.lightBlack,
      fontFamily: fontFamily.semifont,
      fontSize: 16,
      textDecorationLine: 'underline',
      textAlign: 'center',
      fontWeight: 'bold',
    },
  });

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { themeType } from '../../interface/theme.type';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import AuthWrapper from '../../components/layout/AuthWrapper';
import CustomTextInput from '../../components/input/CustomTextInput';
import CustomMobileNumberInput from '../../components/input/CustomMobileNumberInput';
import CustomButton from '../../components/buttons/CustomButton';
import { Formik } from 'formik';
import {
  loginOtpValidationSchema,
  loginOtpInitialValues,
} from '../../utils/form.utils';
import { fontFamily } from '../../utils/fontIcon.utils';
import { useSendLoginOtpMutation } from '../../service/rtkQuery/endpoints/authEndpoints';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { hideLoading, showLoading } from '@/store/ConfigSlice';
import { useToastMessage } from '@/hooks/useToastMessage';
import { TLoginWithOtpStackProps } from '../../interface/navigation.type';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const LoginWithOtpScreen = ({ navigation }: TLoginWithOtpStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const dispatch = useDispatch();
  const [useEmail, setUseEmail] = useState(true);
  const [apiError, setApiError] = useState<string>('');
  const [sendLoginOtp, { isLoading }] = useSendLoginOtpMutation();
  const { showError } = useToastMessage();

  const handleContinue = async (
    values: typeof loginOtpInitialValues,
    { setFieldError }: any,
  ) => {
    setApiError('');

    let identifier = '';
    if (values.email && !values.phoneNumber) {
      identifier = values.email.trim().toLowerCase();
    } else if (values.phoneNumber && !values.email) {
      identifier = values.countryCode + values.phoneNumber;
    }

    if (!identifier) {
      setFieldError(useEmail ? 'email' : 'phoneNumber', 'Email or phone number is required');
      return;
    }

    try {
      dispatch(showLoading());
      const response = await sendLoginOtp({ identifier }).unwrap();

      if (response?.success) {
        navigation.navigate('VerifyOtpSCreen', { identifier, type: 'login' });
      } else {
        showError(response?.message || 'Failed to send OTP');
      }
    } catch (error: any) {
      console.log('Send login OTP error:', error);
      const msg = error?.data?.message || '';

      if (
        msg.toLowerCase().includes('email') ||
        msg.toLowerCase().includes('phone') ||
        msg.toLowerCase().includes('not found')
      ) {
        setFieldError(useEmail ? 'email' : 'phoneNumber', msg);
      } else {
        setApiError(msg || 'Failed to send OTP');
        showError(msg || 'Failed to send OTP');
      }
    } finally {
      dispatch(hideLoading());
    }
  };

  return (
    <AuthWrapper
      title="Log in with OTP"
      subtitle="Enter your email or phone number to receive a verification code"
      onBack={() => navigation.goBack()}
    >
      <View style={styles.container}>
        <Formik
          initialValues={loginOtpInitialValues}
          validationSchema={loginOtpValidationSchema}
          onSubmit={(values, helpers) => handleContinue(values, helpers)}
        >
          {({
            handleChange,
            handleSubmit,
            values,
            errors,
            touched,
            setFieldValue,
          }) => (
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContainer}
            >
              {useEmail ? (
                <>
                  <CustomTextInput
                    label="Email"
                    placeholder="johnsmith@gmail.com"
                    value={values.email}
                    onChangeText={text => {
                      handleChange('email')(text);
                      setApiError('');
                    }}
                    keyboardType="email-address"
                    errorMsg={touched.email ? errors.email : ''}
                  />

                  <Pressable
                    onPress={() => {
                      setUseEmail(false);
                      setFieldValue('email', '');
                      setApiError('');
                    }}
                    style={styles.toggleButton}
                  >
                    <Text style={styles.toggleText}>Use phone number</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <CustomMobileNumberInput
                    label="Phone Number"
                    placeholder="00000 00000"
                    value={values.phoneNumber}
                    onChangeText={handleChange('phoneNumber')}
                    errorMsg={touched.phoneNumber ? errors.phoneNumber : ''}
                  />

                  <Pressable
                    onPress={() => {
                      setUseEmail(true);
                      setFieldValue('phoneNumber', '');
                      setApiError('');
                    }}
                    style={[styles.toggleButton, { marginTop: vs(5) }]}
                  >
                    <Text style={styles.toggleText}>Use email instead</Text>
                  </Pressable>
                </>
              )}

              {apiError ? (
                <Text style={styles.apiError}>{apiError}</Text>
              ) : null}

              <CustomButton
                title="Continue"
                onPress={() => handleSubmit()}
                mainStyle={{
                  backgroundColor: themeColor.secondery,
                  borderRadius: s(20),
                  marginTop: vs(20),
                }}
                // loading={isLoading}
              />
            </KeyboardAwareScrollView>
          )}
        </Formik>
      </View>
    </AuthWrapper>
  );
};

export default LoginWithOtpScreen;

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: s(15),
      marginTop: vs(10),
      flex: 1,
    },
    scrollContainer: {
      paddingBottom: vs(30),
    },
    toggleButton: {
      alignSelf: 'flex-end',
      marginBottom: vs(20),
    },
    toggleText: {
      color: theme.secondery,
      fontFamily: fontFamily.semifont,
      fontSize: ms(13),
      textDecorationLine: 'underline',
    },
    apiError: {
      color: theme.secondery,
      fontFamily: fontFamily.normalfont,
      fontSize: ms(13),
      marginTop: vs(4),
    },
  });

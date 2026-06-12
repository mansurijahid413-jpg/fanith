import { StyleSheet, Text, View, ScrollView } from 'react-native';
import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import AuthWrapper from '../../components/layout/AuthWrapper';
import CustomButton from '../../components/buttons/CustomButton';
import { themeType } from '../../interface/theme.type';
import { TSetPasswordScreenStackProps } from '../../interface/navigation.type';
import CustomTextInput from '../../components/input/CustomTextInput';
import { useResetPasswordMutation, useSetPasswordMutation } from '../../service/rtkQuery/endpoints/authEndpoints';
import { setProfilePhotoSkipped, setUserData } from '../../store/AuthSlice';
import { ASYNC_KEYS } from '../../utils/content.utils';
import { setAsyncStorage } from '../../utils/helper.utils';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { useToastMessage } from '@/hooks/useToastMessage';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

const SetPasswordScreen = ({
  route,
  navigation,
}: TSetPasswordScreenStackProps) => {
  const { userId, isForgot, verificationToken } = route.params || {};
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [passwordset, { isLoading }] = useSetPasswordMutation();
  const [resetPassword, { isLoading: resetLoading }] = useResetPasswordMutation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const { showError, showSuccess, showInfo, showToast } = useToastMessage();





  const passwordSet = async () => {
    const payload: any = {
      userId: userId || '',
      password: password || '',
      confirmPassword: confirmPassword || '',
      verificationToken: verificationToken || '',
    };
    if (password !== confirmPassword) {
      showToast('Password does not match', {
        type: 'danger',
        placement: 'top',
        animationType: 'zoom-in'
      });
      return;
    }
    try {
      console.log("payload----->", payload);

      const response = await passwordset(payload).unwrap();
      console.log('response -----', response);

      if (response?.success === true && response?.data) {
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, response?.data?.accessToken);
        dispatch(setUserData(response?.data));
        FirebaseAnalytics.logRegistrationStep('password_set');

        // Don't navigate manually - let Application.tsx handle navigation based on onboardingStep
        // This prevents double navigation
      }
    } catch (error) {
      console.log("error in set Password", error);

    }
  };

  const resetPasswordHandler = async () => {
    const payload: any = {
      userId: userId || '',
      password: password || '',
      confirmPassword: confirmPassword || '',
      verificationToken: verificationToken || '',
    };
    if (password !== confirmPassword) {
      showError('Password does not match');
      return;
    }
    console.log("payload", payload);

    try {
      const response = await resetPassword(payload).unwrap();
      console.log('response -----', response);

      if (response?.success === true && response?.data) {
        await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, response?.data?.accessToken);
        dispatch(setUserData(response?.data));
        FirebaseAnalytics.logRegistrationStep('password_reset');

        // If user has profile photo, they're already onboarded - navigate to MainStack
        // Otherwise, let Application.tsx handle navigation based on onboardingStep
        if (response?.data?.user?.profilePhoto) {
          dispatch(setProfilePhotoSkipped(true));
          navigateAndSimpleReset('MainStack');
        }
        // Don't navigate manually - let Application.tsx handle navigation based on onboardingStep
        // This prevents double navigation
      }
    } catch (error) {
      console.log("error in set Password", error);
      showError(error?.data?.message || 'Login failed');

    }
  };

  const conditions = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const allValid =
    conditions.length &&
    conditions.uppercase &&
    conditions.number &&
    conditions.special &&
    password === confirmPassword;

  return (
    <AuthWrapper
      title={isForgot ? "Reset Password" : "Create Password"}
      subtitle={isForgot ? "Create a new password" : "Choose a strong password for your account."}
      onBack={() => navigation.goBack()}
    >
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        style={{
          flex: 1, paddingHorizontal: s(15),
        }}
      >
        {/* PASSWORD INPUT */}
        <CustomTextInput
          label={isForgot ? "New Password" : "Password"}
          placeholder="********"
          mode="password"
          value={password}
          onChangeText={setPassword}
          style={{ marginTop: vs(20) }}
        />

        {/* CONFIRM PASSWORD */}
        <CustomTextInput
          label="Confirm Password"
          placeholder="********"
          mode="password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          style={{ marginTop: vs(20) }}
        />

        {/* VALIDATION SECTION */}
        <Text style={styles.reqTitle}>Password must contain:</Text>

        <View style={styles.requirementWrapper}>
          {renderRequirement(
            'At least 8 characters',
            conditions.length,
            themeColor,
          )}
          {renderRequirement('1 uppercase', conditions.uppercase, themeColor)}
          {renderRequirement('1 number', conditions.number, themeColor)}
          {renderRequirement(
            '1 special character',
            conditions.special,
            themeColor,
          )}
        </View>

        {/* BUTTON */}
        <CustomButton
          title="Continue"
          onPress={isForgot ? resetPasswordHandler : passwordSet}
          mainStyle={{
            backgroundColor: allValid ? themeColor.secondery : '#ADADAD',
            marginTop: vs(30),
            borderRadius: s(20),
            opacity: allValid ? 1 : 0.5,
          }}
          loading={isLoading}
        />
      </KeyboardAwareScrollView>
    </AuthWrapper>
  );
};

export default SetPasswordScreen;

/** Requirement Row Component */
const renderRequirement = (label: any, isValid: any, themeColor: any) => (
  <View
    style={{ flexDirection: 'row', alignItems: 'center', marginVertical: vs(4) }}
  >
    <View
      style={{
        height: vs(18),
        width: s(18),
        borderRadius: s(9),
        backgroundColor: isValid ? 'green' : '#D0D0D0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
      }}
    >
      <Text style={{ color: '#fff', fontSize: ms(12) }}>✓</Text>
    </View>
    <Text style={{ color: isValid ? themeColor.text : '#8A8A8A' }}>
      {label}
    </Text>
  </View>
);

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    reqTitle: {
      marginTop: vs(20),
      fontSize: ms(14),
      fontWeight: '600',
      color: theme.text,
    },
    requirementWrapper: {
      marginTop: vs(10),
    },
  });

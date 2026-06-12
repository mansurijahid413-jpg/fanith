import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Modal,
  Platform,
  TouchableOpacity,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { TSignUpScreenStackProps } from '../../interface/navigation.type';
import { themeType } from '../../interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import AuthWrapper from '../../components/layout/AuthWrapper';
import CustomTextInput from '../../components/input/CustomTextInput';
import { Formik } from 'formik';
import {
  signUpValidationSchema,
  signUpInitialValues,
} from '../../utils/form.utils';
import {
  formatDateToDDMMYYYY,
  convertToCalendarFormat,
  getMaxDate,
  getMinDateForAdult,
} from '../../utils/helper.utils';
import { fontFamily } from '../../utils/fontIcon.utils';
import DateTimePicker from '@react-native-community/datetimepicker';
import CustomMobileNumberInput from '../../components/input/CustomMobileNumberInput';
import CustomButton from '../../components/buttons/CustomButton';
import { useRegisterMutation, useSuggestUsernameMutation } from '../../service/rtkQuery/endpoints/authEndpoints';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useToastMessage } from '@/hooks/useToastMessage';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

const SignUpScreen = ({ navigation, route }: TSignUpScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [useEmail, setUseEmail] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [tempDob, setTempDob] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerDate, setPickerDate] = useState<Date>(new Date());
  const [register, { isLoading }] = useRegisterMutation();
  const [suggestUsername, { isLoading: isSuggesting }] = useSuggestUsernameMutation();
  const [apiError, setApiError] = useState<string>('');
  const { showError, showSuccess, showInfo } = useToastMessage();

  const { referralCode: referralCodeFromStore } = useSelector((state: RootState) => state.ConfigManager);
  const referralCodeFromLink = route.params?.referralCode || referralCodeFromStore;

  const initialValues = useMemo(() => ({
    ...signUpInitialValues,
    referralCode: referralCodeFromLink || '',
  }), [referralCodeFromLink]);


  const handleSubmit = async (
    values: typeof signUpInitialValues,
    { setFieldError }: any,
  ) => {
    setApiError('');

    const payload: any = {
      username: values.userName.toLowerCase(),
      referralCode: values.referralCode?.trim(),
      fullName: values.fullName,
      // dateOfBirth: values.dateOfBirth,
    };

    let identifier = '';
    let type = '';

    if (values.email && !values.phoneNumber) {
      payload.email = values.email?.toLowerCase();
      identifier = values.email?.toLowerCase();
      type = 'email';
    } else if (values.phoneNumber && !values.email) {
      payload.mobile = values.countryCode + values.phoneNumber;
      identifier = values.countryCode + values.phoneNumber;
      type = 'mobile';
    }

    try {
      console.log('signup paulkosd----->', payload);

      const response = await register(payload).unwrap();

      if (response?.success === true && response?.data?.userId) {
        FirebaseAnalytics.logRegistrationStep('basic_info_completed');
        // Fire referral_success if a referral code was used — primary growth metric
        if (values.referralCode?.trim()) {
          FirebaseAnalytics.logReferralSuccess(values.referralCode.trim());
        }
        navigation.navigate('VerifyOtpSCreen', { identifier, type });
      }
    } catch (error: any) {
      console.log('Registration error:', error);

      const msg = error?.data?.message;

      if (msg?.includes('Email')) {
        setFieldError('email', msg);
      } else if (
        msg?.includes('Mobile') ||
        msg?.includes('phone')
      ) {
        setFieldError('phoneNumber', msg);
      } else if (msg?.includes('Username')) {
        setFieldError('userName', msg);
      } else {
        setApiError(msg || 'Registration failed');
        showError(msg || 'Registration failed');
      }
    }
  };

  return (
    <AuthWrapper
      title="Create Your Profile"
      subtitle="Tell us a few details to get started."
      titleStyle={{ width: '95%', textAlign: 'center' }}
      showBack={true}
      onBack={() => navigation.goBack()}
    >
      <View style={styles.container}>
        <Formik
          initialValues={initialValues}
          enableReinitialize={true}
          validationSchema={signUpValidationSchema}
          onSubmit={(values, helpers) => handleSubmit(values, helpers)}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
            setFieldValue,
          }) => (
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContainer}
            >
              {/* Full Name */}
              <CustomTextInput
                label="Full Name"
                placeholder="John Smith"
                value={values.fullName}
                onChangeText={handleChange('fullName')}
                onBlur={async (e: any) => {
                  handleBlur('fullName')(e);
                  if (values.fullName?.trim() && !values.userName?.trim() && !isSuggesting) {
                    try {
                      const res = await suggestUsername({ fullName: values.fullName }).unwrap();
                      const suggestedName = res?.data?.[0] || res?.[0] || res?.data?.username || res?.username || res?.data || res;
                      if (suggestedName && typeof suggestedName === 'string') {
                        setFieldValue('userName', suggestedName);
                      }
                    } catch (error) {
                      console.log("Auto-suggest error:", error);
                    }
                  }
                }}
                errorMsg={touched.fullName ? errors.fullName : ''}
                isRequired
                style={styles.inputWrapper}
              />

              {/* Email or Phone Number Toggle */}
              {useEmail ? (
                <>
                  <CustomTextInput
                    label="Email"
                    placeholder="johnsmith@gmail.com"
                    value={values.email}
                    onChangeText={text => {
                      handleChange('email')(text);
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

              {/* Date of Birth */}
              {/* <CustomTextInput
                label="Date of Birth"
                placeholder="Date of Birth"
                value={values.dateOfBirth}
                mode="date"
                isEditable={false}
                onChangeText={() => { }}
                onRightPress={() => {
                  setPickerDate(
                    values.dateOfBirth
                      ? new Date(convertToCalendarFormat(values.dateOfBirth))
                      : new Date(),
                  );
                  setShowDatePicker(true);
                }}
                errorMsg={touched.dateOfBirth ? errors.dateOfBirth : ''}
                isRequired
                style={styles.inputWrapper}
              /> */}

              {/* Username */}
              <CustomTextInput
                label="User Name"
                placeholder="johnSmith_3231"
                value={values.userName.trim()}
                onChangeText={handleChange('userName')}
                errorMsg={touched.userName ? errors.userName : ''}
                isRequired
                style={styles.inputWrapper}
                maxLength={20}
              />

              <CustomTextInput
                label="Referal Code (Optional)"
                placeholder="*********"
                value={values.referralCode.trim()}
                onChangeText={handleChange('referralCode')}
                errorMsg={touched.referralCode ? errors.referralCode : ''}
                style={styles.inputWrapper}
                isEditable={!referralCodeFromLink}
                maxLength={20}
              />

              <CustomButton
                title="Continue"
                onPress={() => handleSubmit()}
                mainStyle={{
                  backgroundColor: themeColor.secondery,
                  borderRadius: s(20),
                }}
                loading={isLoading}
              />

              {/* Calendar Modal */}
              {showDatePicker && Platform.OS === 'ios' && (
                <Modal transparent animationType="fade" visible={showDatePicker}>
                  <View style={styles.modalOverlay}>
                    <View style={styles.calendarContainer}>
                      <Text style={styles.calendarTitle}>Select Date of Birth</Text>
                      <DateTimePicker
                        value={pickerDate}
                        textColor={themeColor.text}
                        mode="date"
                        display="spinner"
                        maximumDate={new Date(getMaxDate())}
                        minimumDate={new Date(getMinDateForAdult())}
                        onChange={(event, selectedDate) => {
                          if (selectedDate) setPickerDate(selectedDate);
                        }}
                      />
                      <CustomButton
                        title="Done"
                        onPress={() => {
                          const formattedDate = formatDateToDDMMYYYY(pickerDate);
                          setFieldValue('dateOfBirth', formattedDate);
                          setShowDatePicker(false);
                        }}
                        mainStyle={{
                          backgroundColor: themeColor.secondery,
                          borderRadius: s(20),
                          marginTop: vs(10),
                        }}
                      />
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(false)}
                        style={{ marginTop: vs(15), alignItems: 'center' }}
                      >
                        <Text style={{ color: themeColor.secondery, fontWeight: '600' }}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              )}

              {showDatePicker && Platform.OS === 'android' && (
                <DateTimePicker
                  value={pickerDate}
                  mode="date"
                  display="spinner"
                  maximumDate={new Date(getMaxDate())}
                  minimumDate={new Date(getMinDateForAdult())}
                  onChange={(event, selectedDate) => {
                    if (event.type === 'dismissed') {
                      setShowDatePicker(false);
                      return;
                    }

                    const picked = selectedDate || pickerDate;
                    setPickerDate(picked);

                    const formattedDate = formatDateToDDMMYYYY(picked);
                    setFieldValue('dateOfBirth', formattedDate);

                    setShowDatePicker(false);
                  }}
                />
              )}
            </KeyboardAwareScrollView>
          )}
        </Formik>
      </View>
    </AuthWrapper>
  );
};

export default SignUpScreen;

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    scrollContainer: {
      paddingBottom: vs(30),
    },
    container: {
      paddingHorizontal: s(15),
      marginTop: vs(10),
      flex: 1,
    },
    inputWrapper: {
      marginBottom: vs(16),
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
    continueButton: {
      backgroundColor: theme.secondery,
      borderRadius: s(20),
      height: vs(52),
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: vs(20),
    },
    continueButtonText: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: ms(16),
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    calendarContainer: {
      backgroundColor: theme.primary,
      borderRadius: s(20),
      padding: s(20),
      width: '90%',
      maxWidth: 400,
    },
    calendarTitle: {
      fontSize: ms(18),
      fontFamily: fontFamily.semifont,
      color: theme.text,
      marginBottom: vs(15),
      textAlign: 'center',
    },
    closeButton: {
      backgroundColor: theme.primary,
      borderRadius: s(15),
      height: vs(45),
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: vs(15),
    },
    closeButtonText: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
    },
  });

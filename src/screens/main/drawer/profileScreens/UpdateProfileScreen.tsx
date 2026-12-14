import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import React, { useMemo, useState } from 'react';
import Svg, { Path } from 'react-native-svg';
import { themeType } from '@/interface/theme.type';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { Formik } from 'formik';
import * as Yup from 'yup';
import CustomTextInput from '@/components/input/CustomTextInput';
import CustomMobileNumberInput from '@/components/input/CustomMobileNumberInput';
import CustomButton from '@/components/buttons/CustomButton';
import {
  openGallery,
  openCamera,
  ImagePickerResult,
} from '@/components/media/ImagePickerComponent';
import { fontFamily } from '@/utils/fontIcon.utils';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  formatDateToDDMMYYYY,
  convertToCalendarFormat,
  getMaxDate,
  getMinDateForAdult,
} from '@/utils/helper.utils';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { EditArrowIcon, UploadCoverIcon } from '@/assets/svg/MainSvg';
import { OtpInput } from 'react-native-otp-entry';
import {
  useUpdateUserProfileMutation,
  useSendContactOtpMutation,
  useVerifyContactOtpMutation,
  useGetProfilePhotoPresignedUrlMutation,
  useConfirmProfilePhotoMutation,
  useGetCoverPhotoPresignedUrlMutation,
  useConfirmCoverPhotoMutation,
} from '@/service/rtkQuery/endpoints/userEndpoints';
import { useLazyGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { updateUser } from '@/store/AuthSlice';
import { useToastMessage } from '@/hooks/useToastMessage';
import { uploadFileToS3 } from '@/utils/s3Upload.utils';

import { useNavigation } from '@react-navigation/native';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const updateProfileValidationSchema = Yup.object().shape({
  fullName: Yup.string()
    .test('name-length', 'Too short', value => !value?.trim() || value.trim().length >= 3)
    .max(50, 'Full name cannot exceed 50 characters'),
  username: Yup.string()
    .required('Username is required')
    .min(3, 'Too short')
    .max(15, 'Username cannot exceed 15 characters'),
  email: Yup.string().email('Invalid email'),
  mobile: Yup.string(),
  dob: Yup.string(),
  bio: Yup.string().max(180, 'Bio cannot exceed 180 characters'),
});

const UpdateProfileScreen = () => {
  const navigation = useNavigation<any>();
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { user } = useSelector((state: RootState) => state.AuthManager);



  const dispatch = useDispatch();
  const { showSuccess, showError, showInfo, showToast } = useToastMessage();

  const [updateProfile] = useUpdateUserProfileMutation();
  const [getProfilePresignedUrl] = useGetProfilePhotoPresignedUrlMutation();
  const [confirmProfilePhoto] = useConfirmProfilePhotoMutation();
  const [getCoverPresignedUrl] = useGetCoverPhotoPresignedUrlMutation();
  const [confirmCoverPhoto] = useConfirmCoverPhotoMutation();
  const [sendOtp] = useSendContactOtpMutation();
  const [verifyOtp] = useVerifyContactOtpMutation();
  const [triggerGetUser] = useLazyGetUserQuery();

  const [selectedProfileImage, setSelectedProfileImage] = useState<ImagePickerResult | null>(null);
  const [selectedCoverImage, setSelectedCoverImage] = useState<ImagePickerResult | null>(null);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerDate, setPickerDate] = useState<Date>(new Date());
  const [otpKey, setOtpKey] = useState(0);
  const [showPickerModal, setShowPickerModal] = useState<{
    visible: boolean;
    type: 'profile' | 'cover' | null;
  }>({ visible: false, type: null });

  const [otpModal, setOtpModal] = useState<{
    visible: boolean;
    contactValue: string;
    contactType: 'email' | 'phone';
  }>({ visible: false, contactValue: '', contactType: 'email' });

  const [isVerified, setIsVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipText, setTooltipText] = useState('');

  const canUpdateField = (updatedAt: string | null | undefined) => {
    if (!updatedAt) return true;
    const lastUpdate = new Date(updatedAt).getTime();
    const now = new Date().getTime();
    const diffInDays = (now - lastUpdate) / (1000 * 60 * 60 * 24);
    return diffInDays >= 30;
  };

  const isEmailEditable = useMemo(() => {
    if (user?.registrationMethod === 'email') return false;
    return canUpdateField(user?.emailUpdatedAt);
  }, [user?.emailUpdatedAt, user?.registrationMethod]);

  const isMobileEditable = useMemo(() => {
    if (user?.registrationMethod === 'mobile') return false;
    return canUpdateField(user?.mobileUpdatedAt);
  }, [user?.mobileUpdatedAt, user?.registrationMethod]);

  // Format the date from ISO to DD/MM/YYYY
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatDateDDMMYYYY = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const initialValues = {
    fullName: user?.fullName || '',
    username: user?.username || '',
    email: user?.email || '',
    mobile: user?.mobile ? user.mobile.slice(-10) : '',
    countryCode: user?.mobile ? user.mobile.slice(0, -10) : '+91',
    formattedMobile: user?.mobile || '',
    dob: user?.dob ? formatDate(user.dob) : '',
    bio: user?.bio || '',
    createdAt: user?.createdAt ? formatDate(user.createdAt) : '',
  };

  const handleImagePick = async (pickType: 'camera' | 'gallery') => {
    const options = {
      width: showPickerModal.type === 'profile' ? 500 : 1000,
      height: vs(500),
      cropping: true,
      cropperCircleOverlay: showPickerModal.type === 'profile',
      compressImageQuality: 0.8,
    };

    const result = pickType === 'gallery' ? await openGallery(options) : await openCamera(options);

    if (result) {
      if (showPickerModal.type === 'profile') {
        setSelectedProfileImage(result);
      } else {
        setSelectedCoverImage(result);
      }
    }
    setShowPickerModal({ visible: false, type: null });
  };

  const handleSendOtp = async (
    contactValue: string,
    contactType: 'email' | 'phone',
    setFieldError?: (field: string, message: string) => void
  ) => {
    if (!contactValue) return;
    try {
      setIsVerifying(true);
      const res = await sendOtp({ contactValue, contactType }).unwrap();
      if (res.success) {
        setOtpModal({ visible: true, contactValue, contactType });
        showSuccess('OTP sent successfully');
        if (setFieldError) {
          setFieldError(contactType === 'email' ? 'email' : 'mobile', '');
        }
      }
    } catch (error: any) {
      const msg = error?.data?.message || 'Failed to send OTP';
      showError(msg);
      if (setFieldError) {
        setFieldError(contactType === 'email' ? 'email' : 'mobile', msg);
      }
    } finally {
      setIsVerifying(false);
    }
  };


  const handleVerifyOtp = async (code: string) => {
    try {
      const res = await verifyOtp({
        contactValue: otpModal.contactValue,
        contactType: otpModal.contactType,
        code,
      }).unwrap();

      if (res.success) {
        setIsVerified(true);
        if (res.data?.user) {
          dispatch(updateUser(res.data.user));
        }
        setOtpModal({ ...otpModal, visible: false });
        showSuccess('Contact verified successfully');
        triggerGetUser(null);
      } else {
        showError('Invalid OTP. Please try again.');
        setOtpKey(prev => prev + 1); // resets OTP input
      }
    } catch (error: any) {
      // showError(error?.data?.message || 'Invalid OTP. Please try again.');
      showToast(error?.data?.message || 'Invalid OTP. Please try again.', {
        type: 'danger',
        placement: 'top',
        animationType: 'zoom-in'
      });
      setOtpKey(prev => prev + 1); // resets OTP input
    }
  };

  const handleSubmit = async (values: typeof initialValues, { setErrors }: any) => {
    setIsUpdating(true);
    try {
      const userId = user?.id || '';

      // 1. Update Profile Photo if selected
      if (selectedProfileImage) {
        const s3Result = await uploadFileToS3({
          file: {
            uri: selectedProfileImage.uri,
            type: selectedProfileImage.mime,
            name: 'profile_photo',
            size: selectedProfileImage.size,
          },
          getPresignedUrl: (data) => getProfilePresignedUrl({ userId, ...data }).unwrap(),
        });

        if (s3Result?.uploadKey) {
          await confirmProfilePhoto({
            userId,
            uploadKey: s3Result.uploadKey,
            contentType: selectedProfileImage.mime,
          }).unwrap();
        }
      }

      // 2. Update Cover Photo if selected
      if (selectedCoverImage) {
        const s3Result = await uploadFileToS3({
          file: {
            uri: selectedCoverImage.uri,
            type: selectedCoverImage.mime,
            name: 'cover_photo',
            size: selectedCoverImage.size,
          },
          getPresignedUrl: (data) => getCoverPresignedUrl({ userId, ...data }).unwrap(),
        });

        if (s3Result?.uploadKey) {
          await confirmCoverPhoto({
            userId,
            uploadKey: s3Result.uploadKey,
            contentType: selectedCoverImage.mime,
          }).unwrap();
        }
      }

      // 3. Update Profile Data
      const updateData: any = {
        bio: values.bio,
        isPublic: user?.isPublic ?? true,
      };

      if (values.fullName.trim() !== (user?.fullName ?? '')) {
        updateData.fullName = values.fullName.trim();
      }
      if (values.username !== (user?.username ?? '')) {
        updateData.username = values.username.trim().toLowerCase();
      }

      if (values.dob && !user?.dob) {
        const [day, month, year] = values.dob.split('/');
        if (day && month && year) {
          updateData.dateOfBirth = `${year}-${month}-${day}`;
        }
      }

      // if (values.email !== user?.email && values.email) updateData.email = values.email;

      // const currentMobile = values.countryCode + values.mobile;
      // if (currentMobile !== user?.mobile && values.mobile) {
      //   updateData.mobile = currentMobile;
      // 

      const res = await updateProfile({ userId, body: updateData }).unwrap();

      if (res.success) {
        dispatch(updateUser(res.data));
        showSuccess('Profile updated successfully');
        navigation.goBack();
      }
    } catch (error: any) {
      const msg = error?.data?.message || 'Failed to update profile';
      if (error?.status === 409 && values.username !== (user?.username ?? '') &&
          (error?.data?.code === 'USERNAME_TAKEN' || /username/i.test(msg))) {
        setErrors({ username: msg });
        return;
      }
      showError(msg);
      if (error?.data?.errors) {
        if (Array.isArray(error.data.errors)) {
          const formattedErrors: any = {};
          error.data.errors.forEach((err: any) => {
            if (err.param) formattedErrors[err.param] = err.msg;
          });
          setErrors(formattedErrors);
        } else {
          setErrors(error.data.errors);
        }
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const profileImageUri = selectedProfileImage?.uri || user?.profilePhoto;
  const coverImageUri = selectedCoverImage?.uri || user?.coverPhoto;


  console.log("ShowDatePicker------>", showDatePicker);


  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader title="Update Profile" titleColor={themeColor.text} />

      <Formik
        initialValues={initialValues}
        validationSchema={updateProfileValidationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({
          handleChange,
          values,
          errors,
          touched,
          setFieldValue,
          setFieldError,
          submitForm,
          dirty
        }) => {
          const isEmailAdded = values.email !== user?.email && values.email.length > 0;
          const currentMobile = values.countryCode + values.mobile;
          const isMobileAdded = currentMobile !== user?.mobile && values.mobile.length > 0;

          const isSaveDisabled =
            (isEmailAdded && !isVerified) ||
            (isMobileAdded && !isVerified) ||
            (!dirty && !selectedProfileImage && !selectedCoverImage);

          return (
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContainer}
            >
              {/* Cover Photo */}
              <TouchableOpacity
                style={styles.coverContainer}
                onPress={() => setShowPickerModal({ visible: true, type: 'cover' })}
                activeOpacity={0.9}
              >
                {coverImageUri ? (
                  <Image source={{ uri: coverImageUri }} style={styles.coverImage} />
                ) : (
                  <View style={styles.coverPlaceholder}>
                    <UploadCoverIcon />
                  </View>
                )}
              </TouchableOpacity>

              {/* Profile Photo */}
              <View style={styles.profilePhotoWrapper}>
                <TouchableOpacity
                  style={styles.photoCircle}
                  onPress={() => setShowPickerModal({ visible: true, type: 'profile' })}
                  activeOpacity={0.8}
                >
                  {profileImageUri ? (
                    <Image source={{ uri: profileImageUri }} style={styles.profileImage} />
                  ) : (
                    <View style={styles.placeholderCircle}>
                      <Text style={styles.placeholderText}>
                        {user?.username?.charAt(0).toUpperCase() || 'U'}
                      </Text>
                    </View>
                  )}
                  <View style={styles.editIconCircle}>
                    <EditArrowIcon width={12} height={12} />
                  </View>
                </TouchableOpacity>
              </View>

              {/* Form Fields */}
              <View style={styles.formContainer}>
                <View style={styles.inputWrapper}>
                  <CustomTextInput
                    label="Full name"
                    placeholder="Enter full name"
                    value={values.fullName}
                    containerStyle={{ backgroundColor: themeColor.primary, borderWidth: 1, borderColor: themeColor.lightBlack, borderRadius: s(8) }}
                    onChangeText={handleChange('fullName')}
                    errorMsg={touched.fullName ? errors.fullName : ''}
                    maxLength={50}
                  />
                  <Text style={styles.charCounter}>{values.fullName.length}/50</Text>
                </View>

                <View style={styles.inputWrapper}>
                  <CustomTextInput
                    label="Username"
                    placeholder="Enter username"
                    value={values.username}
                    onChangeText={handleChange('username')}
                    errorMsg={errors.username}
                    maxLength={15}
                    containerStyle={{ backgroundColor: themeColor.primary, borderWidth: 1, borderColor: themeColor.lightBlack, borderRadius: s(8) }}

                  />
                  <Text style={styles.charCounter}>{values.username.length}/15</Text>
                </View>

                <View style={styles.inputWrapper}>
                  <CustomTextInput
                    label="Bio"
                    placeholder="Enter your bio"
                    value={values.bio}
                    onChangeText={handleChange('bio')}
                    errorMsg={touched.bio ? errors.bio : ''}
                    maxLength={180}
                    multiline
                    InputStyle={{ height: vs(100), textAlignVertical: 'top', paddingTop: vs(10) }}
                    containerStyle={{ backgroundColor: themeColor.primary, borderWidth: 1, borderColor: themeColor.lightBlack, borderRadius: s(8), height: vs(120), alignItems: 'flex-start' }}

                  />
                  <Text style={styles.charCounter}>{values.bio.length}/180</Text>
                </View>

                <View style={styles.rowInput}>
                  <View style={{ flex: 1 }}>
                    <CustomTextInput
                      label="Email"
                      labelRight={
                        user?.email ? (
                          <TouchableOpacity
                            onPress={() => {
                              if (isEmailEditable) {
                                setTooltipText('Email can be updated once in 30 days');
                              } else {
                                const lastUpdate = user?.emailUpdatedAt ? new Date(user.emailUpdatedAt) : new Date();
                                const nextUpdate = new Date(lastUpdate.getTime() + 30 * 24 * 60 * 60 * 1000);
                                setTooltipText(`Email can only be updated after ${formatDate(nextUpdate.toISOString())}`);
                              }
                              setTooltipVisible(true);
                            }}
                            activeOpacity={0.7}
                          >
                            <View style={{ padding: s(5) }}>
                              <InfoIcon color={themeColor.gray} />
                            </View>
                          </TouchableOpacity>
                        ) : null
                      }
                      placeholder="johndeo@gmail.com"
                      value={values.email}
                      onChangeText={(text) => {
                        setFieldValue('email', text);
                        if (isVerified) setIsVerified(false);
                      }}
                      containerStyle={{ backgroundColor: themeColor.primary, borderWidth: 1, borderColor: themeColor.lightBlack, borderRadius: s(8) }}

                      errorMsg={touched.email ? errors.email : ''}
                      isEditable={isEmailEditable}
                      keyboardType="email-address"
                    />
                  </View>
                  {values.email !== user?.email && values.email.length > 5 && !isVerified && (
                    <TouchableOpacity
                      style={styles.verifyBtn}
                      onPress={() => handleSendOtp(values.email, 'email', setFieldError)}
                      disabled={isVerifying}
                    >
                      <Text style={styles.verifyBtnText}>{isVerifying ? '...' : 'Verify'}</Text>
                    </TouchableOpacity>
                  )}
                  {isVerified && otpModal.contactType === 'email' && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>Verified</Text>
                    </View>
                  )}
                </View>

                <View style={styles.rowInput}>
                  <View style={{ flex: 1 }}>
                    {isMobileEditable ? (
                      <CustomMobileNumberInput
                        label="Phone number"
                        labelRight={
                          user?.mobile ? (
                            <TouchableOpacity
                              onPress={() => {
                                setTooltipText('Mobile number can be updated once in 30 days');
                                setTooltipVisible(true);
                              }}
                              activeOpacity={0.7}
                            >
                              <View style={{ padding: s(5) }}>
                                <InfoIcon color={themeColor.gray} />
                              </View>
                            </TouchableOpacity>
                          ) : null
                        }
                        placeholder="00000 00000"
                        value={values.mobile}
                        onChangeText={(text) => {
                          setFieldValue('mobile', text);
                          if (isVerified) setIsVerified(false);
                        }}
                        onChangeFormattedText={(text) => {
                          setFieldValue('formattedMobile', text);
                          // Extract country code from formatted text (this is a bit hacky but works for most)
                          // Better: if CustomMobileNumberInput had a separate code callback
                          // For now, let's assume the component helps us
                        }}
                        errorMsg={touched.mobile ? errors.mobile : ''}
                        containerStyle={{ backgroundColor: themeColor.primary, borderWidth: 1, borderColor: themeColor.lightBlack, borderRadius: s(8) }}
                      />
                    ) : (
                      <CustomTextInput
                        label="Phone number"
                        labelRight={
                          user?.mobile ? (
                            <TouchableOpacity
                              onPress={() => {
                                const lastUpdate = user?.mobileUpdatedAt ? new Date(user.mobileUpdatedAt) : new Date();
                                const nextUpdate = new Date(lastUpdate.getTime() + 30 * 24 * 60 * 60 * 1000);
                                setTooltipText(`Mobile number can only be updated after ${formatDate(nextUpdate.toISOString())}`);
                                setTooltipVisible(true);
                              }}
                              activeOpacity={0.7}
                            >
                              <View style={{ padding: s(5) }}>
                                <InfoIcon color={themeColor.gray} />
                              </View>
                            </TouchableOpacity>
                          ) : null
                        }
                        placeholder="Enter mobile number"
                        value={user?.mobile || values.mobile}
                        onChangeText={() => { }}
                        isEditable={false}
                        containerStyle={{ backgroundColor: themeColor.primary, borderWidth: 1, borderColor: themeColor.lightBlack, borderRadius: s(8) }}
                      />
                    )}
                  </View>
                  {isMobileEditable && (values.countryCode + values.mobile) !== user?.mobile && values.mobile.length > 9 && !isVerified && (
                    <TouchableOpacity
                      style={styles.verifyBtn}
                      onPress={() => handleSendOtp(values.countryCode + values.mobile, 'phone', setFieldError)}
                      disabled={isVerifying}
                    >
                      <Text style={styles.verifyBtnText}>{isVerifying ? '...' : 'Verify'}</Text>
                    </TouchableOpacity>
                  )}
                  {isVerified && otpModal.contactType === 'phone' && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>Verified</Text>
                    </View>
                  )}
                </View>

                <CustomTextInput
                  mode="date"
                  label="Date of birth"
                  labelRight={
                    user?.dob ? (
                      <TouchableOpacity
                        onPress={() => {
                          setTooltipText('Date of birth cannot be changed once set');
                          setTooltipVisible(true);
                        }}
                        activeOpacity={0.7}
                      >
                        <View style={{ padding: s(5) }}>
                          <InfoIcon color={themeColor.gray} />
                        </View>
                      </TouchableOpacity>
                    ) : null
                  }
                  placeholder="DD / MM / YYYY"
                  value={values.dob}
                  onChangeText={() => { }}
                  isEditable={false}
                  onRightPress={() => {
                    if (user?.dob) {
                      setTooltipText('Date of birth cannot be changed once set');
                      setTooltipVisible(true);
                      return;
                    }

                    if (values.dob) {
                      const parts = values.dob.split('/');
                      if (parts.length === 3) {
                        setPickerDate(new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])));
                      } else {
                        setPickerDate(new Date());
                      }
                    } else {
                      setPickerDate(new Date());
                    }
                    setShowDatePicker(true);
                  }}
                  errorMsg={touched.dob ? errors.dob : ''}
                  style={styles.inputWrapper}
                  containerStyle={{ backgroundColor: themeColor.primary, borderWidth: 1, borderColor: themeColor.lightBlack, borderRadius: s(8) }}

                />

                <CustomTextInput
                  label="Joining Date"
                  placeholder="Joining Date"
                  onChangeText={() => { }}
                  value={values.createdAt}
                  style={styles.inputWrapper}
                  isEditable={false}
                  containerStyle={{ backgroundColor: themeColor.primary, borderWidth: 1, borderColor: themeColor.lightBlack, borderRadius: s(8) }}

                />

                <CustomButton
                  title="Save"
                  onPress={submitForm}
                  loading={isUpdating}
                  disable={isSaveDisabled}
                  mainStyle={{
                    backgroundColor: isSaveDisabled ? themeColor.gray : themeColor.secondery,
                    borderRadius: s(15),
                    marginTop: vs(20),
                    height: vs(50),
                  }}
                />
              </View>

              {/* Date Picker */}
              {showDatePicker && Platform.OS === 'ios' && (
                <Modal transparent animationType="fade" visible={showDatePicker}>
                  <View style={styles.modalOverlayCenter}>
                    <View style={styles.calendarContainer}>
                      <Text style={styles.calendarTitle}>Select Date of Birth</Text>
                      <DateTimePicker
                        value={pickerDate}
                        mode="date"
                        display="spinner"
                        maximumDate={new Date(getMaxDate())}
                        minimumDate={new Date(getMinDateForAdult())}
                        textColor={themeColor.text}
                        onChange={(event, selectedDate) => {
                          if (selectedDate) setPickerDate(selectedDate);
                        }}
                      />
                      <CustomButton
                        title="Done"
                        onPress={() => {
                          setFieldValue('dob', formatDateDDMMYYYY(pickerDate));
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
                    setShowDatePicker(false);
                    if (event.type !== 'dismissed' && selectedDate) {
                      setFieldValue('dob', formatDateDDMMYYYY(selectedDate));
                    }
                  }}
                />
              )}
            </KeyboardAwareScrollView>
          );
        }}
      </Formik>

      {/* OTP Modal */}
      <Modal visible={otpModal.visible} transparent animationType="slide">
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { paddingBottom: vs(50) }]}>
              <Text style={styles.modalTitle}>Verify {otpModal.contactType === 'email' ? 'Email' : 'Phone'}</Text>
              <Text style={styles.modalSubTitle}>Enter the OTP sent to {otpModal.contactValue}</Text>

              <OtpInput
                key={otpKey}
                numberOfDigits={6}
                onFilled={handleVerifyOtp}
                theme={{
                  containerStyle: styles.otpContainer,
                  pinCodeContainerStyle: styles.otpPinCodeContainer,
                  pinCodeTextStyle: styles.otpPinCodeText,
                }}
              />

              <TouchableOpacity onPress={() => setOtpModal({ ...otpModal, visible: false })} style={{ marginTop: vs(20) }}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Image Picker Modal */}
      <Modal visible={showPickerModal.visible} transparent animationType="fade">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowPickerModal({ visible: false, type: null })}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select {showPickerModal.type === 'profile' ? 'Profile' : 'Cover'} Photo</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => handleImagePick('camera')}>
              <Text style={styles.modalButtonText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButton} onPress={() => handleImagePick('gallery')}>
              <Text style={styles.modalButtonText}>Choose from Gallery</Text>
            </TouchableOpacity>
            <CustomButton
              title="Cancel"
              onPress={() => setShowPickerModal({ visible: false, type: null })}
              mainStyle={{ borderRadius: s(15) }}
            />
          </View>
        </Pressable>
      </Modal>

      {/* Info Tooltip Modal */}
      <Modal visible={tooltipVisible} transparent animationType="fade">
        <Pressable
          style={styles.tooltipOverlay}
          onPress={() => setTooltipVisible(false)}
        >
          <View style={styles.tooltipContainer}>
            <Text style={styles.tooltipTextContent}>{tooltipText}</Text>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaWrapper>
  );
};

export default UpdateProfileScreen;

const InfoIcon = ({ color }: { color: string }) => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12 16V12"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12 8H12.01"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    scrollContainer: {
      paddingBottom: vs(40),
    },
    coverContainer: {
      height: vs(180),
      backgroundColor: '#7D7D7D',
      width: '100%',
    },
    coverImage: {
      width: '100%',
      height: '100%',
    },
    coverPlaceholder: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    profilePhotoWrapper: {
      alignItems: 'center',
      marginTop: -60,
    },
    photoCircle: {
      width: s(120),
      height: vs(120),
      borderRadius: s(60),
      borderWidth: 4,
      borderColor: themeColor.primary,
      backgroundColor: themeColor.primary,
      position: 'relative',
    },
    profileImage: {
      width: '100%',
      height: '100%',
      borderRadius: s(60),
    },
    placeholderCircle: {
      width: '100%',
      height: '100%',
      borderRadius: s(60),
      backgroundColor: themeColor.primaryLight,
      justifyContent: 'center',
      alignItems: 'center',
    },
    placeholderText: {
      fontSize: ms(40),
      fontFamily: fontFamily.boldfont,
      color: themeColor.text,
    },
    editIconCircle: {
      position: 'absolute',
      bottom: vs(2),
      right: s(2),
      backgroundColor: 'white',
      width: s(26),
      height: vs(26),
      borderRadius: s(13),
      justifyContent: 'center',
      alignItems: 'center',
    },
    formContainer: {
      paddingHorizontal: s(20),
      marginTop: vs(20),
    },
    inputWrapper: {
      marginBottom: vs(8),
    },
    charCounter: {
      fontSize: ms(10),
      color: themeColor.gray,
      textAlign: 'right',
      fontFamily: fontFamily.normalfont,
      marginTop: vs(2),
      marginRight: 10,
      marginBottom: vs(10),
    },
    rowInput: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: vs(16),
    },
    verifyBtn: {
      backgroundColor: themeColor.secondery,
      paddingHorizontal: s(15),
      paddingVertical: vs(8),
      borderRadius: s(8),
      marginLeft: 10,
      marginTop: vs(15),
    },
    verifyBtnText: {
      color: 'white',
      fontFamily: fontFamily.boldfont,
      fontSize: ms(12),
    },
    verifiedBadge: {
      backgroundColor: '#4CAF50',
      paddingHorizontal: s(10),
      paddingVertical: vs(10),
      borderRadius: s(5),
      marginLeft: 10,
      marginTop: vs(15),
    },
    verifiedText: {
      color: 'white',
      fontSize: ms(10),
      fontFamily: fontFamily.boldfont,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: themeColor.primary,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      paddingHorizontal: s(25),
      paddingVertical: vs(30),
    },
    modalTitle: {
      fontSize: ms(20),
      fontFamily: fontFamily.boldfont,
      color: themeColor.text,
      textAlign: 'center',
      marginBottom: vs(10),
    },
    modalSubTitle: {
      fontSize: ms(14),
      fontFamily: fontFamily.normalfont,
      color: themeColor.gray,
      textAlign: 'center',
      marginBottom: vs(30),
    },
    modalButton: {
      backgroundColor: themeColor.primaryLight,
      borderRadius: s(15),
      paddingVertical: vs(16),
      marginBottom: vs(12),
      alignItems: 'center',
    },
    modalButtonText: {
      fontSize: ms(16),
      fontFamily: fontFamily.semifont,
      color: themeColor.text,
    },
    otpContainer: {
      width: '100%',
      justifyContent: 'space-between',
    },
    otpPinCodeContainer: {
      width: s(45),
      height: vs(50),
      borderRadius: s(10),
      borderWidth: 1,
      borderColor: themeColor.gray,
    },
    otpPinCodeText: {
      color: themeColor.text,
      fontSize: ms(18),
      fontFamily: fontFamily.boldfont,
    },
    cancelText: {
      color: themeColor.secondery,
      textAlign: 'center',
      fontFamily: fontFamily.semifont,
    },
    tooltipOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: s(40),
    },
    tooltipContainer: {
      backgroundColor: themeColor.primaryLight,
      padding: s(10),
      borderRadius: s(10),
      shadowColor: '#000',
      shadowOffset: { width: s(0), height: vs(4) },
      shadowOpacity: 0.3,
      shadowRadius: 5,
      elevation: 8,
    },
    tooltipTextContent: {
      color: themeColor.text,
      fontSize: ms(14),
      fontFamily: fontFamily.mediumfont,
      textAlign: 'center',
    },
    modalOverlayCenter: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    calendarContainer: {
      backgroundColor: themeColor.primary,
      borderRadius: s(20),
      padding: s(20),
      width: '90%',
      maxWidth: 400,
    },
    calendarTitle: {
      fontSize: ms(18),
      fontFamily: fontFamily.semifont,
      color: themeColor.text,
      marginBottom: vs(15),
      textAlign: 'center',
    },
  });

import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { Formik } from 'formik';
import * as Yup from 'yup';
import CustomTextInput from '@/components/input/CustomTextInput';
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
import { EditArrowIcon } from '@/assets/svg/MainSvg';

const updateProfileValidationSchema = Yup.object().shape({
  username: Yup.string().required('Username is required'),
  email: Yup.string().email('Invalid email'),
  mobile: Yup.string(),
  dob: Yup.string().required('Date of birth is required'),
});

const UpdateProfileScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { user } = useSelector((state: RootState) => state.AuthManager);

  const [selectedImage, setSelectedImage] = useState<ImagePickerResult | null>(
    null,
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerDate, setPickerDate] = useState<Date>(new Date());
  const [showImagePickerModal, setShowImagePickerModal] = useState(false);

  console.log('user-------->', user);

  // Format the date from ISO to DD/MM/YYYY
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Initial values from user object
  const initialValues = {
    username: user?.username || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
    dob: user?.dob ? formatDate(user.dob) : '',
    createdAt: user?.createdAt ? formatDate(user.createdAt) : '',
  };

  const handleImagePicker = async () => {
    setShowImagePickerModal(false);
    const result = await openGallery({
      width: 500,
      height: 500,
      cropping: true,
      cropperCircleOverlay: true,
      compressImageQuality: 0.8,
    });

    if (result) {
      setSelectedImage(result);
    }
  };

  const handleCameraCapture = async () => {
    setShowImagePickerModal(false);
    const result = await openCamera({
      width: 500,
      height: 500,
      cropping: true,
      cropperCircleOverlay: true,
      compressImageQuality: 0.8,
    });

    if (result) {
      setSelectedImage(result);
    }
  };

  const handleSubmit = (values: typeof initialValues) => {
    const formData = new FormData();

    // Add profile photo if selected
    if (selectedImage) {
      formData.append('file', {
        uri: selectedImage.uri,
        type: selectedImage.mime,
        name: 'profile.jpg',
      } as any);
    }

    // Add other fields
    formData.append('username', values.username);
    if (values.email) formData.append('email', values.email);
    if (values.mobile) formData.append('mobile', values.mobile);
    formData.append('dob', values.dob);

    console.log('FormData contents:', {
      username: values.username,
      email: values.email || 'N/A',
      mobile: values.mobile || 'N/A',
      dob: values.dob,
      profilePhoto: selectedImage ? 'Image selected' : 'No image',
      createdAt: values.createdAt,
    });

    console.log('FormData object:', formData);
  };

  const profileImageUri = selectedImage?.uri || user?.profilePhoto;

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
          handleBlur,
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
            {/* Profile Photo */}
            <View style={styles.photoContainer}>
              <TouchableOpacity
                style={styles.photoCircle}
                onPress={() => setShowImagePickerModal(true)}
                activeOpacity={0.8}
              >
                {profileImageUri ? (
                  <Image
                    source={{ uri: profileImageUri }}
                    style={styles.profileImage}
                  />
                ) : (
                  <View style={styles.placeholderCircle}>
                    <Text style={styles.placeholderText}>
                      {user?.username?.charAt(0).toUpperCase() || 'U'}
                    </Text>
                  </View>
                )}

                {/* Edit Icon */}
                <View style={styles.editIconContainer}>
                  <View style={styles.editIcon}>
                    <EditArrowIcon />
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            {/* Form Fields */}
            <View style={styles.formContainer}>
              {/* Full Name / Username */}
              <CustomTextInput
                label="Full name"
                placeholder="John Deo"
                value={values.username}
                onChangeText={handleChange('username')}
                errorMsg={touched.username ? errors.username : ''}
                style={styles.inputWrapper}
              />

              {/* Email - Only show if not null */}
              {user?.email && (
                <CustomTextInput
                  label="Email"
                  placeholder="johndeo@gmail.com"
                  value={values.email}
                  onChangeText={handleChange('email')}
                  errorMsg={touched.email ? errors.email : ''}
                  style={styles.inputWrapper}
                  isEditable={false}
                  keyboardType="email-address"
                />
              )}

              {/* Phone Number - Only show if not null */}
              {user?.mobile && (
                <CustomTextInput
                  label="Phone number"
                  placeholder="687298161"
                  value={values.mobile}
                  onChangeText={handleChange('mobile')}
                  errorMsg={touched.mobile ? errors.mobile : ''}
                  style={styles.inputWrapper}
                  isEditable={false}
                  keyboardType="phone-pad"
                />
              )}

              {/* Date of Birth - Editable */}
              <CustomTextInput
                label="Date of birth"
                placeholder="1 / 2 / 1997"
                value={values.dob}
                mode="date"
                isEditable={false}
                onChangeText={() => {}}
                onRightPress={() => {
                  setPickerDate(
                    values.dob
                      ? new Date(convertToCalendarFormat(values.dob))
                      : new Date(),
                  );
                  setShowDatePicker(true);
                }}
                errorMsg={touched.dob ? errors.dob : ''}
                style={styles.inputWrapper}
              />

              {/* Joining Date - Not Editable */}
              <CustomTextInput
                label="Joining Date"
                placeholder="1 / 12 / 2025"
                value={values.createdAt}
                onChangeText={() => {}}
                style={styles.inputWrapper}
                isEditable={false}
              />

              {/* Save Button */}
              <CustomButton
                title="Save"
                onPress={() => handleSubmit()}
                mainStyle={{
                  backgroundColor: themeColor.secondery,
                  borderRadius: 20,
                  marginTop: 20,
                }}
              />
            </View>

            {/* Date Picker Modal */}
            {showDatePicker && (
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
                  setFieldValue('dob', formattedDate);

                  setShowDatePicker(false);
                }}
              />
            )}
          </KeyboardAwareScrollView>
        )}
      </Formik>

      <Modal
        visible={showImagePickerModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowImagePickerModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowImagePickerModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Photo</Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleCameraCapture}
              activeOpacity={0.7}
            >
              <Text style={styles.modalButtonText}>Take Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleImagePicker}
              activeOpacity={0.7}
            >
              <Text style={styles.modalButtonText}>Choose from Gallery</Text>
            </TouchableOpacity>
            <CustomButton
              title="Cancel"
              onPress={() => setShowImagePickerModal(false)}
              mainStyle={{
                borderRadius: 15,
              }}
            />
          </View>
        </Pressable>
      </Modal>
    </SafeAreaWrapper>
  );
};

export default UpdateProfileScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    scrollContainer: {
      paddingBottom: 40,
    },
    photoContainer: {
      alignItems: 'center',
      paddingVertical: 30,
    },
    photoCircle: {
      width: 120,
      height: 120,
      borderRadius: 60,
      position: 'relative',
    },
    profileImage: {
      width: '100%',
      height: '100%',
      borderRadius: 60,
    },
    placeholderCircle: {
      width: '100%',
      height: '100%',
      borderRadius: 60,
      backgroundColor: themeColor.primaryLight,
      justifyContent: 'center',
      alignItems: 'center',
    },
    placeholderText: {
      fontSize: 40,
      fontFamily: fontFamily.boldfont,
      color: themeColor.text,
    },
    editIconContainer: {
      position: 'absolute',
      bottom: 0,
      right: 0,
    },
    editIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: themeColor.backgroundColor2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    editIconText: {
      color: themeColor.white,
      fontSize: 16,
      fontFamily: fontFamily.boldfont,
    },
    formContainer: {
      paddingHorizontal: 20,
    },
    inputWrapper: {
      marginBottom: 16,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: themeColor.primary,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingHorizontal: 20,
      paddingVertical: 25,
      paddingBottom: 35,
    },
    modalTitle: {
      fontSize: 18,
      fontFamily: fontFamily.boldfont,
      color: themeColor.text,
      textAlign: 'center',
      marginBottom: 20,
    },
    modalButton: {
      backgroundColor: themeColor.primaryLight,
      borderRadius: 15,
      paddingVertical: 16,
      marginBottom: 12,
      alignItems: 'center',
    },
    modalButtonText: {
      fontSize: 16,
      fontFamily: fontFamily.semifont,
      color: themeColor.text,
    },
    cancelButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: themeColor.secondery,
    },
    cancelButtonText: {
      color: themeColor.secondery,
    },
  });

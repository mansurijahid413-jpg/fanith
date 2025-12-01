import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import React, { useMemo, useState } from 'react';
import { themeType } from '../../interface/theme.type';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import AuthWrapper from '../../components/layout/AuthWrapper';
import CustomButton from '../../components/buttons/CustomButton';
import { TUpdateProfilePhotoScreenStackProps } from '../../interface/navigation.type';
import { openGallery, openCamera, ImagePickerResult } from '../../components/media/ImagePickerComponent';
import { setProfilePhotoSkipped, setUserData, updateUser } from '../../store/AuthSlice';
import { navigateAndSimpleReset } from '../../utils/navigation.utils';
import { CameraIcon } from '../../assets/svg/AuthSvg';
import { useProfileUpdateMutation } from '@/service/rtkQuery/endpoints/authEndpoints';

const UpdateProfilePhotoScreen = ({ navigation, route }: TUpdateProfilePhotoScreenStackProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const dispatch = useDispatch();
    const { userId } = route.params || {}
    const [profileUpdate, profileUpdateRes] = useProfileUpdateMutation();

    const [selectedImage, setSelectedImage] = useState<ImagePickerResult | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleUploadPhoto = async () => {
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

    const handleTakePhoto = async () => {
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

    const handleSkip = () => {
        dispatch(setProfilePhotoSkipped(true));
        navigateAndSimpleReset('MainStack');
    };

    const handleContinue = async () => {
        if (!selectedImage) {
            return;
        }

        const currentUserId = user?.id || userId;

        console.log("Full user object:", user);
        console.log("userId from user?.id:", currentUserId);

        if (!currentUserId) {
            console.error('User ID not found in Redux state or route params');
            return;
        }

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', {
                uri: selectedImage.uri,
                type: selectedImage.mime,
                name: 'profile.jpg',
            } as any);

            console.log("formdata------>", formData);
            console.log("userId------>", currentUserId);

            const response = await profileUpdate({
                id: currentUserId,
                formData: formData,
            }).unwrap();
            console.log("profile Upload res---->", response);

            if (response?.success && response?.data) {
                dispatch(updateUser({
                    profilePhoto: response.data.profilePhoto,
                }));
            }

            dispatch(setProfilePhotoSkipped(true));
            navigateAndSimpleReset('MainStack');
        } catch (error) {
            console.error('Error uploading profile photo:', error);
        } finally {
            setIsUploading(false);
        }
    };


    console.log("selectedImage", selectedImage);


    return (
        <AuthWrapper
            title="Add Profile Photo"
            subtitle="This helps players recognize you."
            onBack={() => navigation.goBack()}
            showSkip={!selectedImage ? false : true}
            onSkip={handleSkip}
        >
            <View style={styles.container}>
                <TouchableOpacity
                    style={styles.photoCircle}
                    onPress={handleUploadPhoto}
                    activeOpacity={0.8}
                >
                    <View style={styles.photoCircleSmall}>
                        {selectedImage ? (
                            <Image
                                source={{ uri: selectedImage.uri }}
                                style={styles.profileImage}
                            />
                        ) : (
                            <CameraIcon fill={themeColor.lightBlack} />
                        )}
                    </View>
                </TouchableOpacity>

                <View style={styles.buttonContainer}>
                    <CustomButton
                        title="Upload Photo"
                        onPress={handleUploadPhoto}
                        mainStyle={{
                            backgroundColor: themeColor.secondery,
                            borderRadius: 20,
                            marginBottom: 15,
                        }}
                    />

                    <CustomButton
                        title="Take Photo"
                        onPress={handleTakePhoto}
                        mainStyle={{
                            backgroundColor: themeColor.gray,
                            borderRadius: 20,
                            marginBottom: 20,
                        }}
                        textStyle={{
                            color: themeColor.white,
                        }}
                    />

                    {selectedImage && (
                        <CustomButton
                            title="Continue"
                            onPress={handleContinue}
                            mainStyle={{
                                backgroundColor: themeColor.secondery,
                                borderRadius: 20,
                                marginBottom: 15,
                            }}
                            loading={profileUpdateRes?.isLoading}
                        />
                    )}
                    {!selectedImage && (
                        <TouchableOpacity onPress={handleSkip}>
                            <Text style={styles.skipText}>Skip for Now</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </AuthWrapper>
    );
};

export default UpdateProfilePhotoScreen;

const createStyle = (theme: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
            paddingHorizontal: 15,
            paddingTop: 40,
            alignItems: 'center',
        },
        photoCircle: {
            borderRadius: 105,
            marginBottom: 60,
            borderWidth: 2,
            padding: 5,
            borderColor: theme.primaryLight,

        },
        photoCircleSmall: {
            width: 190,
            height: 190,
            borderRadius: 95,
            backgroundColor: theme.primaryLight,
            justifyContent: 'center',
            alignItems: 'center',
        },
        profileImage: {
            width: '100%',
            height: '100%',
            borderRadius: 100,
        },
        cameraIconContainer: {
            justifyContent: 'center',
            alignItems: 'center',
        },
        cameraIcon: {
            width: 80,
            height: 80,
            justifyContent: 'center',
            alignItems: 'center',
        },
        cameraBody: {
            width: 60,
            height: 45,
            backgroundColor: theme.lightGray,
            borderRadius: 8,
            justifyContent: 'center',
            alignItems: 'center',
        },
        cameraLens: {
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: theme.gray,
            borderWidth: 2,
            borderColor: theme.white,
        },
        cameraTop: {
            position: 'absolute',
            top: 0,
            width: 30,
            height: 10,
            backgroundColor: theme.lightGray,
            borderTopLeftRadius: 4,
            borderTopRightRadius: 4,
        },
        buttonContainer: {
            width: '100%',
        },
        skipText: {
            color: theme.secondery,
            fontSize: 16,
            fontWeight: '600',
            textAlign: 'center',
            marginTop: 10,
        },
    });
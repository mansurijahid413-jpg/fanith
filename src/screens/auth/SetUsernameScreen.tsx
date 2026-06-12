import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React, { useMemo, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import AuthWrapper from '@/components/layout/AuthWrapper';
import CustomButton from '@/components/buttons/CustomButton';
import { themeType } from '@/interface/theme.type';
import CustomTextInput from '@/components/input/CustomTextInput';
import { useSetUsernameMutation, useSuggestUsernameMutation } from '@/service/rtkQuery/endpoints/authEndpoints';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useToastMessage } from '@/hooks/useToastMessage';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { setUserData } from '@/store/AuthSlice';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

const SetUsernameScreen = () => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const { referralCode: referralCodeFromStore } = useSelector((state: RootState) => state.ConfigManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [setUsername, { isLoading }] = useSetUsernameMutation();
    const [suggestUsername, { isLoading: isSuggesting }] = useSuggestUsernameMutation();
    const [username, setUsernameValue] = useState('');
    const [referralCode, setReferralCodeValue] = useState(referralCodeFromStore || '');
    const [error, setError] = useState('');
    const { showError, showSuccess } = useToastMessage();
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchSuggestion = async () => {
            const fullName = (user as any)?.fullName || (user as any)?.name || (user as any)?.firstName || '';
            if (fullName && !username && !isSuggesting) {
                try {
                    const res = await suggestUsername({ fullName }).unwrap();
                    const suggestedName = res?.data?.[0] || res?.[0] || res?.data?.username || res?.username || res?.data || res;
                    if (suggestedName && typeof suggestedName === 'string') {
                        setUsernameValue(suggestedName);
                    }
                } catch (e: any) {
                    console.log("Auto-suggest API error:", e);
                }
            }
        };
        fetchSuggestion();
    }, []);

    const validateUsername = (value: string) => {
        if (!value || value.trim().length === 0) {
            return 'Username is required';
        }
        if (value.length < 3) {
            return 'Username must be at least 3 characters';
        }
        if (value.length > 20) {
            return 'Username must be less than 20 characters';
        }
        if (!/^[a-zA-Z0-9_]+$/.test(value)) {
            return 'Username can only contain letters, numbers, and underscores';
        }
        return '';
    };

    const handleSetUsername = async () => {
        const validationError = validateUsername(username);
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            const payload: any = { username: username.trim().toLowerCase() };
            if (referralCode.trim()) {
                payload.referral = referralCode.trim();
            }
            const response = await setUsername(payload).unwrap();
            console.log('Set Username Response:', response);

            if (response?.success) {
                showSuccess(response?.message || 'Username set successfully');
                FirebaseAnalytics.logRegistrationStep('username_set');

                // Update user data in Redux
                if (user) {
                    dispatch(setUserData({
                        ...user,
                        username: username.trim().toLowerCase()
                    }));
                }

                // Navigate based on onboarding status
                if (response?.data?.user?.isOnboarded === false && response?.data?.user?.onboardingStep === 0) {
                    // navigateAndSimpleReset('UpdateProfilePhotoScreen', {
                    //     userId: response?.data?.user?.id,
                    //     profilePhoto: response?.data?.user?.profilePhoto,
                    // });
                    navigateAndSimpleReset('MainStack');
                } else if (response?.data?.user?.onboardingStep === 1) {
                    // navigateAndSimpleReset('TeamSelectionScreen');
                    navigateAndSimpleReset('MainStack');
                } else {
                    navigateAndSimpleReset('MainStack');
                }
            } else {
                showError(response?.message || 'Failed to set username');
            }
        } catch (error: any) {
            console.log('Error setting username:', error);
            const errorMessage = error?.data?.message || 'Failed to set username';
            setError(errorMessage);
            showError(errorMessage);
        }
    };

    const handleUsernameChange = (value: string) => {
        setUsernameValue(value);
        if (error) {
            setError('');
        }
    };

    return (
        <AuthWrapper
            title="Choose Your Username"
            subtitle="Pick a unique username to identify yourself in the community"
            onBack={() => { }}
        >
            <KeyboardAwareScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.scrollView}
                contentContainerStyle={styles.contentContainer}
            >
                <Text style={styles.infoText}>
                    Your username will be visible to other users and cannot be changed later.
                </Text>

                <CustomTextInput
                    label="Username"
                    placeholder="john_doe_123"
                    value={username}
                    onChangeText={handleUsernameChange}
                    errorMsg={error}
                    style={{ marginTop: vs(20) }}
                    maxLength={20}
                />

                <CustomTextInput
                    label="Referral Code (Optional)"
                    placeholder="Enter referral code"
                    value={referralCode}
                    onChangeText={setReferralCodeValue}
                    style={{ marginTop: vs(15) }}
                    maxLength={20}
                />

                <View style={styles.requirementWrapper}>
                    <Text style={styles.reqTitle}>Username requirements:</Text>
                    <Text style={styles.reqItem}>• 3-20 characters long</Text>
                    <Text style={styles.reqItem}>• Only letters, numbers, and underscores</Text>
                    <Text style={styles.reqItem}>• No spaces allowed</Text>
                </View>

                <CustomButton
                    title="Continue"
                    onPress={handleSetUsername}
                    mainStyle={{
                        backgroundColor: username.trim().length >= 3 ? themeColor.secondery : '#ADADAD',
                        marginTop: vs(30),
                        borderRadius: s(20),
                        opacity: username.trim().length >= 3 ? 1 : 0.5,
                    }}
                    loading={isLoading}
                    disable={username.trim().length < 3 || isLoading}
                />
            </KeyboardAwareScrollView>
        </AuthWrapper>
    );
};

export default SetUsernameScreen;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        scrollView: {
            flex: 1,
            paddingHorizontal: s(16),
        },
        contentContainer: {
            paddingTop: vs(20),
            paddingBottom: vs(40),
        },
        infoText: {
            color: themeColor.lightBlack,
            fontSize: fontSizes.FONT14,
            marginBottom: vs(10),
            fontFamily: fontFamily.normalfont,
            textAlign: 'center',
        },
        reqTitle: {
            marginTop: vs(20),
            fontSize: fontSizes.FONT14,
            fontFamily: fontFamily.semifont,
            color: themeColor.text,
            marginBottom: vs(8),
        },
        requirementWrapper: {
            marginTop: vs(10),
        },
        reqItem: {
            color: themeColor.lightBlack,
            fontSize: fontSizes.FONT12,
            fontFamily: fontFamily.normalfont,
            marginVertical: vs(2),
        },
    });

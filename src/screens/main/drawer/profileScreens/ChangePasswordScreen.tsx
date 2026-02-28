import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import AuthWrapper from '@/components/layout/AuthWrapper';
import CustomButton from '@/components/buttons/CustomButton';
import { themeType } from '@/interface/theme.type';
import CustomTextInput from '@/components/input/CustomTextInput';
import { useChangePasswordMutation } from '@/service/rtkQuery/endpoints/authEndpoints';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useToastMessage } from '@/hooks/useToastMessage';
import { useNavigation } from '@react-navigation/native';
import StackHeader from '@/components/headers/StackHeader';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const ChangePasswordScreen = () => {
    const navigation = useNavigation();
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [changePassword, { isLoading }] = useChangePasswordMutation();
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const { showError, showSuccess } = useToastMessage();

    const handleChangePassword = async () => {
        if (newPassword !== confirmPassword) {
            showError('New passwords do not match');
            return;
        }

        const payload = {
            oldPassword: oldPassword,
            newPassword: newPassword,
        };

        try {
            const response = await changePassword(payload).unwrap();
            console.log('Change Password Response:', response);

            if (response?.success) {
                showSuccess(response?.message || 'Password changed successfully');
                navigation.goBack();
            } else {
                showError(response?.message || 'Failed to change password');
            }
        } catch (error: any) {
            console.log('Error changing password:', error);
            showError(error?.data?.message || 'Failed to change password');
        }
    };

    const conditions = {
        length: newPassword.length >= 8,
        uppercase: /[A-Z]/.test(newPassword),
        number: /[0-9]/.test(newPassword),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
    };

    const allValid =
        oldPassword.length > 0 &&
        conditions.length &&
        conditions.uppercase &&
        conditions.number &&
        conditions.special &&
        newPassword === confirmPassword;

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title="Change Password" titleColor={themeColor.text} />
            <KeyboardAwareScrollView
                showsVerticalScrollIndicator={false}
                style={styles.scrollView}
                contentContainerStyle={styles.contentContainer}
            >
                <Text style={styles.subtitle}>
                    Enter your old password and choose a strong new password for your account.
                </Text>

                {/* OLD PASSWORD INPUT */}
                <CustomTextInput
                    label="Old Password"
                    placeholder="********"
                    mode="password"
                    value={oldPassword}
                    onChangeText={setOldPassword}
                    style={{ marginTop: vs(20) }}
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

                {/* NEW PASSWORD INPUT */}
                <CustomTextInput
                    label="New Password"
                    placeholder="********"
                    mode="password"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    style={{ marginTop: vs(20) }}
                />

                {/* CONFIRM NEW PASSWORD */}
                <CustomTextInput
                    label="Confirm New Password"
                    placeholder="********"
                    mode="password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    style={{ marginTop: vs(20) }}
                />

                {/* VALIDATION SECTION */}
                <Text style={styles.reqTitle}>New password must contain:</Text>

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
                    title="Change Password"
                    onPress={handleChangePassword}
                    mainStyle={{
                        backgroundColor: allValid ? themeColor.secondery : '#ADADAD',
                        marginTop: vs(30),
                        borderRadius: s(20),
                        opacity: allValid ? 1 : 0.5,
                    }}
                    loading={isLoading}
                    disable={!allValid || isLoading}
                />
            </KeyboardAwareScrollView>
        </SafeAreaWrapper>
    );
};

export default ChangePasswordScreen;

/** Requirement Row Component */
const renderRequirement = (label: string, isValid: boolean, themeColor: themeType) => (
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

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        scrollView: {
            flex: 1,
        },
        contentContainer: {
            paddingHorizontal: s(16),
            paddingTop: vs(20),
            paddingBottom: vs(40),
        },
        subtitle: {
            color: themeColor.lightBlack,
            fontSize: fontSizes.FONT14,
            marginBottom: vs(10),
            fontFamily: fontFamily.normalfont,
        },
        reqTitle: {
            marginTop: vs(20),
            fontSize: fontSizes.FONT14,
            fontFamily: fontFamily.semifont,
            color: themeColor.text,
        },
        requirementWrapper: {
            marginTop: vs(10),
        },
        forgotPasswordButton: {
            alignSelf: 'flex-end',
            marginTop: vs(8),
            marginBottom: vs(15),
        },
        forgotLinkText: {
            color: themeColor.secondery,
            fontFamily: fontFamily.semifont,
            fontSize: ms(13),
            textDecorationLine: 'underline',
        },
    });

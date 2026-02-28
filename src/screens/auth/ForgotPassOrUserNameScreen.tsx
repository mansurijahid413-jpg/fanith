import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Alert,
    Clipboard,
} from 'react-native'
import React, { useMemo, useState, useEffect, useRef } from 'react'
import { TForgotPassOrUserNameScreenStackProps } from '@/interface/navigation.type'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'
import AuthWrapper from '@/components/layout/AuthWrapper'
import CustomTextInput from '@/components/input/CustomTextInput'
import CustomMobileNumberInput from '@/components/input/CustomMobileNumberInput'
import CustomButton from '@/components/buttons/CustomButton'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { useForgotPasswordMutation, useForgotUsernameMutation, useVerifyPasswordOtpMutation, useVerifyUsernameOtpMutation } from '@/service/rtkQuery/endpoints/authEndpoints'
import { OtpInput } from 'react-native-otp-entry'
import { useToastMessage } from '@/hooks/useToastMessage'
import { CheckIcon, CheckIconCopy, CopyIcon } from '@/assets/svg/AuthSvg'
import ReactNativeHapticFeedback from 'react-native-haptic-feedback'
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const ForgotPassOrUserNameScreen = ({ route, navigation }: TForgotPassOrUserNameScreenStackProps) => {
    const { type } = route.params || {}; // username / password
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const [inputValue, setInputValue] = useState('');
    const [formattedPhoneNumber, setFormattedPhoneNumber] = useState('');
    const [countryCode, setCountryCode] = useState('+91');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState<'input' | 'otp' | 'username'>('input');
    const [identifierType, setIdentifierType] = useState<'email' | 'mobile' | null>(null);
    const [recoveredUsername, setRecoveredUsername] = useState('');
    const [copied, setCopied] = useState(false);

    // Resend Timer State
    const [timer, setTimer] = useState(30);
    const [canResend, setCanResend] = useState(false);
    const timerRef = useRef<any>(null);

    const { showSuccess, showError } = useToastMessage();
    const [forgotUsername, { isLoading: isForgotLoading }] = useForgotUsernameMutation();
    const [verifyOtp, { isLoading: isVerifyLoading }] = useVerifyUsernameOtpMutation();

    const [forgotPassword, { isLoading: isForgotPasswordLoading }] = useForgotPasswordMutation();
    const [verifyPasswordOtp, { isLoading: isVerifyPasswordLoading }] = useVerifyPasswordOtpMutation();

    useEffect(() => {
        if (step === 'otp' && timer > 0) {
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
    }, [timer, step]);

    const hapticOptions = {
        enableVibrateFallback: true,
        ignoreAndroidSystemSettings: false,
    };


    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isPhoneIdentifier = (identifier: string) => {
        return identifier.length === 10 && /^\d+$/.test(identifier);
    };

    const handleSend = async () => {
        let currentType: 'email' | 'mobile' | null = null;
        const identifier = inputValue.trim();

        if (emailRegex.test(identifier)) {
            currentType = 'email';
        } else if (isPhoneIdentifier(identifier)) {
            currentType = 'mobile';
        } else {
            Alert.alert('Invalid Input', 'Please enter a valid email or mobile number.');
            return;
        }

        setIdentifierType(currentType);

        try {
            const finalIdentifier = currentType === 'email' ? identifier.toLowerCase() : (countryCode + identifier);
            console.log("identifier", finalIdentifier, currentType);
            const res = await forgotUsername({
                identifier: finalIdentifier,
                type: currentType,
            }).unwrap();

            if (res?.success) {
                setStep('otp');
                setTimer(30);
                setCanResend(false);
            } else {
                Alert.alert('Error', res?.message || 'Something went wrong.');
            }
        } catch (error: any) {
            console.log("Errror----->", error);

        }
    };


    const handlePasswordSend = async () => {
        let currentType: 'email' | 'mobile' | null = null;
        const identifier = inputValue.trim();

        if (emailRegex.test(identifier)) {
            currentType = 'email';
        } else if (isPhoneIdentifier(identifier)) {
            currentType = 'mobile';
        } else {
            Alert.alert('Invalid Input', 'Please enter a valid email or mobile number.');
            return;
        }

        setIdentifierType(currentType);

        try {
            const finalIdentifier = currentType === 'email' ? identifier.toLowerCase() : (countryCode + identifier);
            console.log("identifier", finalIdentifier, currentType);
            const res = await forgotPassword({
                identifier: finalIdentifier,
                type: currentType,
            }).unwrap();
            console.log("res", res);

            if (res?.success) {
                setStep('otp');
                setTimer(30);
                setCanResend(false);
            } else {
                Alert.alert('Error', res?.message || 'Something went wrong.');
            }
        } catch (error: any) {
            Alert.alert('Error', error?.data?.message || 'Failed to send request.');
        }
    };

    const handleVerifyOtp = async () => {
        if (otp.length !== 6) {
            Alert.alert('Invalid OTP', 'Please enter a 6-digit OTP.');
            return;
        }
        if (!identifierType) return;

        try {
            const identifierText = inputValue.trim();
            const finalIdentifier = identifierType === 'email' ? identifierText.toLowerCase() : (countryCode + identifierText);
            const res = await verifyOtp({
                identifier: finalIdentifier,
                code: otp,
                type: identifierType,
            }).unwrap();

            if (res?.success && res?.data?.username) {
                setRecoveredUsername(res.data.username);
                setStep('username'); // Show username UI
            } else {
                Alert.alert('Error', res?.message || 'Verification failed.');
            }
        } catch (error: any) {
            Alert.alert('Error', error?.data?.message || 'Verification failed.');
        }
    };

    const handleVerifyPasswordOtp = async () => {
        console.log("calledlhjfjbdkfhdjk");

        if (otp.length !== 6) {
            Alert.alert('Invalid OTP', 'Please enter a 6-digit OTP.');
            return;
        }
        if (!identifierType) return;

        try {
            const identifierText = inputValue.trim();
            const finalIdentifier = identifierType === 'email' ? identifierText.toLowerCase() : (countryCode + identifierText);
            console.log("identifier", finalIdentifier);

            const res = await verifyPasswordOtp({
                identifier: finalIdentifier,
                code: otp,
                type: identifierType,
            }).unwrap();

            console.log("res-------- passss--->", res);


            if (res?.success && res?.data) {
                navigation.navigate('SetPasswordScreen', { userId: res.data.userId, isForgot: true, verificationToken: res.data.verificationToken });

            } else {
                // showError(res?.message || 'Verification failed.');
            }
        } catch (error: any) {
            showError(error?.data?.message || 'Verification failed.');
        }
    };

    const handleResendOtp = () => {
        if (!canResend) return;
        if (type === 'password') {
            handlePasswordSend();
        } else {
            handleSend();
        }
    };

    return (
        <AuthWrapper
            title={step === 'username' ? 'Your Username' : `Forgot ${type === 'password' ? 'Password' : 'Username'}`}
            subtitle={
                step === 'username'
                    ? `@${recoveredUsername}`
                    : type === 'username'
                        ? 'We’ll help you recover your username.'
                        : 'We’ll send a code to help you reset your password.'
            }
            onBack={() => navigation.goBack()}
        >
            <KeyboardAwareScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
            >
                <View style={styles.container}>

                    {/* ---------------- STEP 1 : INPUT ---------------- */}
                    {step === 'input' && (
                        <>
                            {isPhoneIdentifier(inputValue) ? (
                                <CustomMobileNumberInput
                                    label="Phone Number or Email"
                                    placeholder="00000 00000"
                                    value={inputValue}
                                    autoFocus
                                    onChangeText={text => {
                                        setInputValue(text);
                                        if (!isPhoneIdentifier(text)) {
                                            setFormattedPhoneNumber('');
                                        }
                                    }}
                                    onChangeFormattedText={text => setFormattedPhoneNumber(text)}
                                    onChangeCountryCode={(code: string) => setCountryCode(code)}
                                    // errorMsg={touched.identifier ? (errors.identifier as string) : ''}
                                    isRequired
                                    style={styles.inputWrapper}
                                />
                            ) : (
                                <CustomTextInput
                                    label="Phone Number or Email"
                                    placeholder="Enter mobile number or email"
                                    value={inputValue}
                                    autoFocus
                                    onChangeText={text => {
                                        const trimmed = text.trim();
                                        setInputValue(trimmed);
                                        if (!isPhoneIdentifier(trimmed)) {
                                            setFormattedPhoneNumber('');
                                        }
                                    }}
                                    keyboardType="email-address"
                                    // errorMsg={touched.identifier ? (errors.identifier as string) : ''}
                                    isRequired
                                    style={styles.inputWrapper}
                                />
                            )}

                            <CustomButton
                                title={isForgotLoading ? 'Sending...' :
                                    type === 'password' ? 'Send Code' : 'Send Username'}
                                onPress={type === 'password' ? handlePasswordSend : handleSend}
                                disable={isForgotLoading}
                                loading={isForgotPasswordLoading}
                                mainStyle={styles.verifyButton}
                            />
                        </>
                    )}
                    {/* ---------------- STEP 3 : SHOW USERNAME ---------------- */}
                    {step === 'username' && (
                        <View style={{ width: '100%', alignItems: 'center', marginTop: vs(30) }}>

                            <TouchableOpacity
                                style={styles.usernameBox}
                                onPress={() => {
                                    Clipboard.setString(recoveredUsername);
                                    ReactNativeHapticFeedback.trigger('impactLight', hapticOptions);
                                    setCopied(true);
                                    showSuccess('Copied!');
                                    setTimeout(() => setCopied(false), 1500);
                                }}
                            >
                                <Text style={styles.usernameText}>
                                    {copied ? `@${recoveredUsername}` : `@${recoveredUsername}`}
                                </Text>
                                <View style={styles.copyIconContainer}>
                                    {copied ? <CheckIconCopy fill={themeColor.secondery} /> : <CopyIcon fill={themeColor.secondery} />}
                                </View>
                            </TouchableOpacity>

                            <CustomButton
                                title="Continue to Login"
                                onPress={() => navigation.goBack()}
                                mainStyle={styles.verifyButton}
                            />
                        </View>
                    )}
                </View>
                {step === 'otp' && (
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>

                            <OtpInput
                                numberOfDigits={6}
                                focusColor={themeColor.secondery}
                                focusStickBlinkingDuration={500}
                                onTextChange={setOtp}
                                theme={{
                                    containerStyle: styles.otpContainer,
                                    pinCodeContainerStyle: styles.pinCodeContainer,
                                    pinCodeTextStyle: styles.pinCodeText,
                                }}
                            />

                            <Text style={styles.resendText}>Didn't Receive the code?</Text>

                            <TouchableOpacity
                                onPress={handleResendOtp}
                                disabled={!canResend}
                            >
                                <Text style={[styles.resendLink, !canResend && styles.disabledText]}>
                                    Resend OTP {!canResend && `(${timer} s)`}
                                </Text>
                            </TouchableOpacity>

                            <CustomButton
                                title={isVerifyLoading ? 'Verifying...' : 'Verify'}
                                onPress={type === 'username' ? handleVerifyOtp : handleVerifyPasswordOtp}
                                mainStyle={styles.verifyButton}
                                disable={isVerifyLoading}
                                loading={isVerifyPasswordLoading}
                            />
                        </View>
                    </View>
                )}
            </KeyboardAwareScrollView>
        </AuthWrapper>
    )
}

export default ForgotPassOrUserNameScreen

// ---------------- STYLES ----------------
const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        scrollContainer: {
            flexGrow: 1,
        },
        container: {
            paddingHorizontal: s(15),
            marginTop: vs(20),
            flex: 1,

        },
        inputWrapper: {
            marginBottom: vs(20),
        },
        button: {
            backgroundColor: themeColor.secondery,
            borderRadius: s(20),
        },
        otpContainer: {
            width: '100%',
            marginBottom: vs(20),
        },
        pinCodeContainer: {
            backgroundColor: themeColor.primary,
            borderColor: themeColor.primaryLight,
            borderRadius: s(10),
            width: s(45),
            height: vs(50),
        },
        pinCodeText: {
            color: themeColor.text,
        },
        resendLink: {
            color: themeColor.secondery,
            marginTop: vs(10),
            marginBottom: vs(20),
        },
        verifyButton: {
            backgroundColor: themeColor.secondery,
            width: '100%',
            borderRadius: s(20),
        },
        modalTitle: {
            fontSize: ms(24),
            fontWeight: 'bold',
            color: themeColor.text,
            marginBottom: vs(10),
        },
        modalSubtitle: {
            color: '#AAAAAA',
            marginBottom: vs(20),
        },
        usernameBox: {
            backgroundColor: '#D5D5D5',
            width: '100%',
            padding: s(15),
            borderRadius: s(12),
            alignItems: 'center',
            marginBottom: vs(20),
            flexDirection: 'row',
            justifyContent: 'space-between',
        },
        usernameText: {
            color: '#000',
            fontSize: ms(18),
            fontWeight: '600',
        },
        modalOverlay: {
            flex: 1,
            justifyContent: 'flex-end',
            alignItems: 'center',
        },
        modalContent: {
            width: '100%',
            backgroundColor: themeColor.primary,
            borderTopRightRadius: 20,
            borderTopLeftRadius: 20,
            padding: s(20),
            alignItems: 'center',
            rowGap: 20,
            borderTopWidth: 1,
            borderRightWidth: 1,
            borderLeftWidth: 1,
            borderColor: themeColor.text,
        },
        resendText: {
            color: themeColor.text,
            marginBottom: vs(5),
        },
        copyIconContainer: {
        },
        disabledText: {
            color: themeColor.gray,
        },
    });

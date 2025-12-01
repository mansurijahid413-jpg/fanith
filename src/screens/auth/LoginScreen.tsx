import {
    Image,
    Pressable,
    ScrollView,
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
import { useLoginMutation } from '../../service/rtkQuery/endpoints/authEndpoints';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { setUserData } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';

const LoginScreen = ({ navigation }: TLoginScreenStackProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const dispatch = useDispatch();
    const [loginMutation, loginres] = useLoginMutation();

    const handleLogin = async (
        values: typeof loginInitialValues,
        { setFieldError }: any
    ) => {
        const payload = {
            identifier: /[a-zA-Z]/.test(values.identifier)
                ? values.identifier.toLocaleLowerCase()
                : values.identifier,
            password: values.password,
        };

        try {
            console.log("payload login ----->", payload);

            const res = await loginMutation(payload).unwrap();
            console.log("Login success:", res);

            if (res?.success && res?.data) {
                dispatch(setUserData(res?.data));
                await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
                navigateAndSimpleReset('MainStack');
            }
        } catch (error: any) {
            console.log("Login API error:", error);

            const msg = error?.data?.message?.toLowerCase() || "";

            if (
                msg.includes("email") ||
                msg.includes("username") ||
                msg.includes("user") ||
                msg.includes("account") ||
                msg.includes("not found")
            ) {
                setFieldError("identifier", error?.data?.message);
                return;
            }
            if (msg.includes("password") || msg.includes("incorrect")) {
                setFieldError("password", error?.data?.message);
                return;
            }

            setFieldError("identifier", error?.data?.message || "Login failed");
        }
    };


    const handleGoogleLogin = () => {
        console.log('Google Login Pressed');
    };

    const handleForgotPassword = () => {
        console.log('Forgot Password Pressed');
    };

    const handleSignUp = () => {
        navigation.replace('SignUpScreen');
    };
    const handleOtpLogin = () => {
        console.log('OTP Login Pressed');
    };

    return (
        <AuthWrapper
            title="Welcome Back"
            subtitle="Sign in to continue your journey"
            onBack={() => navigation.goBack()}
        >
            <View style={styles.container}>
                <Formik
                    initialValues={loginInitialValues}
                    validationSchema={loginValidationSchema}
                    onSubmit={(values, helpers) => handleLogin(values, helpers)}
                >

                    {({
                        handleChange,
                        handleBlur,
                        handleSubmit,
                        values,
                        errors,
                        touched,
                    }) => (

                        <KeyboardAwareScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContainer}
                        >
                            {/* Email Input */}
                            <CustomTextInput
                                label="Email"
                                placeholder="Enter username, phone or email"
                                value={values.identifier}
                                onChangeText={(text) => handleChange('identifier')(text.trim())}
                                keyboardType="email-address"
                                errorMsg={touched.identifier ? errors.identifier : ''}
                                isRequired
                                style={styles.inputWrapper}
                            />

                            {/* Password Input */}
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

                            {/* Forgot Password */}
                            <View style={styles.forgotCredentialsContainer}>
                                <Pressable
                                    onPress={() => navigation.navigate('ForgotPassOrUserNameScreen', { type: 'username' })}
                                    style={styles.forgotPasswordButton}
                                >
                                    <Text style={styles.forgotPasswordText}>
                                        Forgot Username?
                                    </Text>
                                </Pressable>
                                <Pressable
                                    onPress={() => navigation.navigate('ForgotPassOrUserNameScreen', { type: 'password' })}
                                    style={styles.forgotPasswordButton}
                                >
                                    <Text style={styles.forgotPasswordText}>
                                        Forgot Password?
                                    </Text>
                                </Pressable>
                            </View>

                            <Pressable style={styles.otpButton} onPress={handleOtpLogin}><Text style={styles.otpButtonText}>or log in with OTP</Text></Pressable>

                            {/* Login Button */}
                            <CustomButton
                                title="Log In"
                                onPress={() => handleSubmit()}
                                mainStyle={{
                                    backgroundColor: themeColor.secondery,
                                    borderRadius: 20,
                                    marginTop: 10,
                                }}
                                loading={loginres.isLoading}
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
                                        style={[styles.socialIconWrapper, { backgroundColor: themeColor.primaryLight }]}
                                        onPress={() => { }}
                                    >
                                        <GoogleIcon />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.socialIconWrapper, { backgroundColor: themeColor.primaryLight }]}
                                        onPress={() => { }}
                                    >
                                        <AppleIcon fill={themeColor.text} />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.socialIconWrapper, { backgroundColor: themeColor.primaryLight }]}
                                        onPress={() => { }}
                                    >
                                        <MicrosoftIcon />
                                    </TouchableOpacity>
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
            marginBottom: 20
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
            paddingHorizontal: 10
        },
        otpButton: {
            marginVertical: 15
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
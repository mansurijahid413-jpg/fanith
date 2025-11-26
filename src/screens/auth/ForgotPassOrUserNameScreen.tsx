import { StyleSheet, View } from 'react-native'
import React, { useMemo, useState } from 'react'
import { TForgotPassOrUserNameScreenStackProps } from '@/interface/navigation.type'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'
import AuthWrapper from '@/components/layout/AuthWrapper'
import CustomTextInput from '@/components/input/CustomTextInput'
import CustomButton from '@/components/buttons/CustomButton'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'

const ForgotPassOrUserNameScreen = ({ route, navigation }: TForgotPassOrUserNameScreenStackProps) => {
    const { type } = route.params || {};
    const { themeColor } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [inputValue, setInputValue] = useState('');

    const handleSend = () => {
        console.log('Input Value:', inputValue);
        console.log('Type:', type);
    };

    return (
        <AuthWrapper
            title={`Forgot ${type === 'password' ? 'Password' : 'Username'}`}
            subtitle={`${type === 'username' ? 'We’ll help you recover your username.' : 'We’ll send a code to help you reset your password.'}`}
            onBack={() => navigation.goBack()}
        >
            <KeyboardAwareScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
            >
                <View style={styles.container}>
                    <CustomTextInput
                        label="Phone Number or Email"
                        placeholder="Enter phone number or email"
                        value={inputValue}
                        onChangeText={setInputValue}
                        style={styles.inputWrapper}
                    />

                    <CustomButton
                        title={`Send ${type === 'password' ? 'Code' : 'Username'}`}
                        onPress={handleSend}
                        mainStyle={styles.button}
                    />
                </View>
            </KeyboardAwareScrollView>
        </AuthWrapper>
    )
}

export default ForgotPassOrUserNameScreen

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        scrollContainer: {
            flexGrow: 1,
        },
        container: {
            paddingHorizontal: 15,
            marginTop: 20,
        },
        inputWrapper: {
            marginBottom: 20,
        },
        button: {
            backgroundColor: themeColor.secondery,
            borderRadius: 20,
        }
    })
import { StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
import { TMianAuthScreenStackProps } from '../../interface/navigation.type';
import { RootState } from '../../store';
import { useSelector } from 'react-redux';
import { themeType } from '../../interface/theme.type';
import CustomButton from '../../components/buttons/CustomButton';
import { AppleIcon, GoogleIcon, MicrosoftIcon } from '../../assets/svg/AuthSvg';
import AuthWrapper from '../../components/layout/AuthWrapper';

const MianAuthScreen = ({ navigation }: TMianAuthScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);

  const styles = useMemo(() => createStyles(themeColor), [themeColor]);

  return (
    <AuthWrapper
      title="Join the FanTribe"
      subtitle="Build your tribe. Earn your place."
      onBack={() => navigation.goBack()}
    >
      <Text style={[styles.subtitle, { color: themeColor.white }]}>
        Sign up with
      </Text>

      {/* Auth Buttons */}
      <View style={styles.btnContainer}>
        <CustomButton
          title="Continue with Google"
          icon={<GoogleIcon />}
          mainStyle={[
            styles.socialBtn,
            { backgroundColor: themeColor.primaryLight },
          ]}
          textStyle={{ color: themeColor.text }}
          onPress={() => { }}
        />

        <CustomButton
          title="Continue with Apple"
          icon={<AppleIcon fill={themeColor.text} />}
          mainStyle={[
            styles.socialBtn,
            { backgroundColor: themeColor.primaryLight },
          ]}
          textStyle={{ color: themeColor.text }}
          onPress={() => { }}
        />

        <CustomButton
          title="Continue with Microsoft"
          icon={<MicrosoftIcon />}
          mainStyle={[
            styles.socialBtn,
            { backgroundColor: themeColor.primaryLight },
          ]}
          textStyle={{ color: themeColor.text }}
          onPress={() => { }}
        />

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.line} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.line} />
        </View>

        {/* Create Account Button */}
        <CustomButton
          title="Create Account"
          mainStyle={[
            styles.createBtn,
            { backgroundColor: themeColor.secondery },
          ]}
          onPress={() => {
            navigation.navigate('SignUpScreen');
          }}
        />
      </View>

      {/* Footer Links */}
      <View style={styles.bottomText}>
        <Text style={styles.infoText}>
          By creating an account, you agree to our{' '}
          <Text style={styles.link}>Terms & Conditions</Text> and{' '}
          <Text style={styles.link}>Privacy Policy</Text>
        </Text>

        <Text style={styles.footerRow}>
          Already have an account? <Text style={styles.link} onPress={() => navigation.replace('LoginScreen')}>Sign In</Text>
        </Text>

        <Text style={[styles.link, { marginTop: 5 }]}>Continue as Guest</Text>
      </View>
    </AuthWrapper>
  );
};

export default MianAuthScreen;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    subtitle: {
      marginTop: 8,
      color: theme.gray,
      fontSize: 14,
      textAlign: 'center',
    },
    btnContainer: {
      paddingHorizontal: 20,
      marginTop: 30,
    },
    socialBtn: {
      backgroundColor: theme.primaryLight,
      marginTop: 15,
      borderRadius: 20,
    },
    dividerRow: {
      marginTop: 25,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    line: {
      flex: 1,
      height: 1,
      backgroundColor: theme.lightText,
    },
    orText: {
      marginHorizontal: 10,
      color: theme.lightText,
      fontWeight: '600',
    },
    createBtn: {
      marginTop: 30,
      backgroundColor: theme.secondery,
      borderRadius: 20,
    },
    bottomText: {
      alignItems: 'center',
      marginTop: 25,
      paddingHorizontal: 30,
    },
    infoText: {
      fontSize: 12,
      color: theme.text,
      textAlign: 'center',
      width: '70%',
    },
    link: {
      color: theme.secondery,
      fontWeight: '600',
    },
    footerRow: {
      marginTop: 20,
      color: theme.text,
      fontSize: 14,
    },
  });

import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { AppLogo, BackArrow } from '../../assets/svg/AuthSvg';
import { themeType } from '../../interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { HeaderNavBackIcon } from '@/assets/svg/MainSvg';

interface AuthHeaderProps {
  onBack?: () => void;
  onSkip?: () => void;
  showBack?: boolean;
  showSkip?: boolean;
  skipText?: string;
  title?: string;
  containerStyle?: object;
  titleStyle?: object;
  skipStyle?: object;
  backIcon?: React.ReactNode;
}

const AuthHeader: React.FC<AuthHeaderProps> = ({
  onBack,
  onSkip,
  showBack = true,
  showSkip = false,
  skipText = 'Skip',
  title = '',
  containerStyle = {},
  titleStyle = {},
  skipStyle = {},
  backIcon,
}) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  return (
    <View style={[styles.container, containerStyle]}>
      {/* Left Back Button */}
      {showBack ? (
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          {backIcon ? backIcon : <HeaderNavBackIcon fill={themeColor.text} />}
        </TouchableOpacity>
      ) : (
        <View style={{ width: 40 }} />
      )}
      {/* Center Logo & Title */}
      <View style={styles.centerWrapper}>
        <AppLogo />
        {/* {!!title && <Text style={[styles.title, titleStyle]}>{title}</Text>} */}
      </View>

      {/* Right Skip */}
      {showSkip ? (
        <TouchableOpacity onPress={onSkip}>
          <Text style={[styles.skipText, skipStyle]}>{skipText}</Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: 40 }} />
      )}
    </View>
  );
};

export default AuthHeader;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    container: {
      height: 70,
      backgroundColor: theme.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 30
    },

    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: theme.secondery,
      alignItems: 'center',
      justifyContent: 'center',
    },

    defaultBackIcon: {
      color: '#C04E41',
      fontSize: 22,
    },

    centerWrapper: {
      alignItems: 'center',
      justifyContent: 'center',
    },

    logo: {
      width: 40,
      height: 40,
      marginBottom: 4,
    },

    title: {
      color: theme.text,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: 1,
    },

    skipText: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '500',
    },
  });

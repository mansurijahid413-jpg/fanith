import {
  KeyboardTypeOptions,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import ErrorText from '../layout/error/ErrorText';
import { themeType } from '../../interface/theme.type';
import { fontFamily } from '../../utils/fontIcon.utils';
import {
  CalenderIcon,
  EyeClosed,
  EyeOpen,
  LockIcon,
} from '../../assets/svg/AuthSvg';
import { SearchIcon } from '@/assets/svg/MainSvg';

type params = {
  name?: string;
  placeholder: string;
  errorMsg?: string;
  label?: string;
  mode?: 'text' | 'date' | 'password' | 'search';
  keyboardType?: KeyboardTypeOptions;
  InputStyle?: TextStyle;
  onChangeText: (e: string) => void;
  isEditable?: boolean;
  containerStyle?: ViewStyle;
  style?: ViewStyle;
  value: string;
  onRightPress?: () => void;
  isRequired?: boolean;
  labelStyle?: TextStyle;
  labelRight?: React.ReactNode;
  maxLength?: number;
} & TextInputProps;

export default function CustomTextInput({
  name,
  placeholder,
  errorMsg = '',
  label = '',
  mode = 'text',
  keyboardType,
  InputStyle,
  onChangeText,
  isEditable = true,
  containerStyle,
  style,
  value,
  onRightPress,
  isRequired = false,
  labelStyle,
  labelRight,
  maxLength,
  ...props
}: params) {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const [secure, setSecure] = useState(mode === 'password');
  const [isFocused, setIsFocused] = useState(false);

  const renderLeftIcon = () => {
    if (mode === 'password')
      return <LockIcon width={20} height={20} fill={themeColor.text} />;
    if (mode === 'date')
      return <CalenderIcon width={20} height={20} fill={themeColor.text} />;
    // if (mode === 'search')
    //   return <SearchIcon width={20} height={20} fill={themeColor.text} />;
    return null;
  };

  const renderRightIcon = () => {
    if (mode === 'password') {
      return (
        <Pressable onPress={() => setSecure(!secure)}>
          {secure ? (
            <EyeClosed width={22} height={22} fill={themeColor.text} />
          ) : (
            <EyeOpen width={22} height={22} fill={themeColor.text} />
          )}
        </Pressable>
      );
    }

    if (mode === 'date') {
      return (
        <Pressable onPress={onRightPress}>
          <CalenderIcon width={22} height={22} fill={themeColor.text} />
        </Pressable>
      );
    }
    if (mode === 'search') {
      return (
        <SearchIcon width={24} height={24} fill={themeColor.text} />
      );
    }

    return null;
  };

  return (
    <View style={[style]}>
      {label !== '' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
          <Text style={[styles.label, labelStyle, { marginBottom: 0 }]}>
            {label}
            {isRequired && <Text style={{ color: themeColor.red }}>*</Text>}
          </Text>
          {labelRight && <View>{labelRight}</View>}
        </View>
      )}

      <Pressable
        onPress={onRightPress}
        disabled={isEditable || !onRightPress}
        style={[
          styles.container,
          {
            borderColor: isFocused ? themeColor.primary : 'transparent',
          },
          containerStyle,
        ]}
      >
        {mode !== 'text' && (
          <View style={styles.leftIcon}>{renderLeftIcon()}</View>
        )}

        <TextInput
          {...props}
          style={[
            styles.textInput,
            {
              color: isEditable ? themeColor.text : themeColor.gray,
            },
            InputStyle,
          ]}
          value={value}
          placeholder={placeholder}
          onChangeText={onChangeText}
          onFocus={(e) => {
            setIsFocused(true);
            if (props.onFocus) props.onFocus(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            if (props.onBlur) props.onBlur(e);
          }}
          placeholderTextColor={'grey'}
          secureTextEntry={secure}
          keyboardType={keyboardType ?? 'default'}
          editable={isEditable}
          maxLength={maxLength}
        />

        {/* Right icon */}
        <View style={styles.rightIcon}>{renderRightIcon()}</View>
      </Pressable>

      {errorMsg ? <ErrorText errorMsg={errorMsg} /> : null}
    </View>
  );
}

const createStyle = (Colors: themeType) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      borderRadius: 20,
      paddingHorizontal: 14,
      backgroundColor: Colors.primaryLight,
      height: 52,
    },
    leftIcon: {
      width: 24,
      alignItems: 'flex-start',
      marginRight: 10,
    },
    rightIcon: {
      width: 30,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textInput: {
      flex: 1,
      fontFamily: fontFamily.normalfont,
      fontSize: 14,
      height: 50,
      color: Colors.text,
    },
    label: {
      color: Colors.text,
      fontFamily: fontFamily.semifont,
      fontSize: 13,
      fontWeight: 700,
      marginBottom: 5,
      marginLeft: 5,
    },
  });

import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import PhoneInput from '@perttu/react-native-phone-number-input';
import { fontFamily } from '../../utils/fontIcon.utils';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import ErrorText from '../layout/error/ErrorText';
import { themeType } from '@/interface/theme.type';

type Props = {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onChangeFormattedText?: (text: string) => void;
  onChangeCountryCode?: (text: string) => void;
  errorMsg?: string;
  isRequired?: boolean;
  containerStyle?: object;
  style?: object;
  autoFocus?: boolean;
  labelRight?: React.ReactNode;
};

export default function CustomMobileNumberInput({
  label = 'Phone Number',
  placeholder = '00000 00000',
  value,
  onChangeText,
  onChangeFormattedText,
  onChangeCountryCode,
  errorMsg,
  isRequired,
  containerStyle,
  style,
  autoFocus = false,
  labelRight,
}: Props) {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const phoneInput = useRef<PhoneInput>(null);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[style]}>
      {label !== '' && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.label}>
            {label}
            {isRequired && <Text style={{ color: themeColor.red }}>*</Text>}
          </Text>
          {labelRight && labelRight}
        </View>
      )}

      <View
        style={[
          styles.inputWrapper,
          {
            borderColor: isFocused ? themeColor.primary : 'transparent',
          },
          containerStyle,
        ]}
      >
        <PhoneInput
          ref={phoneInput}
          defaultCode="IN"
          layout="first"
          value={value}
          onChangeText={text => onChangeText(text)}
          onChangeFormattedText={text => {
            if (onChangeFormattedText) onChangeFormattedText(text);
          }}
          onChangeCountry={country => {
            if (onChangeCountryCode) onChangeCountryCode('+' + country.callingCode[0]);
          }}
          textInputProps={{
            placeholder,
            keyboardType: 'number-pad',
            maxLength: 10,
            onFocus: () => setIsFocused(true),
            onBlur: () => setIsFocused(false),
            autoFocus,
          }}
          textInputStyle={styles.textInput}
          codeTextStyle={styles.codeText}
          flagButtonStyle={styles.flagButton}
          countryPickerButtonStyle={styles.countryButton}
          containerStyle={styles.phoneContainer}
          textContainerStyle={styles.textContainer}
          disableArrowIcon={false}
        />
      </View>

      {errorMsg ? <ErrorText errorMsg={errorMsg} /> : null}
    </View>
  );
}

const createStyle = (Colors: themeType) =>
  StyleSheet.create({
    label: {
      color: Colors.text,
      fontFamily: fontFamily.semifont,
      fontSize: 13,
      fontWeight: '700',
      marginBottom: 5,
      marginLeft: 5,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      borderRadius: 20,
      paddingHorizontal: 10,
      backgroundColor: Colors.primaryLight,
      height: 52,
      borderWidth: 1.4,
    },
    phoneContainer: {
      backgroundColor: 'transparent',
      width: '100%',
      height: 50,
    },
    textContainer: {
      backgroundColor: 'transparent',
      paddingVertical: 0,
      borderRadius: 20,
    },
    textInput: {
      flex: 1,
      color: Colors.text,
      fontFamily: fontFamily.normalfont,
      fontSize: 14,
      height: 50,
    },
    flagButton: {
      backgroundColor: 'transparent',
      marginRight: 4,
    },
    countryButton: {
      // backgroundColor: Colors.primary,
      borderRadius: 20,
    },
    codeText: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      color: Colors.text,
    },
  });

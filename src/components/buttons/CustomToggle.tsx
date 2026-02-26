import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import React, { useState, useEffect, useMemo } from 'react';
import { View, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';

interface Props {
  value: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
}

const CustomToggle: React.FC<Props> = ({ value, onChange, disabled }) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );

  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const [anim] = useState(new Animated.Value(value ? 1 : 0));

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 20],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => !disabled && onChange(!value)}
      disabled={disabled}
      style={[styles.container, disabled && { opacity: 0.5 }]}
    >
      <Animated.View style={[styles.knob, { transform: [{ translateX }] }]}>
        <View style={styles.innerCircle} />
      </Animated.View>
    </TouchableOpacity>
  );
};

export default CustomToggle;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      width: 50,
      height: 30,
      backgroundColor: themeColor.lightGray,
      borderRadius: 30,
      padding: 5,
      justifyContent: 'center',
    },

    knob: {
      width: 20,
      height: 20,
      borderRadius: 20,
      backgroundColor: '#9B2C24', // Red ring
      justifyContent: 'center',
      alignItems: 'center',

      // Shadow
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowOffset: { width: 3, height: 3 },
      shadowRadius: 3,
      elevation: 6,
    },

    innerCircle: {
      width: 10,
      height: 10,
      backgroundColor: '#E6E6E6',
      borderRadius: 11,
    },
  });

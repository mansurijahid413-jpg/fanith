import { StyleSheet, Text, TextStyle, View } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { themeType } from '../../../interface/theme.type';

interface props {
  errorMsg: string | undefined;
  errorStyle?: TextStyle;
}

export default function ErrorText({ errorMsg, errorStyle }: props) {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  return <Text style={[styles.error, errorStyle]}>{errorMsg}</Text>;
}

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    error: {
      color: theme.red,
      fontSize: 12,
      marginLeft: 5,
      marginTop: 2,
    },
  });

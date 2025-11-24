import { StyleSheet, Text, View } from 'react-native'
import React, { useMemo } from 'react'
import { TMianAuthScreenStackProps } from '../interface/navigation.type'
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { themeType } from '../interface/theme.type';

const MainStack = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  return (
    <View>
      <Text>MainStack</Text>
    </View>
  )
}

export default MainStack

const createStyles = (theme: themeType) =>
  StyleSheet.create({

  })
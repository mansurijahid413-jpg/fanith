import { StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';

const ProfileFanithComponent = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  return (
    <View>
      <Text>ProfileFanithComponent</Text>
    </View> 
  );
};

export default ProfileFanithComponent;

const createStyle = (themeColor: themeType) => StyleSheet.create({});

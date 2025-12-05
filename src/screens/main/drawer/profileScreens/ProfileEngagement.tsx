import { StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { TProfileDetailScreenStackProps } from '@/interface/navigation.type';

const ProfileEngagement = ({ navigation }: TProfileDetailScreenStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  return (
    <View>
      <Text>ProfileEngagement</Text>
    </View>
  );
};

export default ProfileEngagement;

const createStyle = (themeColor: themeType) => StyleSheet.create({});

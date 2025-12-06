import { StyleSheet, Text, View, ScrollView } from 'react-native';
import React, { useMemo, useState } from 'react';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';
import { profileFeedIcons } from '@/utils/content.utils';
import CustomTopTabs from '@/components/headers/CustomTopTabs';

const ProfileFeedComponent = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      <CustomTopTabs
        tabs={profileFeedIcons}
        activeIndex={activeTab}
        onTabChange={setActiveTab}
      />
    </View>
  );
};

export default ProfileFeedComponent;

const createStyle = (themeColor: themeType) => StyleSheet.create({});

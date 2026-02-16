import { SectionList, StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
import { TPersonalizationStackProps } from '@/interface/navigation.type';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import {
  PersonalizationData,
  SettingItem,
  SettingSection,
} from '@/utils/content.utils';
import SettingItemRow from '@/components/layout/profileCopmponent/SettingItemRow';

const Personalization = ({ navigation }: TPersonalizationStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const handleItemPress = (item: SettingItem) => {
    if (item.id === 'TeamSelectionScreen') {
      navigation.navigate('TeamSelectionScreen', { isFromPersonalization: true });
    } else if (item.id === 'athletes') {
      navigation.navigate('PlayerSelectionScreen');
    } else if (item.id === 'theme') {
      navigation.navigate('ThemeScreen');
    }
  };

  const renderItem = ({ item }: { item: SettingItem }) => (
    <SettingItemRow item={item} onPress={() => handleItemPress(item)} />
  );

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader title="Personalization" titleColor={themeColor.text} />

      <SectionList
        sections={PersonalizationData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
      />
    </SafeAreaWrapper>
  );
};

export default Personalization;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    headerContainer: {
      paddingHorizontal: 16,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack + '20',
    },
    headerTitle: {
      color: themeColor.text,
      fontSize: fontSizes.FONT24,
      fontFamily: fontFamily.boldfont,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 20,
    },
    sectionHeaderContainer: {
      marginBottom: 12,
      marginTop: 8,
    },
    sectionHeaderText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT18,
      fontFamily: fontFamily.semifont,
    },
  });

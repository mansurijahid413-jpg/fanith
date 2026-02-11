import { StyleSheet, Text, View, SectionList } from 'react-native';
import React, { useMemo } from 'react';
import { TSettingScreenStackProps } from '@/interface/navigation.type';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import {
  settingsData,
  SettingSection,
  SettingItem,
} from '@/utils/content.utils';
import SettingItemRow from '@/components/layout/profileCopmponent/SettingItemRow';
import { fontSizes, useShareReferral } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import StackHeader from '@/components/headers/StackHeader';

const SettingScreen = ({ navigation }: TSettingScreenStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const { user } = useSelector((state: RootState) => state.AuthManager)
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { shareReferral } = useShareReferral();


  const memoizedSettingsData = useMemo(() => {
    return settingsData.map(section => {
      if (section.id === 'referral') {
        return {
          ...section,
          data: section.data.map(item => {
            if (item.id === 'referral-code') {
              return {
                ...item,
                subtitle: user?.referralCode || item.subtitle,
              };
            }
            if (item.id === 'successful-referral') {
              return {
                ...item,
                rightText: user?.totalReferrals !== undefined ? user.totalReferrals.toString() : item.rightText,
              };
            }
            return item;
          }),
        };
      }
      return section;
    });
  }, [user]);

  const handleItemPress = (item: SettingItem) => {
    if (item?.id === 'personalization-option') {
      navigation.navigate('Personalization');
    }
    if (item?.id === 'notifications-setting') {
      navigation.navigate('NotificationsSettingScreen');
    }
    if (item?.id === 'update-profile') {
      navigation.navigate('UpdateProfileScreen');
    }
    if (item?.id === 'referral-code') {
      shareReferral(user?.referralCode || '');
    }
    if (item?.id === 'change-password') {
      navigation.navigate('ChangePasswordScreen');
    }
    if (item?.id === 'terms-service') {
      navigation.navigate('CmsScreen', { type: 'TERMS_AND_CONDITIONS' });
    }
    if (item?.id === 'privacy-policy') {
      navigation.navigate('CmsScreen', { type: 'PRIVACY_POLICY' });
    }
  };

  const renderSectionHeader = ({ section }: { section: SettingSection }) => (
    <View style={styles.sectionHeaderContainer}>
      <Text style={styles.sectionHeaderText}>{section.sectionTitle}</Text>
    </View>
  );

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
      <StackHeader title="Settings" titleColor={themeColor.text} />

      <SectionList
        sections={memoizedSettingsData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
      />

    </SafeAreaWrapper>
  );
};

export default SettingScreen;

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

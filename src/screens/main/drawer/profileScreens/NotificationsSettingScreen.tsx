import { StyleSheet, Text, View, FlatList, ActivityIndicator, AppState, Linking, Alert } from 'react-native';
import React, { useMemo, useEffect, useState } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import {
  notificationSettingsData,
  NotificationSettingItem,
} from '@/utils/content.utils';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import StackHeader from '@/components/headers/StackHeader';
import CustomToggle from '@/components/buttons/CustomToggle';
import { useUpdateNotificationPreferencesMutation } from '@/service/rtkQuery/endpoints/userEndpoints';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { getNotificationPermissionStatus, requestNotificationPermission } from '@/utils/notificationSrevice';

const NotificationsSettingScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const [updatePreferences, { isLoading }] = useUpdateNotificationPreferencesMutation();
  const { notificationPermissionStatus } = useSelector(
    (state: RootState) => state.ConfigManager,
  );

  const checkPermission = async () => {
    await getNotificationPermissionStatus();
  };

  useEffect(() => {
    checkPermission();
  }, []);

  const handleToggle = async (id: string, value: boolean) => {
    try {
      if (value && !notificationPermissionStatus) {
        const granted = await requestNotificationPermission();
        if (!granted) {
          Alert.alert(
            'Permission Denied',
            'Please enable notifications in settings to receive updates.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ],
          );
          return;
        }
      }

      if (id === 'email-notifications') {
        await updatePreferences({ emailNotificationEnabled: value }).unwrap();
      } else if (id === 'game-start-notifications') {
        await updatePreferences({ matchNotificationEnabled: value }).unwrap();
      } else if (id === 'engagement-notifications') {
        await updatePreferences({ engagementNotificationEnabled: value }).unwrap();
      }
    } catch (error) {
      console.error('Failed to update notification preferences:', error);
    }
  };

  const renderNotificationItem = ({
    item,
  }: {
    item: NotificationSettingItem;
  }) => {
    const IconComponent = item.icon;

    // Map static data IDs to user object properties
    const isEnabled = notificationPermissionStatus
      ? (item.id === 'email-notifications'
        ? user?.emailNotificationEnabled
        : item.id === 'game-start-notifications'
          ? user?.matchNotificationEnabled
          : user?.engagementNotificationEnabled)
      : false;

    return (
      <View style={styles.notificationCard}>
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <IconComponent width={24} height={24} />
          </View>
          <Text style={styles.notificationTitle}>{item.title}</Text>
        </View>

        <CustomToggle
          value={isEnabled || false}
          onChange={value => handleToggle(item.id, value)}
          disabled={isLoading}
        />
      </View>
    );
  };

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader title="Notification Setting" titleColor={themeColor.text} />

      <FlatList
        data={notificationSettingsData}
        keyExtractor={item => item.id}
        renderItem={renderNotificationItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaWrapper>
  );
};

export default NotificationsSettingScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    listContent: {
      paddingHorizontal: s(16),
      paddingTop: vs(20),
      paddingBottom: vs(20),
    },
    notificationCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: themeColor.primary,
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '40',
      borderRadius: s(12),
      paddingHorizontal: s(16),
      paddingVertical: vs(16),
      marginBottom: vs(16),
    },
    leftContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    iconContainer: {
      marginRight: 12,
    },
    notificationTitle: {
      color: themeColor.text,
      fontSize: fontSizes.FONT16,
      fontFamily: fontFamily.normalfont,
      flex: 1,
    },
  });

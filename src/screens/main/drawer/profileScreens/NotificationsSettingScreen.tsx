import { StyleSheet, Text, View, FlatList } from 'react-native';
import React, { useMemo, useState } from 'react';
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

const NotificationsSettingScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // State to manage toggle values
  const [notificationStates, setNotificationStates] = useState<{
    [key: string]: boolean;
  }>(
    notificationSettingsData.reduce(
      (acc, item) => ({
        ...acc,
        [item.id]: item.enabled,
      }),
      {},
    ),
  );

  const handleToggle = (id: string, value: boolean) => {
    setNotificationStates(prev => ({
      ...prev,
      [id]: value,
    }));
  };

  const renderNotificationItem = ({
    item,
  }: {
    item: NotificationSettingItem;
  }) => {
    const IconComponent = item.icon;

    return (
      <View style={styles.notificationCard}>
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <IconComponent width={24} height={24} />
          </View>
          <Text style={styles.notificationTitle}>{item.title}</Text>
        </View>

        <CustomToggle
          value={notificationStates[item.id] || false}
          onChange={value => handleToggle(item.id, value)}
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
      <StackHeader title="Notificaitons Setting" titleColor={themeColor.text} />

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
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 20,
    },
    notificationCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: themeColor.primary,
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '40',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      marginBottom: 16,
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

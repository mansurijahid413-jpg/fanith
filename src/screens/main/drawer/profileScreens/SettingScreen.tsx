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
import { fontSizes, useShareReferral, setAsyncStorage } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import StackHeader from '@/components/headers/StackHeader';
import { Alert, Modal, TouchableOpacity, Pressable, Linking } from 'react-native';
import { useDeleteAccountMutation } from '@/service/rtkQuery/endpoints/userEndpoints';
import { resetUser } from '@/store/AuthSlice';
import { useDispatch } from 'react-redux';
import { ASYNC_KEYS } from '@/utils/content.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { SocialIcon } from '@/assets/svg/DrawerIcon';
import { CloseIcon } from '@/assets/svg/UploadSvg';
import { baseApi } from '@/service/rtkQuery/baseApi';
import { disconnectSocket } from '@/service/socket/socketService';

const SettingScreen = ({ navigation }: TSettingScreenStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const { user, isGuest } = useSelector((state: RootState) => state.AuthManager)
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { shareReferral } = useShareReferral();
  const dispatch = useDispatch();
  const [deleteAccount, { isLoading: isDeleting }] = useDeleteAccountMutation();
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);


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
    if (item?.id === 'delete-account') {
      setShowDeleteModal(true);
    }
    if (item?.id === 'help-centre') {
      Linking.openURL('https://www.fanith.com/contact');
    }
  };

  const handleLogout = async () => {
    dispatch(resetUser());
    dispatch(baseApi.util.resetApiState());
    disconnectSocket();
    try {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
    } catch (error) {
      console.log('Google Sign-In logout error:', error);
    }
    await setAsyncStorage(
      ASYNC_KEYS.ACCESS_TOKEN,
      '',
    );
    navigateAndSimpleReset('AuthStack')
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteAccount().unwrap();
      setShowDeleteModal(false);

      // Perform logout actions
      dispatch(resetUser());
      dispatch(baseApi.util.resetApiState());
      try {
        await GoogleSignin.revokeAccess();
        await GoogleSignin.signOut();
      } catch (error) {
        console.log('Google Sign-In logout error:', error);
      }
      await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, '');
      await setAsyncStorage(ASYNC_KEYS.IS_LOGGEDIN, false);
      navigateAndSimpleReset('AuthStack');
    } catch (error: any) {
      console.error('Delete account error:', error);
      Alert.alert('Error', error?.data?.message || 'Failed to delete account. Please try again.');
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

  const renderFooter = () => (
    <View style={{ marginTop: 20 }}>
      <SettingItemRow
        item={{
          id: 'logout',
          title: isGuest ? 'Login / Sign Up' : 'Logout',
          icon: SocialIcon,
        }}
        onPress={handleLogout}
      />
    </View>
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
        ListFooterComponent={renderFooter}
      />

      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowDeleteModal(false)}
        >
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowDeleteModal(false)}
            >
              <CloseIcon color={themeColor.text} />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Delete Account</Text>
            <Text style={styles.modalSubtitle}>
              Are you sure you want to delete your account? This action is permanent and cannot be undone.
            </Text>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleConfirmDelete}
                disabled={isDeleting}
              >
                <Text style={styles.deleteButtonText}>
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>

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
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    modalContent: {
      width: '100%',
      backgroundColor: themeColor.primary,
      borderRadius: 16,
      padding: 24,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '20',
    },
    closeButton: {
      position: 'absolute',
      right: 16,
      top: 16,
    },
    modalTitle: {
      color: themeColor.secondery,
      fontSize: fontSizes.FONT20,
      fontFamily: fontFamily.boldfont,
      marginTop: 8,
      marginBottom: 12,
    },
    modalSubtitle: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontFamily: fontFamily.normalfont,
      textAlign: 'center',
      marginBottom: 24,
      lineHeight: 20,
    },
    modalFooter: {
      flexDirection: 'row',
      gap: 12,
      width: '100%',
    },
    modalButton: {
      flex: 1,
      height: 48,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: themeColor.primary,
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '40',
    },
    deleteButton: {
      backgroundColor: themeColor.secondery,
    },
    cancelButtonText: {
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontSize: fontSizes.FONT14,
    },
    deleteButtonText: {
      color: '#fff',
      fontFamily: fontFamily.semifont,
      fontSize: fontSizes.FONT14,
    },
  });

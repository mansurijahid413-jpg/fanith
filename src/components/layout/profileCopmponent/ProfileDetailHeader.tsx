import {
  Dimensions,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import CustomButton from '@/components/buttons/CustomButton';
import { EditArrowIcon } from '@/assets/svg/MainSvg';
import { navigate } from '@/utils/navigation.utils';
import { SettingIcon } from '@/assets/svg/DrawerIcon';
import ImageViewing from 'react-native-image-viewing';

const { width } = Dimensions.get('window');

const ProfileDetailHeader = ({ item, onStatsPress, unreadMessagesCount }: { item?: any, onStatsPress?: (type: 'Fans' | 'Following' | 'Posts') => void, unreadMessagesCount?: number }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = createStyle(themeColor);
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [imageViewerIndex, setImageViewerIndex] = useState(0);

  const images = [
    { uri: user?.profilePhoto || '' },
    { uri: user?.coverPhoto || '' },
  ].filter(img => img.uri);

  const handleProfileImagePress = () => {
    if (user?.profilePhoto) {
      setImageViewerIndex(0);
      setImageViewerVisible(true);
    }
  };

  const handleCoverImagePress = () => {
    if (user?.coverPhoto) {
      const coverIndex = user?.profilePhoto ? 1 : 0;
      setImageViewerIndex(coverIndex);
      setImageViewerVisible(true);
    }
  };

  return (
    <View style={styles.container}>
      {/* Banner Image */}
      <TouchableOpacity onPress={handleCoverImagePress} activeOpacity={0.9}>
        <ImageBackground
          source={user?.coverPhoto ? { uri: user.coverPhoto } : item.teamBackgroundImg}
          style={styles.bannerImage}
          resizeMode="cover"
        />
      </TouchableOpacity>
      <Pressable onPress={() => navigate('SettingScreen')} style={styles.settingIconContainer}>
        <SettingIcon
          fill={themeColor.text}
          width={24}
          height={24}
          stroke={themeColor.text}
        />
      </Pressable>

      {/* Profile Section */}
      <View style={styles.profileSection}>
        {/* Left Side - Profile Image and Name */}
        <View style={styles.leftSection}>
          <View style={styles.profileImageWrapper}>
            <TouchableOpacity onPress={handleProfileImagePress} activeOpacity={0.9}>
              <Image
                source={user?.profilePhoto ? { uri: user.profilePhoto } : item.teamLogo}
                style={styles.profileImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.editIconContainer}
              onPress={() => {
                navigate('UpdateProfileScreen');
              }}
            >
              <View style={styles.editIcon}>
                <EditArrowIcon />
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.nameWrapper}>
            <Text style={styles.nameText}>{user?.fullName || item.teamName}</Text>
            <Text style={styles.usernameText}>{user?.username || item.status}</Text>
          </View>
        </View>

        {/* Right Side - Stats and Button */}
        <View style={styles.rightSection}>
          <View style={styles.statsRow}>
            <TouchableOpacity style={styles.statItem} onPress={() => onStatsPress?.('Posts')}>
              <Text style={styles.statValue}>{user?.totalPosts ?? 0}</Text>
              <Text style={styles.statLabel}>Post</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.statItem} onPress={() => onStatsPress?.('Fans')}>
              <Text style={styles.statValue}>{user?.followersCount ?? 0}</Text>
              <Text style={styles.statLabel}>My Fan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.statItem} onPress={() => onStatsPress?.('Following')}>
              <Text style={styles.statValue}>{user?.followingCount ?? 0}</Text>
              <Text style={styles.statLabel}>I'm Fan</Text>
            </TouchableOpacity>
          </View>

          <CustomButton
            title={`Chat ${unreadMessagesCount ? `(${unreadMessagesCount})` : ''}`}
            mainStyle={styles.messageButton}
            textStyle={styles.messageButtonText}
            onPress={() => {
              navigate('AllMessageScreen');
            }}
          />
        </View>
      </View>

      {/* Image Viewer */}
      <ImageViewing
        images={images}
        imageIndex={imageViewerIndex}
        visible={imageViewerVisible}
        onRequestClose={() => setImageViewerVisible(false)}
      />
    </View>
  );
};

export default ProfileDetailHeader;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      width: '100%',
      backgroundColor: themeColor.primary,
      paddingBottom: 20,
    },
    bannerImage: {
      width: '100%',
      height: 180,
    },
    profileSection: {
      flexDirection: 'row',
      paddingHorizontal: 15,
      marginTop: -45,
      alignItems: 'flex-start',
    },
    /* Left Section */
    leftSection: {
      alignItems: 'flex-start',
    },
    profileImageWrapper: {
      width: 100,
      height: 100,
      borderRadius: 50,
      // overflow: 'hidden',
      borderWidth: 2,
      borderColor: themeColor.white,
      backgroundColor: themeColor.primary,
    },
    profileImage: {
      width: '100%',
      height: '100%',
      borderRadius: 50,
      overflow: 'hidden',
    },
    nameWrapper: {
      marginTop: 10,
    },
    nameText: {
      fontSize: 18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: 2,
    },
    usernameText: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      color: themeColor.lightBlack,
    },
    /* Right Section */
    rightSection: {
      flex: 1,
      marginLeft: 15,
      paddingTop: 60,
      alignItems: 'center',
    },
    /* Stats */
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      columnGap: 40,
    },
    statItem: {
      alignItems: 'center',
    },
    statValue: {
      fontSize: 16,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      lineHeight: 20,
    },
    statLabel: {
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
    },
    messageButton: {
      width: '90%',
      height: 48,
      borderRadius: 12,
      marginTop: 15,
    },
    messageButtonText: {
      fontSize: 16,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.white,
    },
    editIconContainer: {
      position: 'absolute',
      bottom: 0,
      right: 0,
    },
    editIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: themeColor.backgroundColor2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    settingIconContainer: {
      position: 'absolute',
      top: 15,
      right: 15,
    },
  });

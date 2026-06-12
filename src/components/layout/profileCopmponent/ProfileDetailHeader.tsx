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
import { EditArrowIcon, HeaderNavBackIcon, ProfileChatIcon, ProfileShareIcon } from '@/assets/svg/MainSvg';
import { ShareIcon } from '@/assets/svg/FeedSvg';
import { navigate, navigateBack } from '@/utils/navigation.utils';
import { SettingIcon } from '@/assets/svg/DrawerIcon';
import ImageViewing from 'react-native-image-viewing';
import { BellIcon } from '@/assets/svg/MainSvg';
import { s, vs } from '@/utils/responsive.utils';
import { useGetUnreadCountQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import FastImage from '@d11/react-native-fast-image';

const { width } = Dimensions.get('window');

const ProfileDetailHeader = ({ item, onStatsPress, unreadMessagesCount, onBackPress, onSharePress, isShareCard }: { item?: any, onStatsPress?: (type: 'Fans' | 'Following' | 'Posts') => void, unreadMessagesCount?: number, onBackPress?: () => void, onSharePress?: () => void, isShareCard?: boolean }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = createStyle(themeColor);
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [imageViewerIndex, setImageViewerIndex] = useState(0);
  const [isBioExpanded, setIsBioExpanded] = useState(false);

  const { data: unreadData } = useGetUnreadCountQuery();
  const unreadNotificationCount = unreadData?.data?.count || 0;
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
        >
          {/* Header Icons Overlay */}
          <View style={styles.headerOverlay}>
            {!isShareCard && (
              <TouchableOpacity onPress={onBackPress ? onBackPress : () => navigateBack()} style={[styles.headerIconCircle, { height: 35, width: 35, backgroundColor: 'transparent', borderWidth: 2, borderColor: themeColor.text }]}>
                <HeaderNavBackIcon fill={themeColor.text} width={18} height={18} />
              </TouchableOpacity>
            )}

            {!isShareCard && (
              <View style={styles.rightHeaderIcons}>
                {onSharePress && (
                  <TouchableOpacity onPress={onSharePress} style={styles.headerIconCircle}>
                    <ProfileShareIcon fill={themeColor.white} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => navigate('AllMessageScreen')} style={styles.headerIconCircle}>
                  <ProfileChatIcon fill={themeColor.white} width={22} height={22} />
                  {unreadMessagesCount ? (
                    <View style={styles.countBadge}>
                      <Text style={styles.countBadgeText}>{unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}</Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigate('SettingScreen')} style={styles.headerIconCircle}>
                  <SettingIcon fill={themeColor.white} width={22} height={22} stroke={themeColor.white} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigate('NotificationScreen')} style={styles.headerIconCircle}>
                  <BellIcon fill={themeColor.white} width={22} height={22} stroke={themeColor.white} />
                  {unreadNotificationCount > 0 && (
                    <View style={styles.countBadge}>
                      <Text style={styles.countBadgeText}>
                        {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ImageBackground>
      </TouchableOpacity>

      {/* Profile Section */}
      <View style={styles.profileSection}>
        {/* Left Side - Profile Image and Name */}
        <View style={styles.leftSection}>
          <View style={(user as any)?.overallBadgeImageUrl ? styles.badgeWrapper : styles.profileImageWrapper}>
            <TouchableOpacity onPress={handleProfileImagePress} activeOpacity={0.9}>
              {(user as any)?.overallBadgeImageUrl ? (
                <View style={styles.badgeContainer}>
                  <FastImage
                    source={{ uri: (user as any).overallBadgeImageUrl, priority: FastImage.priority.high }}
                    style={styles.badgeFrame}
                  />
                  <FastImage
                    source={user?.profilePhoto ? { uri: user.profilePhoto, priority: FastImage.priority.high } : item.teamLogo}
                    style={styles.profileImageInsideBadge}
                    resizeMode="cover"
                  />
                </View>
              ) : (
                <Image
                  source={user?.profilePhoto ? { uri: user.profilePhoto } : item.teamLogo}
                  style={styles.profileImage}
                  resizeMode="cover"
                />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.editIconContainer}
              onPress={() => {
                navigate('UpdateProfileScreen');
              }}
            >
              <View style={styles.editIcon}>
                <EditArrowIcon height={15} width={15} />
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.nameWrapper}>
            <View style={styles.nameRow}>
              {(user as any)?.overallBadgeImageUrl && (
                <FastImage
                  source={{ uri: (user as any).overallBadgeImageUrl, priority: FastImage.priority.high }}
                  style={styles.nameBadge}
                />
              )}
              <View style={{}}>
                <Text style={styles.nameText}>{user?.fullName || item.teamName}</Text>
                <Text style={styles.usernameText}>{user?.username || item.status}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Bio Section */}
      {user?.bio && (
        <View style={styles.bioContainer}>
          <Text
            style={styles.bioText}
            numberOfLines={isBioExpanded ? undefined : 3}
          >
            {(user as any)?.bio || ''}
          </Text>
          {((user as any)?.bio || '').length > 100 && (
            <TouchableOpacity
              onPress={() => setIsBioExpanded(prev => !prev)}
              activeOpacity={0.7}
            >
              <Text style={styles.seeMoreText}>
                {isBioExpanded ? 'See less' : 'See more'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Stats Container at Bottom */}
      <View style={styles.statsContainer}>
        <TouchableOpacity style={styles.statItem} onPress={() => onStatsPress?.('Posts')}>
          <Text style={styles.statValue}>{user?.totalPosts ?? 0}</Text>
          <Text style={styles.statLabel}>Post</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.statItem} onPress={() => onStatsPress?.('Fans')}>
          <Text style={styles.statValue}>{user?.followersCount ?? 0}</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.statItem} onPress={() => onStatsPress?.('Following')}>
          <Text style={styles.statValue}>{user?.followingCount ?? 0}</Text>
          <Text style={styles.statLabel}>Following</Text>
        </TouchableOpacity>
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
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderColor: themeColor.secondery,
    },
    bannerImage: {
      width: '100%',
      height: 120,
    },
    headerOverlay: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 15,
      paddingTop: 15,
    },
    headerIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    rightHeaderIcons: {
      flexDirection: 'row',
      gap: 12,
    },
    countBadge: {
      position: 'absolute',
      top: -2,
      right: -2,
      backgroundColor: '#D32F2F',
      borderRadius: 10,
      minWidth: 18,
      height: 18,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 4,
      borderWidth: 1,
      borderColor: themeColor.white,
    },
    countBadgeText: {
      color: themeColor.white,
      fontSize: 10,
      fontWeight: 'bold',
    },
    profileSection: {
      flexDirection: 'row',
      paddingHorizontal: 15,
      marginTop: -60,
      alignItems: 'flex-start',
      marginBottom: '4%'
    },
    /* Left Section */
    leftSection: {
      flexDirection: 'row',
      alignItems: 'flex-end',
    },
    profileImageWrapper: {
      width: 95,
      height: 95,
      borderRadius: 50,
      borderWidth: 2,
      borderColor: themeColor.white,
      backgroundColor: themeColor.primary,
    },
    badgeWrapper: {
      width: 140,
      height: 140,
      justifyContent: 'center',
      alignItems: 'center',
    },
    badgeContainer: {
      width: 140,
      height: 140,
      justifyContent: 'center',
      alignItems: 'center',
    },
    badgeFrame: {
      width: 140,
      height: 140,
      position: 'absolute',
    },
    profileImageInsideBadge: {
      width: 95,
      height: 95,
      borderRadius: 50,
    },
    profileImage: {
      width: '100%',
      height: '100%',
      borderRadius: 50,
      overflow: 'hidden',
    },
    nameWrapper: {
      marginLeft: s(5),
      bottom: vs(10)
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 12,
    },
    nameBadge: {
      width: 48,
      height: 48,
    },
    nameText: {
      fontSize: 20,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      fontWeight: '700',
    },
    usernameText: {
      fontSize: 15,
      fontFamily: fontFamily.normalfont,
      color: themeColor.lightBlack,
      opacity: 0.8,
    },
    bioContainer: {
      paddingHorizontal: 20,
      paddingBottom: 10
    },
    bioText: {
      color: themeColor.text,
      fontSize: 14,
      lineHeight: 20,
      opacity: 0.7,
      fontFamily: fontFamily.normalfont,
    },
    seeMoreText: {
      marginTop: 4,
      color: themeColor.secondery,
      fontSize: 13,
      fontFamily: fontFamily.mediumfont,
    },
    statsContainer: {
      flexDirection: 'row',
      backgroundColor: themeColor.primaryLight + '60',
      marginHorizontal: 40,
      borderRadius: 24,
      width: '70%',
      paddingVertical: 10,
      justifyContent: 'space-between',
      alignItems: 'center',
      alignSelf: 'center'
    },
    statItem: {
      alignItems: 'center',
      flex: 1,
    },
    statValue: {
      fontSize: 22,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      fontWeight: '700',
    },
    statLabel: {
      fontSize: 14,
      color: themeColor.text,
      opacity: 0.8,
      fontFamily: fontFamily.normalfont,
      marginTop: 2,
    },
    editIconContainer: {
      position: 'absolute',
      right: 0,
      top: '50%',
      transform: [{ translateY: -15 }, { translateX: 0 }],
      zIndex: 10,
    },
    editIcon: {
      width: 30,
      height: 30,
      borderRadius: 22,
      backgroundColor: themeColor.white,
      justifyContent: 'center',
      alignItems: 'center',
      // borderWidth: 3,
      borderColor: themeColor.primary,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    },
  });

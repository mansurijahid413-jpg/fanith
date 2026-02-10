import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import React, { memo, useMemo, useState } from 'react';
import {
  DefaultUserIcon,
  SearchIcon,
  BellIcon,
} from '../../assets/svg/MainSvg';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { fontSizes } from '@/utils/helper.utils';
import { useGetUnreadCountQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import FastImage from '@d11/react-native-fast-image';
import { IMAGES } from '@/assets';
import ImageViewing from 'react-native-image-viewing';

interface MainHeaderProps {
  userName?: string | null;
  onSearchPress?: () => void;
  onNotificationPress?: () => void;
  fandomPoints?: number | string;
  showLeft?: boolean;   // NEW
  title?: string;       // NEW
  handleGuestAction?: () => void;
}

const MainHeader: React.FC<MainHeaderProps> = ({
  userName,
  onSearchPress,
  onNotificationPress,
  showLeft = true,
  title,
  fandomPoints,
  handleGuestAction
}) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { isGuest } = useSelector((state: RootState) => state.AuthManager);
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const displayName = userName?.trim() || user?.username || 'Guest User';
  const showTitleOnly = Boolean(title) && !showLeft;
  const [imageViewerVisible, setImageViewerVisible] = useState(false);

  const { data: unreadData } = useGetUnreadCountQuery();
  const unreadCount = unreadData?.data?.count || 0;

  console.log("user----->", user);


  // Use the query to subscribe to User tag updates
  useGetUserQuery(undefined, { skip: isGuest });





  return (
    <View style={styles.container}>
      {/* ---------- LEFT SECTION ---------- */}
      {showLeft && !showTitleOnly ? (
        <View style={styles.leftSection}>
          <Pressable
            style={styles.avatarContainer}
            onPress={() => {
              if (isGuest) {
                handleGuestAction?.();
                return;
              }
              navigate('ProfileDetailScreen')
            }}
          >
            {user?.profilePhoto ? (
              <FastImage
                source={{ uri: user.profilePhoto }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.defaultAvatarWrapper}>
                <FastImage
                  source={IMAGES.normalUser}
                  style={styles.avatar}
                  resizeMode="cover"
                />
              </View>
            )}
          </Pressable>

          <View style={styles.contentColumn}>
            {isGuest ? (
              <View>
                <Text style={styles.guestTitle}>Guest User</Text>
                <Text style={styles.guestSubText}>Login to earn points</Text>
              </View>
            ) : (
              <View>
                <View style={styles.pointsPill}>
                  {user?.overallBadgeImageUrl && (
                    <FastImage
                      source={{ uri: user.overallBadgeImageUrl }}
                      style={styles.badgeIcon}
                      resizeMode="contain"
                    />
                  )}
                  <Text style={styles.pointsText}>
                    {user?.totalPoints || 0} <Text style={styles.ptsLabel}>Pts</Text>
                  </Text>
                </View>

                <View style={styles.statsRow}>
                  <Text style={styles.statsText}>
                    🔥 Rank <Text style={styles.statsValue}>#{user?.leaderboardPosition || '0'}</Text>
                    {' • '}
                    <Text style={styles.statsValue}>{user?.currentStreak || 0}-day streak</Text>
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      ) : null}

      {/* ---------- TITLE SECTION ---------- */}
      {title && (
        <View style={[styles.centerTitleContainer, showLeft && { alignItems: 'center' }]}>
          <Text style={styles.centerTitle}>{title}</Text>
        </View>
      )}

      {/* ---------- RIGHT SECTION ---------- */}
      <View style={styles.rightSection}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={onSearchPress}
          activeOpacity={0.7}
        >
          <SearchIcon width={24} height={24} fill={themeColor.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={onNotificationPress}
          activeOpacity={0.7}
        >
          <BellIcon width={24} height={24} fill={themeColor.text} />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default memo(MainHeader);

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 8,
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    avatarContainer: {
      borderWidth: 1.5,
      borderColor: '#FFFFFF',
      borderRadius: 100,
      padding: 2,
    },
    avatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: themeColor.primaryLight,
    },
    defaultAvatarWrapper: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: themeColor.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    contentColumn: {
      marginLeft: 12,
      justifyContent: 'center',
    },
    pointsPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.secondery,
      paddingHorizontal: 2,
      paddingRight: 4,
      borderRadius: 20,
      alignSelf: 'flex-start',
    },
    badgeIcon: {
      width: 30,
      height: 30,
      marginRight: 6,
    },
    pointsText: {
      color: themeColor.white,
      fontSize: 16,
      fontFamily: fontFamily.boldfont,
    },
    ptsLabel: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      fontStyle: 'italic',
      fontWeight: 'normal',
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },
    statsText: {
      color: themeColor.text,
      fontSize: 13,
      fontFamily: fontFamily.normalfont,
    },
    statsValue: {
      fontFamily: fontFamily.boldfont,
      color: themeColor.text,
    },
    guestTitle: {
      fontSize: 18,
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
    },
    guestSubText: {
      fontSize: 12,
      color: themeColor.lightBlack,
      fontFamily: fontFamily.normalfont,
    },
    centerTitleContainer: {
      flex: 1,
      alignItems: 'flex-start',
      justifyContent: 'center',
    },
    centerTitle: {
      fontSize: fontSizes.FONT20,
      fontFamily: fontFamily.boldfont,
      color: themeColor.text,
    },
    rightSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    iconButton: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badge: {
      position: 'absolute',
      top: -2,
      right: -2,
      backgroundColor: '#FF3B30',
      borderRadius: 10,
      minWidth: 16,
      height: 16,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 2,
    },
    badgeText: {
      color: '#FFFFFF',
      fontSize: 9,
      fontFamily: fontFamily.boldfont,
      textAlign: 'center',
    },
  });


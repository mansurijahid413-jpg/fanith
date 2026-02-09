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

          <View style={styles.textContainer}>
            {isGuest ? (
              <Text style={styles.greetingText} numberOfLines={1}>
                Guest User
              </Text>
            ) : (
              <Text style={styles.greetingText} numberOfLines={1}>
                {user?.totalPoints} Pts
              </Text>
            )}
            {isGuest ? (
              <Text style={styles.subText} numberOfLines={1}>
                Login to earn points
              </Text>
            ) : (
              <Text style={styles.subText} numberOfLines={1}>
                {user?.followersCount ?? 0} {user?.followersCount === 1 ? 'Fan' : 'Fans'}
              </Text>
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
      paddingBottom: 0,
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    avatarContainer: {
      marginRight: 12,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 25,
      backgroundColor: themeColor.primaryLight,
    },
    defaultAvatarWrapper: {
      width: 40,
      height: 40,
      borderRadius: 25,
      backgroundColor: themeColor.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textContainer: {
      flex: 1,
    },
    greetingText: {
      fontSize: 19,
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      marginBottom: 2,
      lineHeight: 32,
    },
    subText: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      color: themeColor.text,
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
      gap: 16,
    },
    iconButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badge: {
      position: 'absolute',
      top: 0,
      right: 0,
      backgroundColor: '#FF3B30',
      borderRadius: 10,
      minWidth: 18,
      height: 18,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    badgeText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontFamily: fontFamily.boldfont,
      textAlign: 'center',
    },
  });


import { StyleSheet, Text, View, Image, TouchableOpacity, ViewStyle } from 'react-native';
import React, { useCallback, useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontSizes, width } from '@/utils/helper.utils';
import { navigate } from '@/utils/navigation.utils';
import { IMAGES } from '@/assets';

interface UserRowItemProps {
  item: {
    userId?: string;
    username?: string;
    points?: number;
    rank?: number;
    profileImage?: string;
    imageUrl?: string;
    currentTeamName?: string;
    fullName?: string;
    lifetimePoints?: string;
    id?: any;
    currentBadgeImageUrl?: string;
  };
  isCurrentUser?: boolean;
  isPlayer?: boolean;
  mainStyle?: ViewStyle
  bgColr?: string
}

const UserRowItem = ({ item, isCurrentUser, isPlayer, bgColr, mainStyle }: UserRowItemProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { user } = useSelector((state: RootState) => state.AuthManager);



  const styles = useMemo(
    () => createStyle(themeColor, isCurrentUser),
    [themeColor, isCurrentUser],
  );

  const handleProfilePress = useCallback(() => {
    if (user?.id === item.userId) {
      navigate('ProfileDetailScreen');
    }
    else if (isPlayer) {
      navigate('TeamPediaDetailScreen', { playerId: item.id });
    }
    else {
      navigate('OtherUserProfileDetail', { userId: item.userId });
    }
  }, [user?.id, item.userId]);

  return (
    <TouchableOpacity style={[styles.container, mainStyle]} onPress={handleProfilePress}>
      <View style={styles.leftSection}>
        <Text style={styles.rankText}>
          {isCurrentUser ? `#${item.rank}` : item.rank}
        </Text>
        <View style={styles.avatarWrapper}>
          {item.currentBadgeImageUrl ? (
            <>
              {/* Badge background */}
              <Image
                source={{ uri: item.currentBadgeImageUrl }}
                style={styles.badgeImage}
              />

              {/* Profile on top */}
              <Image
                source={
                  item?.profileImage
                    ? { uri: item.profileImage }
                    : item?.imageUrl
                      ? { uri: item.imageUrl }
                      : IMAGES.normalUser
                }
                style={styles.avatarInsideBadge}
              />
            </>
          ) : (
            <Image
              source={
                item?.profileImage
                  ? { uri: item.profileImage }
                  : item?.imageUrl
                    ? { uri: item.imageUrl }
                    : IMAGES.normalUser
              }
              style={styles.avatar}
            />
          )}
        </View>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ marginRight: 8, width: '60%' }}>
            <Text style={styles.nameText} numberOfLines={1}>{isCurrentUser ? 'You' : (item.username || item?.fullName)}</Text>
            {item?.currentTeamName && (
              <Text style={styles.teamNameText} numberOfLines={1}>{item.currentTeamName}</Text>
            )}
          </View>
          <Text style={styles.pointsText} numberOfLines={1} adjustsFontSizeToFit>{item.points || item?.lifetimePoints} pts</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default UserRowItem;

const createStyle = (themeColor: themeType, isCurrentUser?: boolean) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: themeColor.primaryLight,
      paddingVertical: 5,
      paddingHorizontal: 16,
      borderRadius: 12,
      marginBottom: 10,
      marginHorizontal: 5,
      ...(isCurrentUser && {
        borderWidth: 0.5,
        borderColor: themeColor.text,
        shadowColor: themeColor.secondery,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 10,
        elevation: 3,
      })
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    rankText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: isCurrentUser ? '700' : '500',
      width: isCurrentUser ? 50 : 30,
      textAlign: 'left',
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
    },
    nameText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: isCurrentUser ? '700' : '400',
    },
    pointsText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: '600',
      padding: 5,
      paddingHorizontal: 6,
      borderWidth: 2,
      borderColor: themeColor.secondery,
      backgroundColor: themeColor.primary,
      borderRadius: 20,
    },
    teamNameText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT12,
      fontWeight: '400',
    },
    avatarWrapper: {
      width: 54,
      height: 54,
      marginRight: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },

    badgeImage: {
      width: 54,
      height: 54,
      position: 'absolute',
    },

    avatarInsideBadge: {
      width: 38,
      height: 38,
      borderRadius: 19,
    },
  });

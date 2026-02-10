import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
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
  };
  isCurrentUser?: boolean;
  isPlayer?: boolean;
}

const UserRowItem = ({ item, isCurrentUser, isPlayer }: UserRowItemProps) => {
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
    <TouchableOpacity style={styles.container} onPress={handleProfilePress}>
      <View style={styles.leftSection}>
        <Text style={styles.rankText}>
          {isCurrentUser ? `#${item.rank}` : item.rank}
        </Text>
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
        <View>
          <Text style={styles.nameText}>{item.username || item?.fullName}</Text>
          {item?.currentTeamName && (
            <Text style={styles.teamNameText}>{item.currentTeamName}</Text>
          )}
        </View>
      </View>
      <Text style={styles.pointsText}>{item.points || item?.lifetimePoints} pts</Text>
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
      backgroundColor: themeColor.primary,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 12,
      marginBottom: 10,
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rankText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: '500',
      width: isCurrentUser ? 50 : 30,
      textAlign: 'left',
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginRight: 12,
    },
    nameText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: '400',
    },
    pointsText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: '600',
      padding: 5,
      paddingHorizontal: 6,
      borderWidth: 2,
      borderColor: themeColor.secondery,
      borderRadius: 20,
    },
    teamNameText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT12,
      fontWeight: '400',
    },
  });

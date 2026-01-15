import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import React, { useCallback, useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontSizes, width } from '@/utils/helper.utils';
import { navigate } from '@/utils/navigation.utils';

interface UserRowItemProps {
  item: {
    userId?: string;
    username?: string;
    points?: number;
    rank?: number;
    profileImage?: string;
  };
  isCurrentUser?: boolean;
}

const UserRowItem = ({ item, isCurrentUser }: UserRowItemProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { user } = useSelector((state: RootState) => state.AuthManager);

  console.log('item----->', item);

  const styles = useMemo(
    () => createStyle(themeColor, isCurrentUser),
    [themeColor, isCurrentUser],
  );

  const handleProfilePress = useCallback(() => {
    if (user?.id === item.userId) {
      navigate('ProfileDetailScreen');
    } else {
      navigate('OtherUserProfileDetail', { userId: item.userId });
    }
  }, [user?.id, item.userId]);

  return (
    <TouchableOpacity style={styles.container} onPress={handleProfilePress}>
      <View style={styles.leftSection}>
        <Text style={styles.rankText}>
          {isCurrentUser ? `#${item.rank}` : item.rank}
        </Text>
        <Image source={{ uri: item.profileImage }} style={styles.avatar} />
        <Text style={styles.nameText}>{item.username}</Text>
      </View>
      <Text style={styles.pointsText}>{item.points} pts</Text>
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
      width: 32,
      height: 32,
      borderRadius: 16,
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
    },
  });

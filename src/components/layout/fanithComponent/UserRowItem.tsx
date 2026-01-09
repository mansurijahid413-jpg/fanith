import { StyleSheet, Text, View, Image } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontSizes, width } from '@/utils/helper.utils';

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
  const styles = useMemo(
    () => createStyle(themeColor, isCurrentUser),
    [themeColor, isCurrentUser],
  );

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Text style={styles.rankText}>
          {isCurrentUser ? `#${item.rank}` : item.rank}
        </Text>
        <Image source={{ uri: item.profileImage }} style={styles.avatar} />
        <Text style={styles.nameText}>{item.username}</Text>
      </View>
      <Text style={styles.pointsText}>{item.points} pts</Text>
    </View>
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

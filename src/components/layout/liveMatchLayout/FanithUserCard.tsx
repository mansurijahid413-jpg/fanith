import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { IMAGES } from '@/assets';
import { ms, s, vs } from '@/utils/responsive.utils';
import FastImage from '@d11/react-native-fast-image';

interface FanithUserCardProps {
  item: {
    userId: string;
    username: string;
    points: number;
    profileImage: string;
    currentBadgeImageUrl?: string;
  };
}

const FanithUserCard: React.FC<FanithUserCardProps> = ({ item }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { user } = useSelector((state: RootState) => state.AuthManager);



  return (
    <TouchableOpacity style={styles.container} onPress={() => {
      if (user?.id === item.userId) {
        navigate('ProfileDetailScreen', { isFromHome: true })
      } else {
        navigate('OtherUserProfileDetail', { userId: item.userId, isFromHome: true })
      }
    }}>
      <View style={styles.avatarWrapper}>
        {item.currentBadgeImageUrl ? (
          <>
            {/* Badge background */}
            <FastImage
              source={{ uri: item.currentBadgeImageUrl, priority: FastImage.priority.high }}
              style={styles.badgeImage}
            />

            {/* Profile on top */}
            <FastImage
              source={item.profileImage ? { uri: item.profileImage, priority: FastImage.priority.high } : IMAGES.normalUser}
              style={styles.avatarInsideBadge}
            />
          </>
        ) : (
          <FastImage source={item.profileImage ? { uri: item.profileImage, priority: FastImage.priority.high } : IMAGES.normalUser} style={styles.image} />
        )}
      </View>
      <Text style={styles.name} numberOfLines={1}>{item.username}</Text>
      <View style={styles.pointsPill}>
        <Text style={styles.pointsText}>{item.points} Pts</Text>
      </View>
    </TouchableOpacity>
  );
};

export default FanithUserCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      width: s(85),
    },
    imageContainer: {
      position: 'relative',
      marginBottom: 10,
    },
    image: {
      width: s(60),
      height: s(60),
      borderRadius: s(30),
    },

    name: {
      color: themeColor.text,
      fontSize: ms(13),
      marginBottom: 2,
      textAlign: 'center',
      fontFamily: fontFamily.semifont,
      width: '100%',
    },
    points: {
      color: themeColor.text,
      fontSize: ms(13),
      marginBottom: 2,
      textAlign: 'center',
      fontFamily: fontFamily.semifont,
    },
    avatarWrapper: {
      width: s(80),
      height: s(80),
      justifyContent: 'center',
      alignItems: 'center',
    },

    badgeImage: {
      width: s(85),
      height: s(85),
      position: 'absolute',
    },

    avatarInsideBadge: {
      width: s(60),
      height: s(60),
      borderRadius: s(30),
    },
    pointsPill: {
      backgroundColor: themeColor.white,
      paddingHorizontal: s(10),
      paddingVertical: vs(2),
      borderRadius: s(20),
    },

    pointsText: {
      fontSize: ms(12),
      color: themeColor.secondery,
      fontFamily: fontFamily.semifont,
    },
  });

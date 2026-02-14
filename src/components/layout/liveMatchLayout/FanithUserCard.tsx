import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { IMAGES } from '@/assets';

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
        navigate('ProfileDetailScreen')
      } else {
        navigate('OtherUserProfileDetail', { userId: item.userId })
      }
    }}>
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
              source={item.profileImage ? { uri: item.profileImage } : IMAGES.normalUser}
              style={styles.avatarInsideBadge}
            />
          </>
        ) : (
          <Image source={item.profileImage ? { uri: item.profileImage } : IMAGES.normalUser} style={styles.image} />
        )}
      </View>
      <Text style={styles.name} numberOfLines={1}>{item.username}</Text>
      <Text style={styles.points}>{item.points} pts</Text>
    </TouchableOpacity>
  );
};

export default FanithUserCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      marginRight: 20,
    },
    imageContainer: {
      position: 'relative',
      marginBottom: 10,
    },
    image: {
      width: 80,
      height: 80,
      borderRadius: 40,
    },

    name: {
      color: themeColor.text,
      fontSize: 14,
      marginBottom: 2,
      textAlign: 'center',
      fontFamily: fontFamily.semifont,
      width: '75%',
    },
    points: {
      color: themeColor.text,
      fontSize: 14,
      marginBottom: 2,
      textAlign: 'center',
      fontFamily: fontFamily.semifont,
    },
    avatarWrapper: {
      width: 100,
      height: 100,
      justifyContent: 'center',
      alignItems: 'center',
    },

    badgeImage: {
      width: 105,
      height: 105,
      position: 'absolute',
    },

    avatarInsideBadge: {
      width: 70,
      height: 70,
      borderRadius: 35,
    },
  });

import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import FastImage from '@d11/react-native-fast-image';
import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Video from 'react-native-video';
import { useSelector } from 'react-redux';

/* 🔹 API BASED FEED ITEM */
export interface FeedItem {
  id: string;
  caption: string;
  mediaUrl?: string;
  mediaType?: 'IMAGE' | 'VIDEO';
  createdAt: string;
  author: {
    fullName: string;
    username: string;
    profilePhoto: string;
  };
}

interface HomeFeedCardProps {
  item: FeedItem;
  onPress?: () => void;
}

const HomeFeedCard = ({ item, onPress }: HomeFeedCardProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const hasMedia = !!item.mediaUrl;

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={onPress}>

      {/* 🔹 MEDIA (IMAGE / VIDEO THUMBNAIL) */}
      {hasMedia && (
        <View style={styles.leftImageContainer}>
          <FastImage
            source={{ uri: item.mediaUrl }}
            style={styles.mainImage}
            resizeMode={FastImage.resizeMode.cover}
          />

          {/* ▶️ VIDEO BADGE */}
          {item.mediaType === 'VIDEO' && (
            <Video
              source={{ uri: item.mediaUrl }}
              style={[StyleSheet.absoluteFill, styles.mainImage]}
              paused={true}
              resizeMode="cover"
            />
          )}
        </View>
      )}

      {/* 🔹 RIGHT CONTENT */}
      <View style={[styles.rightContent, !hasMedia && styles.fullWidth]}>

        {/* TEXT / CAPTION */}
        {!!item.caption && (
          <Text style={styles.description} numberOfLines={3}>
            {item.caption}
          </Text>
        )}

        {/* USER INFO */}
        <View style={styles.userInfo}>
          <FastImage
            source={{ uri: item.author.profilePhoto }}
            style={styles.avatar}
          />
          <View>
            <Text style={styles.userName}>{item.author.fullName}</Text>
            <Text style={styles.userHandle} numberOfLines={1}>
              @{item.author.username}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default HomeFeedCard;

/* 🔹 STYLES */
const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: themeColor.primaryLight,
      borderRadius: 16,
      overflow: 'hidden',
      width: '90%',
      alignSelf: 'center',
      height: 150,
      marginVertical: 8,
    },

    leftImageContainer: {
      width: '45%',
      height: '100%',
    },

    mainImage: {
      width: '100%',
      height: '100%',
    },

    videoBadge: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: 'rgba(0,0,0,0.6)',
      borderRadius: 12,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },

    videoText: {
      color: '#fff',
      fontSize: 12,
      fontFamily: fontFamily.boldfont,
    },

    rightContent: {
      width: '55%',
      padding: 12,
      justifyContent: 'space-between',
    },

    fullWidth: {
      width: '100%',
    },

    description: {
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: 14,
      lineHeight: 20,
    },

    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
    },

    avatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      marginRight: 10,
      borderWidth: 1,
      borderColor: themeColor.white,
    },

    userName: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 14,
    },

    userHandle: {
      color: themeColor.extraLightText,
      fontFamily: fontFamily.normalfont,
      fontSize: 12,
    },
  });

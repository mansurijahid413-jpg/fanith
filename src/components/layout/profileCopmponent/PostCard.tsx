import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';
import { ProfilePost } from '@/utils/content.utils';
import { POST_ICONS } from '@/assets/svg/SettingScreenSvg';
import Video from 'react-native-video';

interface PostCardProps {
  post: ProfilePost;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`;
    }
    return num.toString();
  };

  return (
    <View style={styles.container}>
      {/* User Info Header */}
      <View style={styles.header}>
        <Image source={post.user.avatar} style={styles.avatar} />
        <View style={styles.userInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.userName}>{post.user.name}</Text>
            <Text style={styles.username}>{post.user.username}</Text>
            <Text style={styles.timestamp}>· {post.timestamp}</Text>
          </View>
        </View>
        {/* {post.user.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{post.user.badge}</Text>
          </View>
        )}
        <TouchableOpacity style={styles.addTagButton}>
          <Text style={styles.addTagText}>Add Tag</Text>
        </TouchableOpacity> */}
      </View>

      {/* Post Content */}
      {post.text && <Text style={styles.postText}>{post.text}</Text>}

      {/* Hashtags */}
      {post.hashtags && post.hashtags.length > 0 && (
        <View style={styles.hashtagContainer}>
          {post.hashtags.map((tag, index) => (
            <Text key={index} style={styles.hashtag}>
              {tag}
            </Text>
          ))}
        </View>
      )}

      {/* Media Content */}
      {post.type === 'photo' && post.image && (
        <Image
          source={post.image}
          style={styles.postImage}
          resizeMode="cover"
        />
      )}

      {post.type === 'video' && post.video && (
        <Video
          source={{ uri: post.video }}
          style={styles.postVideo}
          resizeMode="contain"
          controls={true}
          paused={true}
        />
      )}

      {/* Stats/Engagement Row */}
      <View style={styles.statsContainer}>
        <TouchableOpacity style={styles.statItem}>
          <POST_ICONS.LikeIcon />
          <Text style={styles.statText}>{formatNumber(post.stats.likes)}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statItem}>
          <POST_ICONS.CommentIcon />

          <Text style={styles.statText}>
            {formatNumber(post.stats.comments)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statItem}>
          <POST_ICONS.ViewIcon />
          <Text style={styles.statText}>{formatNumber(post.stats.views)}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statItem}>
          <POST_ICONS.ShareIcon />
          <Text style={styles.statText}>{formatNumber(post.stats.shares)}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PostCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      backgroundColor: themeColor.primaryLight,
      borderBottomWidth: 1,
      borderBottomColor: themeColor.borderColor,
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginRight: 12,
    },
    userInfo: {
      flex: 1,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    userName: {
      fontSize: 15,
      fontWeight: '600',
      color: themeColor.text,
      marginRight: 4,
    },
    username: {
      fontSize: 14,
      color: themeColor.lightBlack,
      marginRight: 4,
    },
    timestamp: {
      fontSize: 14,
      color: themeColor.lightBlack,
    },
    badge: {
      backgroundColor: '#FF4444',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 4,
      marginRight: 8,
    },
    badgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    addTagButton: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: '#FF4444',
    },
    addTagText: {
      fontSize: 12,
      color: '#FF4444',
      fontWeight: '600',
    },
    postText: {
      fontSize: 15,
      lineHeight: 20,
      color: themeColor.text,
      marginBottom: 8,
    },
    hashtagContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 12,
    },
    hashtag: {
      fontSize: 14,
      color: themeColor.secondery,
      marginRight: 8,
      marginBottom: 4,
    },
    postImage: {
      width: '100%',
      height: 300,
      borderRadius: 12,
      marginBottom: 12,
    },
    videoContainer: {
      position: 'relative',
      width: '100%',
      height: 300,
      borderRadius: 12,
      marginBottom: 12,
      overflow: 'hidden',
    },
    playButton: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: [{ translateX: -30 }, { translateY: -30 }],
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    playIcon: {
      fontSize: 24,
      color: '#FFFFFF',
    },
    statsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingTop: 8,
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    iconText: {
      fontSize: 16,
      color: themeColor.text,
    },
    statText: {
      fontSize: 13,
      color: themeColor.text,
      fontWeight: '500',
    },
    postVideo: {
      width: '100%',
      height: 170,
      borderRadius: 12,
      marginBottom: 12,
    },
  });

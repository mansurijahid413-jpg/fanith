import { IMAGES } from '@/assets';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { useToastMessage } from '@/hooks/useToastMessage';
import type { themeType } from '@/interface/theme.type';
import { useLikePostMutation, useUnlikePostMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { useSharePost } from '@/utils/helper.utils';
import FastImage from '@d11/react-native-fast-image';
import moment from 'moment';
import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Video, { ViewType } from 'react-native-video';
import { useSelector } from 'react-redux';

export interface SpotlightPost {
  id: string;
  postType: string;
  sport?: string;
  caption?: string | null;
  mediaUrl?: string | null;
  mediaType?: 'IMAGE' | 'GIF' | 'VIDEO' | null;
  createdAt: string;
  author?: {
    fullName?: string | null;
    username?: string | null;
    profilePhoto?: string | null;
  } | null;
  likeCount?: number;
  commentCount?: number;
  viewCount?: number;
  isLikedByUser?: boolean;
  isPinned?: boolean;
}

interface HomeFeedCardProps {
  item: SpotlightPost;
  width: number;
  onPress: () => void;
  onGuestAction: () => void;
  onReactionChange: () => Promise<unknown>;
}

const countFormatter = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const formatCount = (value: number) => countFormatter.format(value).toLowerCase();

const HomeFeedCard = ({ item, width, onPress, onGuestAction, onReactionChange }: HomeFeedCardProps) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const { isGuest } = useSelector((state: RootState) => state.AuthManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const [likePost] = useLikePostMutation();
  const [unlikePost] = useUnlikePostMutation();
  const { sharePost } = useSharePost();
  const { showError } = useToastMessage();
  const reactionPending = useRef(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string>();
  const [failedMediaUrl, setFailedMediaUrl] = useState<string>();
  const [isUpdatingReaction, setIsUpdatingReaction] = useState(false);
  const { author, caption, mediaUrl, mediaType, createdAt, likeCount, commentCount, viewCount } = item;
  const avatarUrl = author?.profilePhoto?.trim();
  const authorName = author?.fullName?.trim() || author?.username?.trim() || 'Unknown fan';
  const postDate = moment(createdAt, moment.ISO_8601, true);
  const timestamp = postDate.isAfter() ? postDate.format('D MMM YYYY') : postDate.fromNow();
  const previewUrl = mediaUrl?.trim();
  const canShowMedia = !!previewUrl && failedMediaUrl !== previewUrl;
  const isImage = mediaType === 'IMAGE' || mediaType === 'GIF';
  const isVideo = mediaType === 'VIDEO';
  const reactionColor = item.isLikedByUser ? styles.activeReaction.color : themeColor.text;

  const handleReaction = async () => {
    if (isGuest) {
      onGuestAction();
      return;
    }
    if (reactionPending.current) return;

    reactionPending.current = true;
    setIsUpdatingReaction(true);
    try {
      const react = item.isLikedByUser ? unlikePost : likePost;
      await react(item.id).unwrap();
      await onReactionChange();
    } catch {
      if (__DEV__) console.warn('[HomeFeedCard] reaction_update_failed');
      showError('Could not update your reaction. Try again.');
    } finally {
      reactionPending.current = false;
      setIsUpdatingReaction(false);
    }
  };

  return (
    <View style={[styles.card, { width }]}>
      <TouchableOpacity accessibilityRole="button" activeOpacity={0.85} onPress={onPress} style={styles.post}>
        <View style={styles.authorRow}>
          <FastImage
            source={avatarUrl && failedAvatarUrl !== avatarUrl ? { uri: avatarUrl } : IMAGES.normalUser}
            onError={avatarUrl ? () => setFailedAvatarUrl(avatarUrl) : undefined}
            style={styles.avatar}
          />
          <View style={styles.authorInfo}>
            <Text style={styles.authorName} numberOfLines={1}>{authorName}</Text>
            {postDate.isValid() && (
              <Text style={styles.timestamp} numberOfLines={1}>{`· ${timestamp}`}</Text>
            )}
            {item.isPinned === true && (
              <Svg accessible accessibilityLabel="Pinned post" width={16} height={16} viewBox="0 0 24 24">
                <Path fill={themeColor.text} d="M16 2l6 6-3.5 1-4 4-.5 4-3.2-3.2L5 19.6 3.4 18l5.8-5.8L6 9l4-.5 4-4L16 2z" />
              </Svg>
            )}
          </View>
        </View>
        {!!caption?.trim() && <Text style={styles.caption} numberOfLines={3}>{caption}</Text>}
        {canShowMedia && (isImage || isVideo) && (
          <View style={styles.media}>
            {isImage ? (
              <FastImage
                source={{ uri: previewUrl }}
                onError={() => setFailedMediaUrl(previewUrl)}
                style={StyleSheet.absoluteFill}
                resizeMode={FastImage.resizeMode.cover}
              />
            ) : (
              <>
                <Video
                  source={{ uri: previewUrl }}
                  onError={() => setFailedMediaUrl(previewUrl)}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                  viewType={ViewType.TEXTURE}
                  paused
                  muted
                />
                <View pointerEvents="none" style={styles.playBadge}>
                  <Svg width={17} height={17} viewBox="0 0 24 24">
                    <Path fill="#fff" d="M8 5v14l11-7z" />
                  </Svg>
                </View>
              </>
            )}
          </View>
        )}
      </TouchableOpacity>
      <View style={styles.footer}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${item.isLikedByUser ? 'Remove reaction' : 'React'}${likeCount == null ? '' : `, ${likeCount} reactions`}`}
          accessibilityState={{ selected: !!item.isLikedByUser, disabled: isUpdatingReaction }}
          style={styles.metric}
          disabled={isUpdatingReaction}
          onPress={handleReaction}
        >
          <FEEDICONS.FireIcon stroke={reactionColor} fill={item.isLikedByUser ? reactionColor : undefined} />
          {likeCount != null && <Text style={[styles.count, { color: reactionColor }]}>{formatCount(likeCount)}</Text>}
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={commentCount == null ? 'Open comments' : `Open comments, ${commentCount} comments`}
          style={styles.metric}
          onPress={onPress}
        >
          <FEEDICONS.CommentIcon fill={themeColor.text} />
          {commentCount != null && <Text style={styles.count}>{formatCount(commentCount)}</Text>}
        </TouchableOpacity>
        {viewCount != null && (
          <View accessible accessibilityLabel={`${viewCount} views`} style={styles.metric}>
            <FEEDICONS.ViewIcon stroke={themeColor.text} />
            <Text style={styles.count}>{formatCount(viewCount)}</Text>
          </View>
        )}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Share post"
          style={styles.share}
          onPress={() => sharePost(item.id, caption || '')}
        >
          <FEEDICONS.ShareIcon stroke={themeColor.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default HomeFeedCard;

const createStyles = (themeColor: themeType, isDarkTheme: boolean) =>
  StyleSheet.create({
    card: {
      backgroundColor: isDarkTheme ? '#13161C' : themeColor.primary,
      borderWidth: 1,
      borderColor: isDarkTheme ? '#393D46' : '#D9DADE',
      borderRadius: 17,
      paddingHorizontal: 10,
      paddingTop: 8,
      paddingBottom: 1,
    },
    post: {
      gap: 7,
    },
    authorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },
    avatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
    },
    authorInfo: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      columnGap: 5,
    },
    authorName: {
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      flexShrink: 1,
    },
    timestamp: {
      color: isDarkTheme ? '#C4C7D1' : themeColor.lightBlack,
      fontFamily: fontFamily.normalfont,
      fontSize: 12,
    },
    caption: {
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      fontSize: 14,
      marginHorizontal: 2,
    },
    media: {
      aspectRatio: 2.12,
      marginHorizontal: 4,
      borderRadius: 8,
      backgroundColor: themeColor.primaryLight,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    playBadge: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: 'rgba(0,0,0,0.65)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 4,
    },
    metric: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    count: {
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: 14,
    },
    activeReaction: {
      color: isDarkTheme ? '#E76B6B' : themeColor.secondery,
    },
    share: {
      minWidth: 44,
      minHeight: 44,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
  });

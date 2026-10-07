import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Pressable, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';
import { Message } from '@/service/socket/socketService';
import PollOption, { PollOptionsGrid } from './PollOption';
import LivePoll from './LivePoll';
import LiveTrivia from './LiveTrivia';
import { BackIcon } from '@/assets/svg/MainSvg';
import { LiveChatStikers } from '@/assets/stikers/LiveChatStikers';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';
import ImageView from "react-native-image-viewing";
import MessageInlineActions from '@/components/layout/chatComponent/MessageInlineActions';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { IMAGES } from '@/assets';
import FirstShoutBanner from './FirstShoutBanner';
import { ms } from '@/utils/responsive.utils';

interface ChatBubbleProps {
  message: Message;
  isOwnTeam: boolean;
  onVotePoll?: (messageId: string, optionNumber: number) => void;
  onVoteTrivia?: (messageId: string, optionNumber: number) => void;
  onReply?: (message: Message) => void;
  activeReplyId?: string | null;
  onShowReplyMenu?: (messageId: string | null) => void;
  onReact?: (messageId: string, emoji: string) => void;
  onUnreact?: (messageId: string) => void;
  onProfilePress?: (userId: string) => void;
  onReplyPress?: (messageId: string) => void;
  senderTeamColor?: string;
  onShowReactions?: (messageId: string) => void;
  activeSponsor?: any;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  isOwnTeam,
  onVotePoll,
  onVoteTrivia,
  onReply,
  activeReplyId,
  onShowReplyMenu,
  onReact,
  onUnreact,
  onProfilePress,
  onReplyPress,
  senderTeamColor,
  onShowReactions,
  activeSponsor
}) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const styles = useMemo(
    () => createStyle(themeColor, isOwnTeam),
    [themeColor, isOwnTeam],
  );



  const isOwnMessage = message.userId === user?.id;
  const showReplyMenu = activeReplyId === message.id;

  // Move flags up so they are available for the gesture
  const isPoll = message.type === 'poll' || message.messageType === 'poll';
  const isTrivia =
    message.type === 'trivia' || message.messageType === 'trivia';
  const isSticker =
    message.type === 'sticker' || message.messageType === 'sticker';
  const isMediaPost =
    message.type === 'media_post' ||
    message.messageType === 'media_post' ||
    !!message.mediaPost;
  const isFirstShout =
    message.type === 'first_shout' || message.messageType === 'first_shout';

  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const [lastTap, setLastTap] = useState<number>(0);

  const handlePress = () => {
    if (activeReplyId) {
      onShowReplyMenu?.(null);
      if (activeReplyId === message.id) {
        return;
      }
    }

    if (isMediaPost || isSticker) {
      const mediaPost = message.mediaPost;
      const mediaUrl = mediaPost?.mediaUrl || message.mediaUrl || message.stickerUrl || (message as any).sticker?.imageUrl;
      const mediaType = isSticker ? 'IMAGE' : (mediaPost?.mediaType || (message.contentType?.includes('video') ? 'VIDEO' : 'IMAGE'));
      if (mediaType === 'IMAGE' || !mediaType || 'GIF') {
        setIsViewerVisible(true);
        return;
      }
    }

    if (isOwnMessage) return;

    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (lastTap && now - lastTap < DOUBLE_TAP_DELAY) {
      if (!isPoll && !isTrivia) {
        onReply?.(message);
      }
    } else {
      setLastTap(now);
    }
  };

  const EMOJI_MAP: { [key: string]: string } = {
    like: '🔥',
    love: '💥',
    laugh: '🎉',
    wow: '😱',
    sad: '😂',
  };

  const handleLongPress = () => {
    if (!isPoll && !isTrivia && !isOwnMessage) {
      onShowReplyMenu?.(message.id);
    }
  };

  const handleReplyPress = () => {
    onReply?.(message);
    onShowReplyMenu?.(null);
  };

  const translateX = useSharedValue(0);
  const isReplyTriggered = useSharedValue(false);

  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      if (isOwnTeam) {
        if (event.translationX < 0) {
          translateX.value = event.translationX;
          if (event.translationX < -50 && !isReplyTriggered.value) {
            isReplyTriggered.value = true;
          }
        }
      } else {
        if (event.translationX > 0) {
          translateX.value = event.translationX;
          if (event.translationX > 50 && !isReplyTriggered.value) {
            isReplyTriggered.value = true;
          }
        }
      }
    })
    .onEnd(() => {
      if (isOwnTeam) {
        if (translateX.value < -50) {
          runOnJS(handleReplyPress)();
        }
      } else {
        if (translateX.value > 50) {
          runOnJS(handleReplyPress)();
        }
      }
      translateX.value = withSpring(0);
      isReplyTriggered.value = false;
    })
    .activeOffsetX([-10, 10])
    .enabled(!isPoll && !isTrivia && !isFirstShout);

  const animatedBubbleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const animatedReplyIconStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      Math.abs(translateX.value),
      [0, 50],
      [0, 1],
      Extrapolation.CLAMP
    );
    const scale = interpolate(
      Math.abs(translateX.value),
      [0, 50],
      [0.5, 1],
      Extrapolation.CLAMP
    );
    return {
      opacity,
      transform: [{ scale }],
    };
  });

  // -----------------------------

  const renderPoll = () => {
    if (message.poll) {
      return (
        <LivePoll
          poll={message.poll}
          messageId={message.id}
          activeSponsor={activeSponsor}
          onVote={(mid: string, optNum: number) => onVotePoll?.(mid, optNum)}
          themeColor={themeColor}
        />
      );
    }

    if (!message.pollData) return null;

    return (
      <View style={styles.pollContainer}>
        <Text style={styles.pollQuestion}>
          {/* 🚨 */} {message.pollData.question}
        </Text>

        <PollOptionsGrid>
          {message.pollData.options.map((option, index) => (
            <PollOption
              key={option.id}
              label={option.text}
              percent={option.percentage}
              votes={option.votes}
              revealed
              onPress={() => onVotePoll?.(message.pollData!.messageId, index + 1)}
            />
          ))}
        </PollOptionsGrid>

        <Text style={styles.pollFooter}>
          {message.pollData.totalVotes} votes • Get 50 points for your insight!
        </Text>
        <Text style={styles.pollCreator}>
          Created by: {message.pollData.createdBy}
        </Text>
      </View>
    );
  };

  const renderTrivia = () => {
    if (!message.trivia) return null;

    return (
      <LiveTrivia
        trivia={message.trivia}
        messageId={message.id}
        activeSponsor={activeSponsor}
        onVote={(mid, optNum) => onVoteTrivia?.(mid, optNum)}
        themeColor={themeColor}
      />
    );
  };

  const renderAggregatedReactions = () => {
    const reactionCounts = [
      { emoji: EMOJI_MAP.like, count: message.likeCount || 0 },
      { emoji: EMOJI_MAP.love, count: message.loveCount || 0 },
      { emoji: EMOJI_MAP.laugh, count: message.laughCount || 0 },
      { emoji: EMOJI_MAP.wow, count: message.wowCount || 0 },
      { emoji: EMOJI_MAP.sad, count: message.sadCount || 0 },
    ].filter(r => r.count > 0);

    if (reactionCounts.length === 0) return null;

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onShowReactions?.(message.id)}
        style={[
          styles.reactionContainer,
          {
            position: 'absolute',
            bottom: -18,
            [isOwnTeam ? 'right' : 'left']: 0,
            zIndex: 10,
          }
        ]}
      >
        {reactionCounts.map((r, index) => (
          <View key={index} style={[styles.reactionItem, { marginLeft: index === 0 ? 0 : 4 }]}>
            <Text style={styles.reactionEmoji}>{r.emoji}</Text>
            <Text style={styles.reactionCountText}>
              {r.count}{index < reactionCounts.length - 1 ? ' ' : ''}
            </Text>
          </View>
        ))}
      </TouchableOpacity>
    );
  };

  const renderSticker = () => {
    const stickerUrl = message.stickerUrl || message.sticker?.imageUrl;

    if (stickerUrl) {
      return (
        <FastImage
          source={{ uri: stickerUrl }}
          style={styles.stickerInChat}
          resizeMode="contain"
        />
      );
    }

    const stickerId = message.stickerId || message.content;
    if (!stickerId) return null;

    const sticker = LiveChatStikers.find(s => s.id === stickerId);
    if (!sticker) return null;

    return (
      <FastImage
        source={sticker.image}
        style={styles.stickerInChat}
        resizeMode="contain"
      />
    );
  };

  const renderMediaPost = () => {
    const mediaPost = message.mediaPost;
    const mediaUrl = mediaPost?.mediaUrl || message.mediaUrl;
    const mediaType = mediaPost?.mediaType || (message.contentType?.includes('video') ? 'VIDEO' : 'IMAGE');
    const isVideo = mediaType === 'VIDEO';
    const caption = mediaPost?.caption || message.caption;

    if (!mediaUrl) return null;

    return (
      <View style={styles.whatsappMediaContainer}>
        {isVideo ? (
          <Video
            source={{ uri: mediaUrl }}
            style={styles.whatsappMedia}
            resizeMode="cover"
            controls={true}
            paused={true}
          />
        ) : (
          <FastImage
            source={{ uri: mediaUrl }}
            style={[styles.whatsappMedia, { alignSelf: 'center' }, message.isUploading && { opacity: 0.5 }]}
            resizeMode="cover"
          />
        )}
        {message.isUploading && (
          <View style={[StyleSheet.absoluteFill, { justifyContent: 'center', alignItems: 'center', zIndex: 10 }]}>
            <ActivityIndicator size="large" color={themeColor.primary || '#FFFFFF'} />
          </View>
        )}
        {caption && (
          <View style={styles.whatsappCaptionContainer}>
            <Text style={styles.messageText}>{caption}</Text>
          </View>
        )}
      </View>
    );
  };

  const userAvatar = message.userAvatar || (message as any).user?.profilePhoto;

  const userName =
    message.userName ||
    (message as any).user?.username ||
    (message as any).user?.name ||
    'User';

  const renderFirstShout = (item?: any) => {
    return (
      <FirstShoutBanner
        isBubble
        username={userName}
        userAvatar={userAvatar}
        data={item || {}}
        activeSponsor={activeSponsor}
      />
    );
  };

  // For polls and trivia, always center them
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.container,
          isPoll || isTrivia || isFirstShout
            ? styles.centerPoll
            : isOwnTeam
              ? styles.ownTeam
              : styles.otherTeam,
        ]}
      >
        {/* Reply Icon Background (reveals during swipe) */}
        {!isPoll && !isTrivia && !isFirstShout && (
          <Animated.View style={[styles.swipeReplyIconContainer, animatedReplyIconStyle]}>
            <View style={styles.swipeReplyIconCircle}>
              <BackIcon width={16} height={16} fill={themeColor.text} style={{ transform: [{ scaleX: isOwnTeam ? 1 : -1 }] }} />
            </View>
          </Animated.View>
        )}

        <Animated.View
          style={[
            styles.messageRow,
            animatedBubbleStyle,
            (isPoll || isTrivia || isFirstShout) && { justifyContent: 'center' },
          ]}
        >
          {/* OTHER TEAM AVATAR - Hide for polls and trivia */}
          {!isOwnTeam && !isPoll && !isTrivia && !isFirstShout && (
            <View style={styles.avatarWithNameContainer}>
              <TouchableOpacity style={styles.avatarContainer} activeOpacity={0.9} onPress={() => {
                onShowReplyMenu?.(null);
                onProfilePress?.(message.userId);
              }}>
                {userAvatar ? (
                  <FastImage source={{ uri: userAvatar }} style={styles.avatar} />
                ) : (
                  <FastImage source={IMAGES.normalUser} style={styles.avatar} />
                )}
              </TouchableOpacity>
              {/* <Text
                style={styles.userNameSide}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {userName}
              </Text> */}
            </View>
          )}

          {/* MESSAGE BUBBLE */}
          {isPoll ? (
            /* Polls move outside the bubble wrapper to take full device width */
            <View style={[styles.pollBubble, styles.pollBubbleWrapper]}>
              {renderPoll()}
            </View>
          ) : isTrivia ? (
            /* Trivia move outside the bubble wrapper to take full device width */
            <View style={[styles.pollBubble, styles.pollBubbleWrapper]}>
              {renderTrivia()}
            </View>
          ) : isFirstShout ? (
            <View style={[styles.pollBubble, styles.pollBubbleWrapper, { backgroundColor: 'transparent', width: '90%' }]}>
              {renderFirstShout(message)}
            </View>
          ) : isSticker ? (
            <View style={styles.bubbleCol}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePress}
                onLongPress={handleLongPress}
                style={[
                  styles.bubbleWrapper,
                  {
                    backgroundColor: message.replyTo?.content
                      ? senderTeamColor || (isOwnTeam ? '#9E1D1D' : '#1E5AA8')
                      : 'transparent',
                    borderRadius: 20,
                    marginBottom: 4,
                    padding: 8,
                    maxWidth: 200,
                    alignSelf: isOwnTeam ? 'flex-end' : 'flex-start',
                  },
                ]}
              >
                {message.replyTo && (message as any).type !== 'poll' && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      onShowReplyMenu?.(null);
                      message.replyTo?.id && onReplyPress?.(message.replyTo.id);
                    }}
                    style={styles.replyBubblePreview}
                  >
                    <View style={styles.replyHeader}>
                      <Text style={styles.replyUserName}>
                        Replying to {message.replyTo.userName || (message.replyTo as any)?.user?.username}:
                      </Text>
                    </View>
                    <View style={styles.replyContentWrapper}>
                      <Text style={styles.replyContentText} numberOfLines={2}>
                        {message.replyTo.content}
                      </Text>
                      {message.replyTo?.messageType === 'sticker' && (message.replyTo as any)?.sticker?.imageUrl && (
                        <Image
                          source={{ uri: (message.replyTo as any).sticker.imageUrl }}
                          style={styles.replyMedia}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
                <Text style={styles.senderNameInBubble}>{userName}</Text>
                {renderSticker()}
                {renderAggregatedReactions()}
              </TouchableOpacity>

              {showReplyMenu && (
                <View style={styles.inlineActionWrapper}>
                  <MessageInlineActions
                    isMyMessage={isOwnMessage}
                    themeColor={themeColor}
                    onReact={(emoji) => {
                      const myReaction = message.reactions?.find((r: any) => r.userId === user?.id);
                      if (myReaction && myReaction.emoji === emoji) {
                        onUnreact?.(message.id);
                      } else {
                        onReact?.(message.id, emoji);
                      }
                      onShowReplyMenu?.(null);
                    }}
                    onReply={handleReplyPress}
                    onDelete={() => {
                      onShowReplyMenu?.(null);
                    }}
                  />
                </View>
              )}
            </View>
          ) : isMediaPost ? (
            <View style={styles.bubbleCol}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePress}
                onLongPress={handleLongPress}
                style={styles.bubbleWrapper}
              >
                {message.replyTo && (message as any).type !== 'poll' && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      onShowReplyMenu?.(null);
                      message.replyTo?.id && onReplyPress?.(message.replyTo.id);
                    }}
                    style={styles.replyBubblePreview}
                  >
                    <View style={styles.replyHeader}>
                      <Text style={styles.replyUserName}>
                        Replying to {message.replyTo.userName || (message.replyTo as any).user?.username}:
                      </Text>
                    </View>
                    <View style={styles.replyContentWrapper}>
                      <Text style={styles.replyContentText} numberOfLines={2}>
                        {message.replyTo.content}
                      </Text>
                      {(message.replyTo?.mediaPost?.mediaUrl || (message.replyTo?.messageType === 'sticker' && (message.replyTo as any)?.sticker?.imageUrl)) && (
                        <Image
                          source={{ uri: message.replyTo?.mediaPost?.mediaUrl || (message.replyTo as any)?.sticker?.imageUrl }}
                          style={styles.replyMedia}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
                <View
                  style={[
                    styles.bubble,
                    isOwnTeam ? styles.ownBubble : styles.otherBubble,
                    { padding: 4, paddingHorizontal: 3, paddingVertical: 3 },
                    senderTeamColor ? { backgroundColor: senderTeamColor } : {},
                  ]}
                >
                  <Text style={styles.senderNameInBubble}>{userName}</Text>
                  {renderMediaPost()}
                  {renderAggregatedReactions()}
                </View>
              </TouchableOpacity>

              {showReplyMenu && (
                <View style={styles.inlineActionWrapper}>
                  <MessageInlineActions
                    isMyMessage={isOwnMessage}
                    themeColor={themeColor}
                    onReact={(emoji) => {
                      const myReaction = message.reactions?.find((r: any) => r.userId === user?.id);
                      if (myReaction && myReaction.emoji === emoji) {
                        onUnreact?.(message.id);
                      } else {
                        onReact?.(message.id, emoji);
                      }
                      onShowReplyMenu?.(null);
                    }}
                    onReply={handleReplyPress}
                    onDelete={() => {
                      onShowReplyMenu?.(null);
                    }}
                  />
                </View>
              )}
            </View>
          ) : (
            <View style={styles.bubbleCol}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePress}
                onLongPress={handleLongPress}
                style={styles.bubbleWrapper}
              >
                <View
                  style={[
                    styles.bubble,
                    isOwnTeam ? styles.ownBubble : styles.otherBubble,
                    senderTeamColor ? { backgroundColor: senderTeamColor } : {},
                    {
                      // paddingVertical: 5,
                      // paddingHorizontal: 10
                    },
                  ]}

                >
                  <Text style={styles.senderNameInBubble}>{userName}</Text>
                  {message.replyTo && (message as any).type !== 'poll' && (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => {
                        onShowReplyMenu?.(null);
                        message.replyTo?.id && onReplyPress?.(message.replyTo.id);
                      }}
                      style={styles.replyBubblePreview}
                    >
                      <View style={styles.replyHeader}>
                        <Text style={styles.replyUserName}>
                          Replying to {message.replyTo?.userName || (message.replyTo as any)?.user?.username}:
                        </Text>
                      </View>
                      <View style={styles.replyContentWrapper}>
                        <Text
                          style={styles.replyContentText}
                          numberOfLines={2}
                        >
                          {message.replyTo?.content}
                        </Text>
                        {(message.replyTo?.mediaPost?.mediaUrl || (message.replyTo?.messageType === 'sticker' && (message.replyTo as any)?.sticker?.imageUrl)) && (
                          <Image
                            source={{ uri: message.replyTo?.mediaPost?.mediaUrl || (message.replyTo as any)?.sticker?.imageUrl }}
                            style={styles.replyMedia}
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                  )}

                  {/* <Text style={styles.senderNameInBubble}>{userName}</Text> */}
                  <Text style={styles.messageText}>{message.content}</Text>
                  {renderAggregatedReactions()}
                </View>
              </TouchableOpacity>

              {showReplyMenu && (
                <View style={styles.inlineActionWrapper}>
                  <MessageInlineActions
                    isMyMessage={isOwnMessage}
                    themeColor={themeColor}
                    onReact={(emoji) => {
                      const myReaction = message.reactions?.find((r: any) => r.userId === user?.id);
                      if (myReaction && myReaction.emoji === emoji) {
                        onUnreact?.(message.id);
                      } else {
                        onReact?.(message.id, emoji);
                      }
                      onShowReplyMenu?.(null);
                    }}
                    onReply={handleReplyPress}
                    onDelete={() => {
                      onShowReplyMenu?.(null);
                    }}
                  />
                </View>
              )}
            </View>
          )}

          {/* OWN TEAM AVATAR - Hide for polls and trivia */}
          {isOwnTeam && !isPoll && !isTrivia && !isFirstShout && (
            <View style={styles.avatarWithNameContainer}>
              {/* <Text
                style={styles.userNameSide}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {userName}
              </Text> */}
              <TouchableOpacity style={styles.avatarContainer} activeOpacity={0.9} onPress={() => {
                onShowReplyMenu?.(null);
                onProfilePress?.(message.userId);
              }}>
                {userAvatar ? (
                  <FastImage source={{ uri: userAvatar }} style={styles.avatar} />
                ) : (
                  <FastImage source={IMAGES.normalUser} style={styles.avatar} />
                )}
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
        <ImageView
          images={[{ uri: (message.mediaPost?.mediaUrl || message.mediaUrl || message.stickerUrl || (message as any).sticker?.imageUrl) }]}
          imageIndex={0}
          visible={isViewerVisible}
          onRequestClose={() => setIsViewerVisible(false)}
        />
      </Animated.View>
    </GestureDetector>
  );
};

export default ChatBubble;

const createStyle = (themeColor: themeType, isOwnTeam: boolean) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      marginVertical: 6,
      // paddingHorizontal: 8, // ⬅️ reduced
      // alignItems: 'flex-start',
    },

    ownTeam: {
      justifyContent: 'flex-end',
    },

    otherTeam: {
      justifyContent: 'flex-start',
    },

    centerPoll: {
      justifyContent: 'center',
    },

    avatarWithNameContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 4,
      gap: 6,
    },

    avatarContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },

    avatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
    },

    userNameSide: {
      color: themeColor.text,
      fontSize: 12,
      fontFamily: fontFamily.semifont,
      maxWidth: 80,
    },

    userNameBelow: {
      color: themeColor.text,
      fontSize: 10,
      fontFamily: fontFamily.normalfont,
      marginTop: 2,
      maxWidth: 44,
      textAlign: 'center',
    },

    bubbleWrapper: {
      maxWidth: '100%',
      marginBottom: 10
    },

    bubbleCol: {
      maxWidth: '75%',
      alignItems: isOwnTeam ? 'flex-end' : 'flex-start',
    },

    pollBubbleWrapper: {
      width: width * 0.9, // 90% of device width
    },

    bubble: {
      borderRadius: 16,
      paddingHorizontal: 10,
      paddingVertical: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },

    ownBubble: {
      backgroundColor: '#9E1D1D',
      borderBottomRightRadius: 20,
      borderTopRightRadius: 0,
      marginRight: 6,
    },

    otherBubble: {
      backgroundColor: '#1E5AA8',
      borderBottomLeftRadius: 20,
      borderTopLeftRadius: 0,
      marginLeft: 6,
    },

    pollBubble: {
      backgroundColor: themeColor.primaryLight,
      borderRadius: 16,
      width: '100%', // Take full width of wrapper
    },

    messageText: {
      color: '#FFFFFF',
      fontSize: ms(15),
      fontFamily: fontFamily.normalfont,
      lineHeight: 20,
    },
    senderNameInBubble: {
      color: 'rgba(255,255,255,0.6)',
      fontSize: ms(13),
      fontFamily: fontFamily.semifont,
      marginBottom: 4,
      alignSelf: isOwnTeam ? 'flex-end' : 'flex-start',
    },
    replyBubblePreview: {
      backgroundColor: 'rgba(0,0,0,0.15)',
      padding: 10,
      borderRadius: 16,
      borderWidth: 1,
      borderLeftWidth: 1,
      borderColor: 'rgba(255,255,255,0.6)',
      marginBottom: 8,
    },
    replyHeader: {
      marginBottom: 4,
    },
    replyUserName: {
      color: 'rgba(255,255,255,0.9)',
      fontSize: 11,
      fontFamily: fontFamily.semifont,
      fontStyle: 'italic',
    },
    replyContentText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontFamily: fontFamily.normalfont,
      flex: 1,
      lineHeight: 18,
    },
    pollContainer: {
      marginTop: 8,
    },

    pollQuestion: {
      color: '#FFFFFF',
      fontSize: 16,
      fontFamily: fontFamily.boldfont,
      marginBottom: 12,
    },

    pollFooter: {
      color: '#FFFFFF',
      fontSize: 11,
      fontFamily: fontFamily.normalfont,
      marginTop: 8,
      opacity: 0.8,
    },

    pollCreator: {
      color: '#FFFFFF',
      fontSize: 10,
      fontFamily: fontFamily.normalfont,
      marginTop: 4,
      opacity: 0.7,
    },
    messageRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      width: '100%',
      justifyContent: isOwnTeam ? 'flex-end' : 'flex-start',
    },
    swipeReplyIconContainer: {
      position: 'absolute',
      ...(isOwnTeam ? { right: -40 } : { left: -40 }),
      top: 0,
      bottom: 0,
      justifyContent: 'center',
      alignItems: 'center',
      width: 40,
    },
    swipeReplyIconCircle: {
      backgroundColor: 'rgba(0,0,0,0.2)',
      width: 30,
      height: 30,
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
    },
    replyMenuButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(30, 30, 30, 0.95)',
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 24,
      marginTop: 4,
      alignSelf: isOwnTeam ? 'flex-end' : 'flex-start',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 4,
    },
    replyIcon: {
      marginRight: 8,
    },
    replyButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontFamily: fontFamily.semifont,
    },
    stickerInChat: {
      width: 120,
      height: 120,
      marginVertical: 4,
      borderRadius: 16,
    },
    whatsappMediaContainer: {
      borderRadius: 16,
      overflow: 'hidden',
      // backgroundColor: 'rgba(0,0,0,0.1)',
    },
    whatsappMedia: {
      width: width * 0.5,
      aspectRatio: 1,
    },
    whatsappCaptionContainer: {
      padding: 8,
    },
    reactionContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primaryLight || 'rgba(0,0,0,0.6)',
      borderRadius: 16,
      paddingHorizontal: 6,
      paddingVertical: 4,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.2)',
      zIndex: 1,
    },
    reactionItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    reactionEmoji: {
      fontSize: 12,
    },
    reactionCountText: {
      color: themeColor.text,
      fontSize: 12,
      fontFamily: fontFamily.normalfont,
      marginLeft: 4,
    },
    inlineActionWrapper: {
      alignSelf: isOwnTeam ? 'flex-end' : 'flex-start',
      marginTop: 12,
    },
    replyContentWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    replyMedia: {
      width: 40,
      height: 40,
      borderRadius: 4,
    },
    replyTextColumn: {
      flex: 1,
    },
  });

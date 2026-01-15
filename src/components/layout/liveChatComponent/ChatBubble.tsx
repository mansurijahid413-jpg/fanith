import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';
import { Message } from '@/service/socket/socketService';
import PollOption from './PollOption';
import LivePoll from './LivePoll';
import LiveTrivia from './LiveTrivia';
import { BackIcon } from '@/assets/svg/MainSvg';
import { LiveChatStikers } from '@/assets/stikers/LiveChatStikers';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

interface ChatBubbleProps {
  message: Message;
  isOwnTeam: boolean;
  onVotePoll?: (messageId: string, optionNumber: number) => void;
  onVoteTrivia?: (messageId: string, optionNumber: number) => void;
  onReply?: (message: Message) => void;
  activeReplyId?: string | null;
  onShowReplyMenu?: (messageId: string | null) => void;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  isOwnTeam,
  onVotePoll,
  onVoteTrivia,
  onReply,
  activeReplyId,
  onShowReplyMenu,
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

  const [lastTap, setLastTap] = React.useState<number>(0);

  const handlePress = () => {
    if (showReplyMenu) {
      onShowReplyMenu?.(null);
      return;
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
      if (event.translationX > 0) {
        translateX.value = event.translationX;
        if (event.translationX > 50 && !isReplyTriggered.value) {
          isReplyTriggered.value = true;
        }
      }
    })
    .onEnd(() => {
      if (translateX.value > 50) {
        runOnJS(handleReplyPress)();
      }
      translateX.value = withSpring(0);
      isReplyTriggered.value = false;
    })
    .activeOffsetX([-10, 10])
    .enabled(!isPoll && !isTrivia);

  const animatedBubbleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const animatedReplyIconStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, 50],
      [0, 1],
      Extrapolation.CLAMP
    );
    const scale = interpolate(
      translateX.value,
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
          onVote={(mid, optNum) => onVotePoll?.(mid, optNum)}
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
        onVote={(mid, optNum) => onVoteTrivia?.(mid, optNum)}
        themeColor={themeColor}
      />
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
            style={styles.whatsappMedia}
            resizeMode="cover"
          />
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

  // For polls and trivia, always center them
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.container,
          isPoll || isTrivia
            ? styles.centerPoll
            : isOwnTeam
              ? styles.ownTeam
              : styles.otherTeam,
        ]}
      >
        {/* Reply Icon Background (reveals during swipe) */}
        {!isPoll && !isTrivia && (
          <Animated.View style={[styles.swipeReplyIconContainer, animatedReplyIconStyle]}>
            <View style={styles.swipeReplyIconCircle}>
              <BackIcon width={16} height={16} fill={themeColor.text} style={{ transform: [{ scaleX: -1 }] }} />
            </View>
          </Animated.View>
        )}

        <Animated.View style={[styles.messageRow, animatedBubbleStyle]}>
          {/* OTHER TEAM AVATAR - Hide for polls and trivia */}
          {!isOwnTeam && !isPoll && !isTrivia && (
            <View style={styles.avatarContainer}>
              {userAvatar && (
                <Image source={{ uri: userAvatar }} style={styles.avatar} />
              )}
              <Text
                style={styles.userNameBelow}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {userName}
              </Text>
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
          ) : isSticker ? (
            <View style={[styles.bubbleCol, { maxWidth: '100%' }]}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePress}
                onLongPress={handleLongPress}
                style={styles.bubbleWrapper}
              >
                {message.replyTo && (message as any).type !== 'poll' && (
                  <View
                    style={[
                      styles.replyBubblePreview,
                      {
                        backgroundColor: isOwnTeam ? '#1E5AA8' : '#9E1D1D',
                        borderRadius: 12,
                        marginBottom: 4,
                        maxWidth: 200,
                        alignSelf: isOwnTeam ? 'flex-end' : 'flex-start',
                      },
                    ]}
                  >
                    <Text style={styles.replyUserName}>
                      {message.replyTo.userName}
                    </Text>
                    <Text style={styles.replyContentText} numberOfLines={1}>
                      {message.replyTo.content}
                    </Text>
                  </View>
                )}
                {renderSticker()}
              </TouchableOpacity>

              {showReplyMenu && (
                <TouchableOpacity
                  style={styles.replyMenuButton}
                  onPress={handleReplyPress}
                >
                  <BackIcon
                    width={16}
                    height={16}
                    fill="#FFFFFF"
                    style={styles.replyIcon}
                  />
                  <Text style={styles.replyButtonText}>Reply</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : isMediaPost ? (
            <View style={[styles.bubbleCol, { maxWidth: '100%' }]}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePress}
                onLongPress={handleLongPress}
                style={styles.bubbleWrapper}
              >
                {message.replyTo && (message as any).type !== 'poll' && (
                  <View
                    style={[
                      styles.replyBubblePreview,
                      {
                        backgroundColor: isOwnTeam ? '#1E5AA8' : '#9E1D1D',
                        borderRadius: 12,
                        marginBottom: 4,
                        maxWidth: 200,
                        alignSelf: isOwnTeam ? 'flex-end' : 'flex-start',
                      },
                    ]}
                  >
                    <Text style={styles.replyUserName}>
                      {message.replyTo.userName}
                    </Text>
                    <Text style={styles.replyContentText} numberOfLines={1}>
                      {message.replyTo.content}
                    </Text>
                  </View>
                )}
                <View
                  style={[
                    styles.bubble,
                    isOwnTeam ? styles.ownBubble : styles.otherBubble,
                    { padding: 4, paddingHorizontal: 3, paddingVertical: 3 },
                  ]}
                >
                  {renderMediaPost()}
                </View>
              </TouchableOpacity>

              {showReplyMenu && (
                <TouchableOpacity
                  style={styles.replyMenuButton}
                  onPress={handleReplyPress}
                >
                  <BackIcon
                    width={16}
                    height={16}
                    fill="#FFFFFF"
                    style={styles.replyIcon}
                  />
                  <Text style={styles.replyButtonText}>Reply</Text>
                </TouchableOpacity>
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
                    {
                      // paddingVertical: 5,
                      // paddingHorizontal: 10
                    },
                  ]}
                >
                  {message.replyTo && (message as any).type !== 'poll' && (
                    <View style={styles.replyBubblePreview}>
                      <Text style={styles.replyUserName}>
                        {message.replyTo?.user?.username}
                      </Text>
                      <Text style={styles.replyContentText} numberOfLines={1}>
                        {message.replyTo?.content}
                      </Text>
                    </View>
                  )}
                  <Text style={styles.messageText}>{message.content}</Text>
                </View>
              </TouchableOpacity>

              {showReplyMenu && (
                <TouchableOpacity
                  style={styles.replyMenuButton}
                  onPress={handleReplyPress}
                >
                  <BackIcon
                    width={16}
                    height={16}
                    fill="#FFFFFF"
                    style={styles.replyIcon}
                  />
                  <Text style={styles.replyButtonText}>Reply</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* OWN TEAM AVATAR - Hide for polls and trivia */}
          {isOwnTeam && !isPoll && !isTrivia && (
            <View style={styles.avatarContainer}>
              {userAvatar && (
                <Image source={{ uri: userAvatar }} style={styles.avatar} />
              )}
              <Text
                style={styles.userNameBelow}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {userName}
              </Text>
            </View>
          )}
        </Animated.View>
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

    avatarContainer: {
      alignItems: 'center',
      marginHorizontal: 2, // ⬅️ reduced gap
      justifyContent: 'flex-end'
    },

    avatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      marginBottom: 2,
    },

    bubbleWrapper: {
      maxWidth: '100%',
    },

    bubbleCol: {
      maxWidth: '75%',
      alignItems: isOwnTeam ? 'flex-end' : 'flex-start',
    },

    pollBubbleWrapper: {
      width: width * 0.9, // 90% of device width
      alignSelf: 'center',
    },

    bubble: {
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },

    ownBubble: {
      backgroundColor: '#1E5AA8',
      borderBottomRightRadius: 4,
      marginRight: 6,
    },

    otherBubble: {
      backgroundColor: '#9E1D1D',
      borderBottomLeftRadius: 4,
      marginLeft: 6,
    },

    pollBubble: {
      backgroundColor: themeColor.primaryLight,
      borderRadius: 16,
      width: '100%', // Take full width of wrapper
    },

    userNameBelow: {
      color: themeColor.text,
      fontSize: 10,
      fontFamily: fontFamily.normalfont,
      marginTop: 2,
      maxWidth: 44, // ⬅️ keeps name compact
      textAlign: 'center',
    },

    messageText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontFamily: fontFamily.normalfont,
      lineHeight: 20,
    },
    replyBubblePreview: {
      backgroundColor: 'rgba(0,0,0,0.1)',
      padding: 8,
      borderRadius: 8,
      borderLeftWidth: 3,
      borderLeftColor: '#FFFFFF',
      marginBottom: 6,
    },
    replyUserName: {
      color: '#FFFFFF',
      fontSize: 12,
      fontFamily: fontFamily.boldfont,
    },
    replyContentText: {
      color: 'rgba(255,255,255,0.7)',
      fontSize: 12,
      fontFamily: fontFamily.normalfont,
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
      alignItems: 'flex-end',
      width: '100%',
      justifyContent: isOwnTeam ? 'flex-end' : 'flex-start',
    },
    swipeReplyIconContainer: {
      position: 'absolute',
      left: -40,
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
    },
    whatsappMediaContainer: {
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: 'rgba(0,0,0,0.1)',
    },
    whatsappMedia: {
      width: width * 0.5,
      aspectRatio: 1,
    },
    whatsappCaptionContainer: {
      padding: 8,
    },
  });

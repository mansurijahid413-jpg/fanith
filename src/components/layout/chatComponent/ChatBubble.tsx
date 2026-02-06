import { StyleSheet, Text, View, Pressable } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    runOnJS,
    interpolate,
    Extrapolation,
} from 'react-native-reanimated';
import { BackIcon } from '@/assets/svg/MainSvg';
import { UnSeenIcon, SeenIcon } from '@/assets/svg/LiveChatSVg'

type ChatBubbleProps = {
    message: string
    time: string
    isMyMessage: boolean
    isRead?: boolean
    onLongPress?: () => void
    reactions?: any[]
    onReactionPress?: (reaction: any) => void
    onReply?: () => void
    replyTo?: any
    isDeleted?: boolean
}

const EMOJI_MAP: { [key: string]: string } = {
    like: '👍',
    love: '❤️',
    laugh: '😂',
    wow: '😮',
    sad: '😢',
}

const ChatBubble = ({
    message,
    time,
    isMyMessage,
    isRead,
    onLongPress,
    reactions,
    onReactionPress,
    onReply,
    replyTo,
    isDeleted
}: ChatBubbleProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager)
    const styles = useMemo(
        () => createStyle(themeColor, isMyMessage),
        [themeColor, isMyMessage]
    )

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
                if (onReply) {
                    runOnJS(onReply)();
                }
            }
            translateX.value = withSpring(0);
            isReplyTriggered.value = false;
        })
        .activeOffsetX([-10, 10])
        .enabled(!isDeleted);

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

    return (
        <GestureDetector gesture={gesture}>
            <View style={styles.mainWrapper}>
                <Animated.View style={[styles.swipeReplyIconContainer, animatedReplyIconStyle]}>
                    <View style={styles.swipeReplyIconCircle}>
                        <BackIcon width={16} height={16} fill={themeColor.text} style={{ transform: [{ scaleX: -1 }] }} />
                    </View>
                </Animated.View>

                <Animated.View style={[styles.container, animatedBubbleStyle]}>
                    <Pressable onLongPress={onLongPress}>
                        <View style={styles.bubble}>
                            {replyTo && !isDeleted && (
                                <View style={styles.replyBubblePreview}>
                                    <Text style={styles.replyUserName} numberOfLines={1}>
                                        {replyTo.sender?.username || replyTo.sender?.name || 'User'}
                                    </Text>
                                    <Text style={[styles.replyContentText, replyTo.isDeleted && styles.deletedText]} numberOfLines={1}>
                                        {replyTo.isDeleted ? 'This message was deleted' : replyTo.content}
                                    </Text>
                                </View>
                            )}
                            <Text style={[styles.messageText, isDeleted && styles.deletedText]}>
                                {isDeleted ? 'This message was deleted' : message}
                            </Text>
                        </View>
                    </Pressable>

                    {!isDeleted && reactions && reactions.length > 0 && (
                        <View style={styles.reactionContainer}>
                            {reactions.map((r, index) => (
                                <Pressable key={index} onPress={() => onReactionPress?.(r)}>
                                    <Text style={styles.reactionEmoji}>
                                        {EMOJI_MAP[r.emoji] || r.emoji}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    )}

                    <View style={styles.footer}>
                        <Text style={styles.time}>{time}</Text>
                        {isMyMessage && (
                            (isRead ? <SeenIcon /> : <UnSeenIcon />)
                        )}
                    </View>
                </Animated.View>
            </View>
        </GestureDetector>
    )
}

export default ChatBubble

const createStyle = (themeColor: themeType, isMyMessage: boolean) =>
    StyleSheet.create({
        mainWrapper: {
            width: '100%',
            position: 'relative',
        },
        container: {
            alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
            maxWidth: '80%',
            marginBottom: 15,
            marginHorizontal: 15,
        },
        swipeReplyIconContainer: {
            position: 'absolute',
            left: 10,
            top: 0,
            bottom: 0,
            justifyContent: 'center',
            alignItems: 'center',
            width: 40,
        },
        swipeReplyIconCircle: {
            backgroundColor: 'rgba(0,0,0,0.1)',
            width: 30,
            height: 30,
            borderRadius: 15,
            justifyContent: 'center',
            alignItems: 'center',
        },
        bubble: {
            backgroundColor: isMyMessage
                ? themeColor.chatBubble
                : themeColor.chatBubble + '8F',
            paddingHorizontal: 15,
            paddingVertical: 12,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            borderBottomRightRadius: isMyMessage ? 4 : 16,
            borderBottomLeftRadius: isMyMessage ? 16 : 4,
        },
        replyBubblePreview: {
            backgroundColor: 'rgba(0,0,0,0.1)',
            padding: 8,
            borderRadius: 8,
            borderLeftWidth: 3,
            borderLeftColor: '#FFFFFF',
            marginBottom: 8,
        },
        replyUserName: {
            color: '#FFFFFF',
            fontSize: 12,
            fontWeight: 'bold',
        },
        replyContentText: {
            color: 'rgba(255,255,255,0.7)',
            fontSize: 12,
        },
        messageText: {
            color: themeColor.white,
            fontSize: 14,
            lineHeight: 20,
        },
        deletedText: {
            fontStyle: 'italic',
            opacity: 0.7,
        },
        footer: {
            flexDirection: 'row',
            justifyContent: isMyMessage ? 'flex-end' : 'flex-start',
            alignItems: 'center',
            marginTop: 4,
            columnGap: 5
        },
        time: {
            fontSize: 10,
            color: themeColor.text,
        },
        ticks: {
            fontSize: 10,
            color: themeColor.secondery,
            marginLeft: 4,
        },
        reactionContainer: {
            flexDirection: 'row',
            backgroundColor: '#333',
            borderRadius: 12,
            paddingHorizontal: 6,
            paddingVertical: 2,
            alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
            marginTop: -8,
            marginBottom: 2,
            borderWidth: 1,
            borderColor: '#555',
            zIndex: 1,
        },
        reactionEmoji: {
            fontSize: 12,
        },
    })


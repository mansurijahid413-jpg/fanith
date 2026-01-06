import { StyleSheet, Text, View, Pressable } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'

type ChatBubbleProps = {
    message: string
    time: string
    isMyMessage: boolean
    isRead?: boolean
    onLongPress?: () => void
    reactions?: any[]
    onReactionPress?: (reaction: any) => void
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
}: ChatBubbleProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager)
    const styles = useMemo(
        () => createStyle(themeColor, isMyMessage),
        [themeColor, isMyMessage]
    )

    return (
        <View style={styles.container}>
            <Pressable onLongPress={onLongPress}>
                <View style={styles.bubble}>
                    <Text style={styles.messageText}>{message}</Text>
                </View>
            </Pressable>

            {reactions && reactions.length > 0 && (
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
                    <Text style={styles.ticks}>{isRead ? '✓✓' : '✓'}</Text>
                )}
            </View>
        </View>
    )
}

export default ChatBubble

const createStyle = (themeColor: themeType, isMyMessage: boolean) =>
    StyleSheet.create({
        container: {
            alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
            maxWidth: '80%',
            marginBottom: 15,
            marginHorizontal: 15,
        },
        bubble: {
            backgroundColor: isMyMessage
                ? themeColor.secondery
                : themeColor.chatBubble,
            paddingHorizontal: 15,
            paddingVertical: 12,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            borderBottomRightRadius: isMyMessage ? 4 : 16,
            borderBottomLeftRadius: isMyMessage ? 16 : 4,
        },
        messageText: {
            color: themeColor.white,
            fontSize: 14,
            lineHeight: 20,
        },
        footer: {
            flexDirection: 'row',
            justifyContent: isMyMessage ? 'flex-end' : 'flex-start',
            alignItems: 'center',
            marginTop: 4,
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

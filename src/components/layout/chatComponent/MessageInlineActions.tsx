import React, { useEffect } from 'react'
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native'
import { themeType } from '@/interface/theme.type'
import Animated, { FadeInUp, FadeOutDown, Layout } from 'react-native-reanimated'

type Props = {
    isMyMessage: boolean
    themeColor: themeType
    onReact: (emoji: string) => void
    onReply: () => void
    onDelete: () => void
    isDeleting?: boolean
}

const reactionList = [
    { name: 'like', emoji: '👍' },
    { name: 'love', emoji: '❤️' },
    { name: 'laugh', emoji: '😂' },
    { name: 'wow', emoji: '😮' },
    { name: 'sad', emoji: '😢' },
]

const MessageInlineActions = ({
    isMyMessage,
    themeColor,
    onReact,
    onReply,
    onDelete,
    isDeleting = false,
}: Props) => {
    return (
        <Animated.View
            entering={FadeInUp.duration(200)}
            exiting={FadeOutDown.duration(200)}
            layout={Layout.springify()}
            style={[
                styles.container,
                { alignSelf: isMyMessage ? 'flex-end' : 'flex-start' },
            ]}
        >
            {/* Reactions */}
            <View style={styles.reactionRow}>
                {reactionList.map((item) => (
                    <Pressable
                        key={item.name}
                        onPress={() => !isDeleting && onReact(item.name)}
                        style={styles.reaction}
                        disabled={isDeleting}
                    >
                        <Text style={styles.reactionText}>{item.emoji}</Text>
                    </Pressable>
                ))}
            </View>

            {/* Actions */}
            <View style={styles.actionRow}>
                <Pressable onPress={onReply} style={styles.actionBtn} disabled={isDeleting}>
                    <Text style={[styles.actionText, { opacity: isDeleting ? 0.5 : 1 }]}>Reply</Text>
                </Pressable>
                {isMyMessage && (
                    <Pressable onPress={onDelete} style={styles.actionBtn} disabled={isDeleting}>
                        {isDeleting ? (
                            <ActivityIndicator size="small" color="#FF4B4B" />
                        ) : (
                            <Text style={[styles.actionText, { color: '#FF4B4B' }]}>Delete</Text>
                        )}
                    </Pressable>
                )}
            </View>
        </Animated.View>
    )
}

export default MessageInlineActions

const styles = StyleSheet.create({
    container: {
        marginBottom: 8,
        backgroundColor: '#1E1E1E',
        borderRadius: 15,
        padding: 10,
        maxWidth: '100%',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    reactionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    reaction: {
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    reactionText: {
        fontSize: 24,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        borderTopWidth: 1,
        borderTopColor: '#333',
        paddingTop: 8,
    },
    actionBtn: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        minWidth: 70,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionText: {
        fontSize: 15,
        color: '#FFF',
        fontWeight: '600',
    },
})

import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { themeType } from '@/interface/theme.type'

type Props = {
    isMyMessage: boolean
    themeColor: themeType
    onReact: (emoji: string) => void
    onReply: () => void
    onDelete: () => void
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
}: Props) => {
    return (
        <View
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
                        onPress={() => onReact(item.name)}
                        style={styles.reaction}
                    >
                        <Text style={styles.reactionText}>{item.emoji}</Text>
                    </Pressable>
                ))}
            </View>

            {/* Actions */}
            <View style={styles.actionRow}>
                <Pressable onPress={onReply} style={styles.actionBtn}>
                    <Text style={styles.actionText}>Reply</Text>
                </Pressable>

                <Pressable onPress={onDelete} style={styles.actionBtn}>
                    <Text style={[styles.actionText, { color: 'red' }]}>
                        Delete
                    </Text>
                </Pressable>
            </View>
        </View>
    )
}

export default MessageInlineActions

const styles = StyleSheet.create({
    container: {
        marginTop: 6,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 8,
        maxWidth: '85%',
    },
    reactionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    reaction: {
        paddingHorizontal: 6,
        paddingVertical: 4,
    },
    reactionText: {
        fontSize: 22,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        borderTopWidth: 1,
        borderTopColor: '#333',
        paddingTop: 6,
    },
    actionBtn: {
        paddingVertical: 6,
        paddingHorizontal: 12,
    },
    actionText: {
        fontSize: 14,
        color: '#FFF',
    },
})

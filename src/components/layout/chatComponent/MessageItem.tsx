import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

type MessageItemProps = {
    item: {
        id: string;
        name: string;
        message: string;
        time: string;
        avatar: any; // Using any for local require or check uri
        unreadCount?: number;
        badgeUrl?: string; // NEW
        isRead?: boolean;
        isDelivered?: boolean;
    },
    onPress: () => void;
}

const MessageItem = ({ item, onPress }: MessageItemProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
            <View style={styles.avatarWrapper}>
                {item.badgeUrl ? (
                    <>
                        {/* Badge background */}
                        <Image
                            source={{ uri: item.badgeUrl }}
                            style={styles.badgeImage}
                        />

                        {/* Profile on top */}
                        <Image
                            source={{ uri: item.avatar?.uri }}
                            style={styles.avatarInsideBadge}
                        />
                    </>
                ) : (
                    <Image source={{ uri: item.avatar?.uri }} style={styles.avatar} />
                )}
            </View>

            <View style={styles.contentContainer}>
                <View style={styles.topRow}>
                    <Text style={styles.name}>{item.name}</Text>

                    <View style={styles.timeContainer}>
                        {/* {item.isRead && <Text style={styles.ticks}>✓✓</Text>} */}
                        {/* TODO: detailed Logic for ticks if needed later */}
                        <Text style={[styles.time, item.unreadCount ? styles.activeTime : null]}>{item.time}</Text>
                    </View>
                </View>
                <View style={styles.bottomRow}>
                    <Text style={styles.message} numberOfLines={1}>{item.message}</Text>
                    {item.unreadCount ? (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{item.unreadCount}</Text>
                        </View>
                    ) : null}
                </View>
            </View>
        </TouchableOpacity>
    )
}

export default MessageItem

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            paddingHorizontal: 20,
            paddingVertical: 12,
            alignItems: 'center',
            backgroundColor: themeColor.primary,
        },

        contentContainer: {
            flex: 1,
            justifyContent: 'center',
        },
        topRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 4,
        },
        name: {
            fontSize: 16,
            color: themeColor.text,
            fontWeight: 'bold',
        },
        timeContainer: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        time: {
            fontSize: 12,
            color: '#888',
            marginLeft: 5,
        },
        activeTime: {
            // color: themeColor.secondary ?? '#D32F2F', // Assuming a secondary red-ish color or similar
            color: '#D32F2F',
        },
        bottomRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        message: {
            fontSize: 14,
            color: '#888', // Grayish for message preview
            flex: 1,
            marginRight: 10,
        },
        badge: {
            backgroundColor: '#D32F2F', // Red badge
            borderRadius: 10,
            width: 20,
            height: 20,
            justifyContent: 'center',
            alignItems: 'center',
        },
        badgeText: {
            color: '#FFF',
            fontSize: 10,
            fontWeight: 'bold',
        },
        ticks: {
            color: '#D32F2F',
            fontSize: 12,
        },
        avatarWrapper: {
            width: 60,
            height: 60,
            marginRight: 15,
            justifyContent: 'center',
            alignItems: 'center',
        },

        badgeImage: {
            width: 60,
            height: 60,
            position: 'absolute',
        },

        avatarInsideBadge: {
            width: 42,
            height: 42,
            borderRadius: 21,
        },

        // keep your old avatar for fallback
        avatar: {
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: '#ccc',
        },

    })

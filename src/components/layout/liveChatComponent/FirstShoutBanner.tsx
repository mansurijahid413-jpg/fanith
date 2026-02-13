import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    SlideInRight,
    SlideOutLeft,
} from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';

import { fontSizes, width } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { IMAGES } from '@/assets';

export interface FirstShoutUser {
    id: string;
    username: string;
    profilePhoto: string;
    fullName: string;
}

export interface FirstShoutData {
    type: string;
    user: FirstShoutUser;
    position: number;
    pointsAwarded: number;
    timestamp: string;
}

interface FirstShoutBannerProps {
    data: FirstShoutData;
    onRemove: () => void;
}

const FirstShoutBanner = ({ data, onRemove }: FirstShoutBannerProps) => {
    /* ---------------- Auto remove after 5s ---------------- */

    useEffect(() => {
        const timer = setTimeout(() => {
            onRemove();
        }, 10000);
        return () => clearTimeout(timer);
    }, [data, onRemove]);

    /* ---------------- Glow animation ---------------- */
    const glowStyle = useAnimatedStyle(() => {
        return {
            shadowOpacity: withRepeat(
                withSequence(
                    withTiming(0.9, { duration: 900 }),
                    withTiming(0.4, { duration: 900 })
                ),
                -1,
                true
            ),
        };
    });

    return (
        <Animated.View
            entering={SlideInRight.duration(500)}
            exiting={SlideOutLeft.duration(500)}
            style={[styles.container, glowStyle]}
        >
            <View style={styles.content}>
                {/* Megaphone Icon */}
                <FastImage
                    source={IMAGES.ShoutOut}
                    style={styles.megaphone}
                    resizeMode={FastImage.resizeMode.contain}
                />

                {/* User Avatar */}
                <View style={styles.avatarContainer}>
                    <FastImage
                        source={
                            data.user.profilePhoto
                                ? {
                                    uri: data.user.profilePhoto,
                                }
                                : IMAGES.normalUser
                        }
                        style={styles.userAvatar}
                    />
                </View>

                {/* Text */}
                <View style={styles.textContainer}>
                    <Text style={styles.shoutText}>
                        <Text style={styles.username}>@{data.user.username}</Text>
                        {' just won '}
                        <Text style={styles.highlight}>'First Shout'</Text>
                        {' points!'}
                    </Text>
                </View>
            </View>
        </Animated.View>
    );
};

export default FirstShoutBanner;

/* ===================================================== */
/* ====================== STYLES ======================== */
/* ===================================================== */

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        alignSelf: 'center',
        width: width * 0.85,

        backgroundColor: '#111',
        borderRadius: 60,
        borderWidth: 2,
        borderColor: '#FF3B30',

        paddingVertical: 12,
        paddingHorizontal: 16,

        shadowColor: '#FF3B30',
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 12,
        elevation: 12,

        zIndex: 9999,
    },

    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    /* Megaphone */
    megaphone: {
        width: 50,
        height: 50,
        marginRight: 10,
        position: 'absolute',
        bottom: -10,
        left: -40,
    },

    /* Avatar */
    avatarContainer: {
        borderWidth: 2,
        borderColor: '#FFF',
        borderRadius: 25,
        overflow: 'hidden',
        marginRight: 10,
    },

    userAvatar: {
        width: 45,
        height: 45,
    },

    /* Text */
    textContainer: {
        flex: 1,
    },

    shoutText: {
        color: '#FFF',
        fontSize: fontSizes.FONT16,
        fontFamily: fontFamily.mediumfont,
    },

    username: {
        fontFamily: fontFamily.boldfont,
        fontSize: fontSizes.FONT18,
    },

    highlight: {
        fontFamily: fontFamily.boldfont,
        color: '#FFF',
    },
});

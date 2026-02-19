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
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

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
    data?: FirstShoutData | any;
    onRemove?: () => void;
    // Bubble mode props
    isBubble?: boolean;
    username?: string;
    userAvatar?: string;
}

const FirstShoutBanner = ({ data, onRemove, isBubble = false, username, userAvatar }: FirstShoutBannerProps) => {
    /* ---------------- Auto remove after 5s ---------------- */

    console.log("data------->", data);


    useEffect(() => {
        if (isBubble || !onRemove) return;
        const timer = setTimeout(() => {
            onRemove();
        }, 10000);
        return () => clearTimeout(timer);
    }, [data, onRemove, isBubble]);

    /* ---------------- Glow animation ---------------- */
    const glowStyle = useAnimatedStyle(() => {
        if (isBubble) return {};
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

    const displayUsername = username || data?.user.username || 'User';
    const displayAvatar = userAvatar || data?.user.profilePhoto;
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);


    return (
        <Animated.View
            entering={isBubble ? SlideInRight.duration(500) : undefined}
            exiting={isBubble ? SlideOutLeft.duration(500) : undefined}
            style={[
                styles.container,
                isBubble && styles.bubbleContainer,
                glowStyle,
                {
                    backgroundColor: themeColor.primary,
                }
            ]}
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
                            displayAvatar
                                ? {
                                    uri: displayAvatar,
                                }
                                : IMAGES.normalUser
                        }
                        style={styles.userAvatar}
                    />
                </View>

                {/* Text */}
                <View style={styles.textContainer}>
                    <Text style={[styles.shoutText, { color: themeColor.text }]}>
                        <Text style={[styles.username, { color: themeColor.text }]}>@{displayUsername} </Text>
                        {/* {' just won '} */}
                        <Text style={[styles.highlight, { color: themeColor.text }]}>{data?.content}</Text>
                        {/* {' points!'} */}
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
        width: width * 0.80,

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

    bubbleContainer: {
        position: 'relative',
        top: 'auto',
        alignSelf: 'center',
        width: '96%',
        zIndex: 1,
        marginBottom: 10,
        marginTop: 5,
        borderRadius: 60, // Match original radius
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
        fontFamily: fontFamily.mediumfont,
        color: '#FFF',
    },
});

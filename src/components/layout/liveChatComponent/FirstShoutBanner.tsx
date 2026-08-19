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
import SponsorBanner from '../SponsorBanner';
import { s, vs } from '@/utils/responsive.utils';
import LinearGradient from 'react-native-linear-gradient';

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
    activeSponsor?: any;
}

const FirstShoutBanner = ({ data, onRemove, isBubble = false, username, userAvatar, activeSponsor }: FirstShoutBannerProps) => {
    /* ---------------- Auto remove after 5s ---------------- */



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

    const renderContent = () => (
        <View style={styles.content}>
            {/* Megaphone Icon */}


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
    );

    return (
        <Animated.View
            entering={isBubble ? SlideInRight.duration(500) : undefined}
            exiting={isBubble ? SlideOutLeft.duration(500) : undefined}
            style={[
                styles.container,
                isBubble && styles.bubbleContainer,
                glowStyle,
                { borderColor: themeColor.text }
            ]}
        >
            <FastImage
                source={IMAGES.ShoutOut}
                style={styles.megaphone}
                resizeMode={FastImage.resizeMode.contain}
            />
            <LinearGradient
                colors={isDarkTheme ? ['#121212', '#000000ff'] : ['#ffffff', '#ffffff']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
            >
                {renderContent()}
            </LinearGradient>
            {activeSponsor && (
                <View style={styles.sponsorOverlay}>
                    <SponsorBanner sponsor={activeSponsor} containerStyle={styles.sponsorBanner} />
                </View>
            )}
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
        top: 60,
        left: 16,
        right: 16,
        zIndex: 1000,
        borderWidth: 1.2,
        borderRadius: 100,
        // borderRadius: 100,
        // shadowColor: '#ff3b3b',
        // shadowOpacity: 0.6,
        // marginVertical: 12,
        // marginHorizontal: 16,
        // shadowRadius: 10,
        // shadowOffset: { width: 0, height: 0 },
        // elevation: 8,

    },

    gradient: {
        borderRadius: 100,
        // shadowColor: '#000000ff',
        // shadowOpacity: 0.6,
        // shadowRadius: 10,
        // shadowOffset: { width: 0, height: 0 },
        // elevation: 8,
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
        padding: 10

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
        bottom: -5,
        left: -20,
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
    sponsorOverlay: {
        position: 'absolute',
        bottom: -15, // Partially overlap the bottom
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 1001,
    },
    sponsorBanner: {
        position: 'relative',
        top: 0,
        paddingVertical: vs(0),
        paddingHorizontal: s(10),
        borderRadius: s(10),
        borderWidth: 2,
        backgroundColor: '#FFFFFF',
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    }
});

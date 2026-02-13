import React, { useEffect } from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import Animated, {
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    SlideInRight,
    SlideOutLeft,
} from 'react-native-reanimated';
import { fontSizes, width } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import FastImage from '@d11/react-native-fast-image';
import Svg, { Path, G, Circle } from 'react-native-svg';

export interface FirstShoutUser {
    id: string;
    username: string;
    profilePhoto: string;
    fullName: string;
    isVerifiedPlayer?: boolean;
    role?: string;
    teamName?: string;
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

const MegaphoneSVG = () => (
    <Svg width="60" height="60" viewBox="0 0 24 24" fill="none">
        {/* Sparks/Lightning like in the image */}
        <Path d="M4 6L6 4" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
        <Path d="M3 10L1 9" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
        <Path d="M5 14L3 16" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />

        {/* Megaphone Body */}
        <G transform="rotate(-15 12 12)">
            <Path d="M7 11L15 6V18L7 13H5C4.44772 13 4 12.5523 4 12V12C4 11.4477 4.44772 11 5 11H7Z" fill="white" stroke="#333" strokeWidth="0.5" />
            <Path d="M15 6L18 5C19.1046 5 20 5.89543 20 7V17C20 18.1046 19.1046 19 18 19L15 18V6Z" fill="#F8F8F8" stroke="#333" strokeWidth="0.5" />
            {/* Yellow/Gold nozzle */}
            <Circle cx="20" cy="12" r="2.5" fill="#FFD700" />
            {/* Handle */}
            <Path d="M9 13V16C9 16.5523 8.55228 17 8 17H7.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </G>
    </Svg>
);

const FirstShoutBanner = ({ data, onRemove }: FirstShoutBannerProps) => {

    useEffect(() => {
        const timer = setTimeout(() => {
            onRemove();
        }, 10000);
        return () => clearTimeout(timer);
    }, [data, onRemove]);

    const glowStyle = useAnimatedStyle(() => {
        return {
            shadowOpacity: withRepeat(
                withSequence(
                    withTiming(0.8, { duration: 1000 }),
                    withTiming(0.4, { duration: 1000 })
                ),
                -1,
                true
            ),
        };
    });

    return (
        <Animated.View
            entering={SlideInRight.duration(600)}
            exiting={SlideOutLeft.duration(600)}
            style={[styles.container, glowStyle]}
        >
            <View style={styles.content}>
                <View style={styles.megaphoneContainer}>
                    <MegaphoneSVG />
                </View>

                <View style={styles.avatarContainer}>
                    <FastImage
                        source={{ uri: data.user.profilePhoto || 'https://via.placeholder.com/150' }}
                        style={styles.avatar}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.shoutText}>
                        <Text style={styles.username}>@{data.user.username}</Text>
                        {' just won\n'}
                        <Text style={styles.highlight}>'First Shout'</Text>
                        {' points!'}
                    </Text>
                </View>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 100,
        alignSelf: 'center',
        width: width * 0.9,
        backgroundColor: '#000',
        borderRadius: 100,
        borderWidth: 2,
        borderColor: '#FF3B30',
        zIndex: 2000,
        shadowColor: '#FF3B30',
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 10,
        elevation: 10,
        paddingVertical: 5,
        paddingHorizontal: 15,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    megaphoneContainer: {
        marginRight: -10,
        zIndex: 2,
    },
    avatarContainer: {
        borderWidth: 2,
        borderColor: '#FFF',
        borderRadius: 30,
        overflow: 'hidden',
        marginRight: 10,
    },
    avatar: {
        width: 50,
        height: 50,
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    shoutText: {
        color: '#FFF',
        fontSize: fontSizes.FONT16,
        fontFamily: fontFamily.mediumfont,
        lineHeight: 22,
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

export default FirstShoutBanner;

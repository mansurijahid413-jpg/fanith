import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Pressable } from 'react-native';
import Animated, {
    SlideInRight,
    SlideOutLeft,
} from 'react-native-reanimated';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { CloseIcon } from '@/assets/svg/UploadSvg';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { LightningIcon } from '@/assets/svg/GameRoomComponentSvg';
import SponsorBanner from '../SponsorBanner';
import { s, vs } from '@/utils/responsive.utils';

export interface DoublePointsHourData {
    id: string;
    startTime: string | Date;
    endTime: string | Date;
    remainingMinutes: number;
    multiplier: number;
    doublePointsHour?: any;
}

interface DoublePointsBannerProps {
    data: DoublePointsHourData;
    onRemove: () => void;
    activeSponsor?: any;
}


const DoublePointsBanner = ({ data, onRemove, activeSponsor }: DoublePointsBannerProps) => {
    const [timeLeft, setTimeLeft] = useState('');

    const calculateTimeLeft = useCallback(() => {
        const end = new Date(data.endTime).getTime();
        const now = new Date().getTime();
        const diff = end - now;

        if (diff <= 0) {
            onRemove();
            return '00:00';
        }

        const minutes = Math.floor(diff / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, [data.endTime, onRemove]);

    useEffect(() => {
        setTimeLeft(calculateTimeLeft());
        const interval = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);
        return () => clearInterval(interval);
    }, [calculateTimeLeft]);

    return (
        <Animated.View
            entering={SlideInRight.duration(600)}
            exiting={SlideOutLeft.duration(600)}
            style={styles.container}
        >
            <LinearGradient
                colors={['#121212', '#2a0d0d']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
            >
                {/* Left content */}
                <View style={styles.leftSection}>
                    <View style={{ marginLeft: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'center', paddingBottom: 5 }}>
                            <LightningIcon />
                            <Text style={styles.title}>
                                {data.multiplier}X POINTS HOUR!!
                            </Text>
                        </View>

                        <View style={styles.timerRow}>
                            <Text style={styles.timer}>{timeLeft}</Text>
                            <Text style={styles.minutes}> Minutes Left</Text>
                        </View>

                        <Text style={styles.description}>
                            Earn {data.multiplier}x points for all your actions for the next hour.
                        </Text>
                    </View>
                </View>

                {/* Close */}
                <TouchableOpacity onPress={onRemove} style={styles.closeButton}>
                    <CloseIcon color="#fff" />
                </TouchableOpacity>
            </LinearGradient>
            {activeSponsor && (
                <View style={styles.sponsorOverlay}>
                    <SponsorBanner sponsor={activeSponsor} containerStyle={styles.sponsorBanner} />
                </View>
            )}
        </Animated.View>
    );

};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 60,
        left: 16,
        right: 16,
        zIndex: 1000,
        borderWidth: 1.2,
        borderRadius: 100,
        borderColor: '#ffffff',
    },

    gradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 100,
        shadowColor: '#ff3b3b',
        shadowOpacity: 0.6,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 0 },
        elevation: 8,
    },

    leftSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: 15,
        width: '100%'
    },

    title: {
        color: '#fff',
        fontFamily: fontFamily.boldfont,
        fontSize: 16,
        fontStyle: 'italic',
        letterSpacing: 1,
        textAlign: 'center',
    },

    timerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
        justifyContent: 'center',
    },

    timer: {
        color: '#fff',
        fontFamily: fontFamily.boldfont,
        fontSize: 18,
    },

    minutes: {
        color: '#fff',
        opacity: 0.8,
        fontSize: 13,
    },

    description: {
        color: '#fff',
        opacity: 0.7,
        fontSize: 12,
        marginTop: 2,
    },

    closeButton: {
        position: 'absolute',
        top: 25,
        right: 25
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


export default DoublePointsBanner;

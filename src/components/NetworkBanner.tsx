import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import React, { useEffect, useRef, memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    useSharedValue,
    withTiming,
    useAnimatedStyle,
    Easing,
} from 'react-native-reanimated';

/**
 * NetworkBanner
 *
 * A production-ready, animated banner that:
 * - Slides in from the top when the device goes OFFLINE (red banner)
 * - Shows a brief "Back online" confirmation (green) then slides away
 * - Zero renders when online and the initial check is done
 *
 * Place this component at the top of your screen/layout hierarchy
 * (e.g. inside TabStack, above the tab navigator).
 */
const BANNER_HEIGHT = 36;
const ANIM_DURATION = 300;

const NetworkBanner = memo(() => {
    const { isOnline, isChecking } = useNetworkStatus();

    // Track previous online state to detect reconnection
    const prevOnlineRef = useRef<boolean | null>(null);
    // Controls whether to show the "Back online" state
    const justReconnectedRef = useRef(false);
    const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const translateY = useSharedValue(-BANNER_HEIGHT);
    const bgColor = useSharedValue(0); // 0 = offline (red), 1 = online (green)

    const show = () => {
        translateY.value = withTiming(0, {
            duration: ANIM_DURATION,
            easing: Easing.out(Easing.ease),
        });
    };

    const hide = () => {
        translateY.value = withTiming(-BANNER_HEIGHT, {
            duration: ANIM_DURATION,
            easing: Easing.in(Easing.ease),
        });
    };

    useEffect(() => {
        if (isChecking) return;

        const prev = prevOnlineRef.current;

        if (!isOnline) {
            // Went offline — show red banner
            justReconnectedRef.current = false;
            bgColor.value = withTiming(0, { duration: 200 });
            show();
        } else if (prev === false && isOnline) {
            // Just reconnected — flash green then hide
            justReconnectedRef.current = true;
            bgColor.value = withTiming(1, { duration: 200 });
            show();

            // Clear any previous timer
            if (reconnectTimerRef.current) {
                clearTimeout(reconnectTimerRef.current);
            }
            reconnectTimerRef.current = setTimeout(() => {
                hide();
                justReconnectedRef.current = false;
            }, 2500);
        } else if (prev === null && isOnline) {
            // Initial load — already online, no banner needed
            translateY.value = -BANNER_HEIGHT;
        }

        prevOnlineRef.current = isOnline;
    }, [isOnline, isChecking]);

    useEffect(() => {
        return () => {
            if (reconnectTimerRef.current) {
                clearTimeout(reconnectTimerRef.current);
            }
        };
    }, []);

    const animatedBannerStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    const animatedBgStyle = useAnimatedStyle(() => ({
        backgroundColor: bgColor.value === 0 ? '#c0392b' : '#27ae60',
    }));

    const label = !isOnline
        ? '⚡ No internet connection — showing cached data'
        : '✓ Back online';

    return (
        <Animated.View
            style={[styles.banner, animatedBannerStyle, animatedBgStyle]}
            pointerEvents="none"
        >
            <Text style={styles.bannerText} numberOfLines={1}>
                {label}
            </Text>
        </Animated.View>
    );
});

NetworkBanner.displayName = 'NetworkBanner';
export default NetworkBanner;

const styles = StyleSheet.create({
    banner: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: BANNER_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        elevation: 9999,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    bannerText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
});

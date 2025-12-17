import { RopeSvg } from '@/assets/svg/LiveChatSVg';
import React, { memo, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, LayoutChangeEvent } from 'react-native';
import Animated, {
    useAnimatedStyle,
    withTiming,
    interpolate,
} from 'react-native-reanimated';

export type TeamStats = {
    id: string;
    name: string;
    color: string;
    totalSupporters: number;
    activeSupporters: number;
};

interface TugOfWarProps {
    leftTeam: TeamStats;
    rightTeam: TeamStats;
    height?: number;
    ropeRadius?: number;
    animationDuration?: number;
}

const TugOfWarChatSpeed = memo(({
    leftTeam,
    rightTeam,
    height = 14,
    ropeRadius = 0,
    animationDuration = 400,
}: TugOfWarProps) => {
    const [containerWidth, setContainerWidth] = useState(0);
    const [showLeftBubble, setShowLeftBubble] = useState(false);
    const [showRightBubble, setShowRightBubble] = useState(false);

    const totalActive = leftTeam.activeSupporters + rightTeam.activeSupporters || 1;

    const leftRatio = useMemo(
        () => leftTeam.activeSupporters / totalActive,
        [leftTeam.activeSupporters, totalActive]
    );

    const rightRatio = 1 - leftRatio;

    const onLayout = (e: LayoutChangeEvent) => {
        setContainerWidth(e.nativeEvent.layout.width);
    };

    const leftStyle = useAnimatedStyle(() => {
        return {
            width: withTiming(containerWidth * leftRatio, {
                duration: animationDuration,
            }),
        };
    }, [containerWidth, leftRatio]);

    const rightStyle = useAnimatedStyle(() => {
        return {
            width: withTiming(containerWidth * rightRatio, {
                duration: animationDuration,
            }),
        };
    }, [containerWidth, rightRatio]);

    return (
        <View style={styles.wrapper}>
            {/* LEFT INFO BUBBLE */}
            {showLeftBubble && (
                <View style={[styles.bubble, { left: 0 }]}>
                    <Text style={styles.bubbleTitle}>{leftTeam.name}</Text>
                    <Text style={styles.bubbleText}>Total: {leftTeam.totalSupporters}</Text>
                    <Text style={styles.bubbleText}>Active: {leftTeam.activeSupporters}</Text>
                </View>
            )}

            {/* RIGHT INFO BUBBLE */}
            {showRightBubble && (
                <View style={[styles.bubble, { right: 0 }]}>
                    <Text style={styles.bubbleTitle}>{rightTeam.name}</Text>
                    <Text style={styles.bubbleText}>Total: {rightTeam.totalSupporters}</Text>
                    <Text style={styles.bubbleText}>Active: {rightTeam.activeSupporters}</Text>
                </View>
            )}

            {/* ROPE */}
            <View style={[StyleSheet.absoluteFill, { zIndex: 1, alignItems: 'center' }]}>
                <RopeSvg leftTeamColor={leftTeam.color} rightTeamColor={rightTeam.color} />
            </View>
            <View style={styles.ropeContainer} onLayout={onLayout}>
                <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={() => {
                        setShowLeftBubble(v => !v);
                        setShowRightBubble(v => !v);
                    }}
                />


                <Animated.View
                    style={[
                        styles.ropeSegment,
                        {
                            backgroundColor: leftTeam.color,
                            borderTopLeftRadius: ropeRadius,
                            borderBottomLeftRadius: ropeRadius,
                        },
                        leftStyle,
                    ]}
                />

                <Animated.View
                    style={[
                        styles.ropeSegment,
                        {
                            backgroundColor: rightTeam.color,
                            borderTopRightRadius: ropeRadius,
                            borderBottomRightRadius: ropeRadius,
                        },
                        rightStyle,
                    ]}
                />
            </View>
        </View>
    );
});

export default TugOfWarChatSpeed;

const styles = StyleSheet.create({
    wrapper: {
        paddingVertical: 10,
        width: '100%',
    },
    ropeContainer: {
        width: '90%',
        height: 20,
        flexDirection: 'row',
        overflow: 'hidden',
        alignItems: 'center',
        alignSelf: 'center',
    },
    ropeSegment: {
        height: '100%',
    },
    bubble: {
        position: 'absolute',
        top: -60,
        backgroundColor: '#0F172A',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
        zIndex: 10,
        minWidth: 140,
    },
    bubbleTitle: {
        fontWeight: '600',
        fontSize: 14,
        color: '#FFF',
        marginBottom: 2,
    },
    bubbleText: {
        fontSize: 12,
        color: '#CBD5E1',
    },
});

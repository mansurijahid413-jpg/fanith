import React, { useCallback, useEffect, useState } from 'react';
import {
    ScrollView,
    StyleProp,
    StyleSheet,
    TextStyle,
    View,
    ViewStyle,
} from 'react-native';
import Animated, {
    useAnimatedStyle,
    useFrameCallback,
    useSharedValue,
} from 'react-native-reanimated';


export interface MarqueeTextProps {
    text: string;
    speed?: number;
    gap?: number;
    containerStyle?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
    paused?: boolean;
}

const MarqueeText: React.FC<MarqueeTextProps> = ({
    text,
    speed = 40,
    gap = 60,
    containerStyle,
    textStyle,
    paused = false,
}) => {
    const [containerWidth, setContainerWidth] = useState(0);
    const [contentWidth, setContentWidth] = useState(0);

    const shouldScroll = containerWidth > 0 && contentWidth > containerWidth;
    const tileWidth = contentWidth > 0 ? contentWidth + gap : 0;

    const offset = useSharedValue(0);
    const svShouldScroll = useSharedValue(false);
    const svTileWidth = useSharedValue(0);
    const svSpeed = useSharedValue(speed);
    const svPaused = useSharedValue(paused);

    useEffect(() => {
        svShouldScroll.value = shouldScroll;
        svTileWidth.value = tileWidth;
        if (!shouldScroll) {
            offset.value = 0;
        }
    }, [shouldScroll, tileWidth]);

    useEffect(() => {
        svSpeed.value = speed;
    }, [speed]);

    useEffect(() => {
        svPaused.value = paused;
    }, [paused]);

    useFrameCallback((info) => {
        'worklet';
        if (svPaused.value || !svShouldScroll.value || svTileWidth.value <= 0) {
            return;
        }
        const elapsed = info.timeSincePreviousFrame ?? 16;
        offset.value -= (elapsed / 1000) * svSpeed.value;
        if (offset.value <= -svTileWidth.value) {
            offset.value += svTileWidth.value;
        }
    }, true);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: offset.value }],
    }));

    const onContainerLayout = useCallback((e: any) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0) setContainerWidth(w);
    }, []);

    const onContentLayout = useCallback((e: any) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0) setContentWidth(w);
    }, []);

    return (
        <View
            style={[styles.container, containerStyle]}
            onLayout={onContainerLayout}
        >
            <ScrollView
                horizontal
                scrollEnabled={false}
                pointerEvents="none"
                style={styles.measureScroll}
                contentContainerStyle={styles.measureContent}
            >
                <Animated.Text
                    numberOfLines={1}
                    style={[styles.text, textStyle]}
                    onLayout={onContentLayout}
                >
                    {text}
                </Animated.Text>
            </ScrollView>

            {shouldScroll ? (
                <Animated.View style={[styles.row, animatedStyle]}>
                    <Animated.Text numberOfLines={1} style={[styles.text, textStyle]}>
                        {text}
                    </Animated.Text>
                    <View style={{ width: gap }} />

                    <Animated.Text numberOfLines={1} style={[styles.text, textStyle]}>
                        {text}
                    </Animated.Text>
                </Animated.View>
            ) : (
                <Animated.Text numberOfLines={1} style={[styles.text, textStyle]}>
                    {text}
                </Animated.Text>
            )}
        </View>
    );
};

export default MarqueeText;

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        justifyContent: 'center',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    text: {
        flexShrink: 0,
    },
    measureScroll: {
        position: 'absolute',
        opacity: 0,
    },
    measureContent: {
        flexDirection: 'row',
    },
});

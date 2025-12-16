import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Easing,
    LayoutChangeEvent,
    TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';

interface LiveScoreTickerProps {
    scoreText: string;
    onPressGameRoom?: () => void;
}

const LiveScoreTicker: React.FC<LiveScoreTickerProps> = ({
    scoreText,
    onPressGameRoom,
}) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const [containerWidth, setContainerWidth] = useState(0);
    const [textWidth, setTextWidth] = useState(0);

    const { themeColor } = useSelector(
        (state: RootState) => state.ThemeManager
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    useEffect(() => {
        if (!containerWidth || !textWidth) return;

        translateX.setValue(containerWidth);

        const distance = containerWidth + textWidth;
        const duration = distance * 15; // speed control

        const animation = Animated.loop(
            Animated.timing(translateX, {
                toValue: -textWidth,
                duration,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        );

        animation.start();
        return () => animation.stop();
    }, [containerWidth, textWidth, scoreText]);

    return (
        <View style={styles.wrapper}>
            {/* LEFT ICON */}
            <View style={styles.leftIcon}>
                <FEEDICONS.LiveSCore width={24} height={24} />
            </View>

            {/* MARQUEE */}
            <View
                style={styles.marqueeContainer}
                onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
            >
                <Animated.View
                    style={[
                        styles.animatedRow,
                        { transform: [{ translateX }] },
                    ]}
                >
                    <Text numberOfLines={1} style={styles.scoreText}>{scoreText}</Text>
                </Animated.View>
            </View>

            {/* HIDDEN TEXT FOR WIDTH MEASUREMENT */}
            <Text
                style={styles.hiddenText}
                onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
            >
                {scoreText}
            </Text>

            {/* RIGHT BUTTON */}
            <TouchableOpacity
                activeOpacity={0.8}
                style={styles.gameRoomBtn}
                onPress={onPressGameRoom}
            >
                <Text style={styles.gameRoomText}>Game Room {'>>'}</Text>
            </TouchableOpacity>
        </View>
    );
};

export default LiveScoreTicker;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        wrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            borderRadius: 10,
            height: 52,
            paddingLeft: 14,
            overflow: 'hidden',
        },

        leftIcon: {
            marginRight: 6,
        },

        marqueeContainer: {
            flex: 1,
            overflow: 'hidden',
            justifyContent: 'center',
        },

        animatedRow: {
            flexDirection: 'row',
            alignItems: 'center',
            position: 'relative'
        },

        gameRoomBtn: {
            backgroundColor: themeColor.secondery,
            height: '100%',
            paddingHorizontal: 14,
            justifyContent: 'center',
            borderTopLeftRadius: 10,
            borderBottomLeftRadius: 10,
        },

        gameRoomText: {
            color: themeColor.white,
            fontSize: 15,
            fontWeight: '700',
        },
        scoreText: {
            color: themeColor.text,
            fontSize: 16,
            fontWeight: '600',
            paddingRight: 40,
            flexShrink: 0,
        },

        hiddenText: {
            position: 'absolute',
            opacity: 0,
            fontSize: 16,
            fontWeight: '600',
        },

    });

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
    TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';

interface LiveScoreTickerProps {
    scoreText: string;
    onPressGameRoom?: () => void;
    isLocked?: boolean;
}

const LiveScoreTicker: React.FC<LiveScoreTickerProps> = ({
    scoreText,
    onPressGameRoom,
    isLocked,
}) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const [textWidth, setTextWidth] = useState(0);

    console.log("scoreText---->", scoreText);


    const { themeColor } = useSelector(
        (state: RootState) => state.ThemeManager
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    useEffect(() => {
        if (!textWidth) return;

        translateX.setValue(0);

        const duration = textWidth * 20;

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
    }, [textWidth, scoreText]);

    return (
        <View style={styles.wrapper}>
            {/* LEFT ICON */}
            <View style={styles.leftIcon}>
                <FEEDICONS.LiveSCore width={24} height={24} />
            </View>

            {/* MARQUEE */}
            <View style={styles.marqueeContainer}>
                <Animated.View
                    style={[
                        styles.marqueeRow,
                        { transform: [{ translateX }] },
                    ]}
                >
                    {/* FIRST TEXT (measured) */}
                    <Text
                        numberOfLines={1}
                        style={styles.scoreText}
                        onLayout={(e) =>
                            !textWidth && setTextWidth(e.nativeEvent.layout.width)
                        }
                        ellipsizeMode='clip'
                    >
                        {scoreText}
                    </Text>

                    {/* SECOND TEXT (for seamless loop) */}
                    <Text numberOfLines={1} style={styles.scoreText}>
                        {scoreText}
                    </Text>
                </Animated.View>
            </View>

            {/* RIGHT BUTTON */}
            <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.gameRoomBtn, isLocked && styles.gameRoomBtnLocked]}
                onPress={onPressGameRoom}
                disabled={isLocked}
            >
                <Text style={styles.gameRoomText}>Fan Room {'>>'}</Text>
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
            overflow: 'hidden',
            marginHorizontal: 4,
        },

        leftIcon: {
            marginRight: 6,
        },

        marqueeContainer: {
            flex: 1,
            overflow: 'hidden',
            justifyContent: 'center',
        },

        marqueeRow: {
            flexDirection: 'row',
            alignItems: 'center',
        },

        scoreText: {
            color: themeColor.text,
            fontSize: 16,
            fontWeight: '600',
            paddingRight: 40, // gap between loops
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
        gameRoomBtnLocked: {
            backgroundColor: themeColor.gray,
            opacity: 0.7
        },
    });

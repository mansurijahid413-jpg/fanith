import React, { useEffect, useMemo, useRef } from 'react';
import {
    TouchableOpacity,
    Text,
    View,
    StyleSheet,
    Animated,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { RightAnsSvg, WrongAnsSvg } from '@/assets/svg/LiveChatSVg';

interface TriviaOptionProps {
    label: string;
    percent: number;
    votes: number;
    revealed: boolean;
    onPress: () => void;
    isCorrect: boolean;
    isUserAnswer: boolean;
}

const TriviaOption: React.FC<TriviaOptionProps> = ({
    label,
    percent,
    revealed,
    onPress,
    isCorrect,
    isUserAnswer,
}) => {
    const animWidth = useRef(new Animated.Value(0)).current;
    const animOpacity = useRef(new Animated.Value(0)).current;

    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    // Width interpolation for progress bar
    const widthAnimation = animWidth.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });

    useEffect(() => {
        if (revealed) {
            // Animate width
            Animated.spring(animWidth, {
                toValue: percent,
                useNativeDriver: false,
                friction: 8,
                tension: 40,
            }).start();

            // Animate opacity for icon
            Animated.timing(animOpacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }).start();
        } else {
            animWidth.setValue(0);
            animOpacity.setValue(0);
        }
    }, [revealed, percent]);

    // Determine background color based on answer state
    const getBackgroundColor = () => {
        if (!revealed) return themeColor.primaryLight;

        if (isCorrect) return '#4CAF50';

        if (isUserAnswer && !isCorrect) return themeColor.secondery;

        return themeColor.primaryLight;
    };

    const getIcon = () => {
        if (!revealed) return null;
        if (isCorrect) return <RightAnsSvg />;
        if (isUserAnswer && !isCorrect) return <WrongAnsSvg />;
        return null;
    };

    return (
        <TouchableOpacity
            style={[
                styles.container,
                { backgroundColor: getBackgroundColor() }
            ]}
            onPress={onPress}
            activeOpacity={0.8}
            disabled={revealed}
        >
            {/* Animated progress background overlay */}
            {/* {revealed && (
                <Animated.View
                    style={[
                        styles.progress,
                        {
                            width: widthAnimation,
                            backgroundColor: isCorrect
                                ? 'rgba(76, 175, 80, 0.3)'
                                : isUserAnswer
                                    ? 'rgba(244, 67, 54, 0.3)'
                                    : themeColor.secondery + '40'
                        }
                    ]}
                />
            )} */}

            {/* Content */}
            <View style={styles.contentWrapper}>
                <Text style={[styles.label, revealed && styles.revealedText]}>
                    {label}
                </Text>

                {revealed && (
                    <View style={styles.rightContent}>
                        {/* <Text style={[styles.percentText, styles.revealedText]}>
                            ({percent.toFixed(0)}%)
                        </Text> */}
                        {getIcon() && (
                            <Animated.Text
                                style={[
                                    styles.icon,
                                    { opacity: animOpacity }
                                ]}
                            >
                                {getIcon()}
                            </Animated.Text>
                        )}
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default TriviaOption;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: 8,
            marginBottom: 10,
            overflow: 'hidden',
            justifyContent: 'center',
            width: '100%',
        },
        contentWrapper: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 2,
            width: '100%',
        },
        label: {
            color: themeColor.lightBlack,
            fontSize: 16,
            fontFamily: fontFamily.mediumfont,
            flex: 1,
        },
        rightContent: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        percentText: {
            color: themeColor.lightBlack,
            fontSize: 16,
            fontFamily: fontFamily.normalfont,
        },
        revealedText: {
            color: '#FFFFFF',
        },
        icon: {
            color: '#FFFFFF',
            fontSize: 20,
            fontFamily: fontFamily.boldfont,
        },
        progress: {
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            borderRadius: 12,
        },
    });

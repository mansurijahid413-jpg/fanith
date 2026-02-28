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
    correctAnswerPoints?: number;
}

const TriviaOption: React.FC<TriviaOptionProps> = ({
    label,
    percent,
    revealed,
    onPress,
    isCorrect,
    isUserAnswer,
    correctAnswerPoints,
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
        if (!revealed) return themeColor.primary;

        if (isCorrect) return '#4CAF50';

        if (isUserAnswer && !isCorrect) return themeColor.secondery;

        return themeColor.primary;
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
                { backgroundColor: themeColor.primary }
            ]}
            onPress={onPress}
            activeOpacity={0.8}
            disabled={revealed}
        >
            <View style={styles.contentWrapper}>
                <Text style={[styles.label, revealed && styles.revealedText]}>
                    {label}
                    {revealed && isCorrect && (
                        <Text style={styles.correctAnswerText}> (Correct Answer)</Text>
                    )}
                </Text>

                {revealed && (
                    <View style={styles.iconContainer}>
                        <View style={[styles.rightContent, { backgroundColor: getBackgroundColor() }]}>
                            {getIcon() && (
                                <>
                                    {getIcon()}
                                </>
                            )}
                        </View>
                        {isCorrect && isUserAnswer && correctAnswerPoints ? (
                            <View style={styles.pointsBadge}>
                                <Text style={styles.pointsText}>+{correctAnswerPoints}</Text>
                            </View>
                        ) : null}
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
        correctAnswerText: {
            color: themeColor.text,
            opacity: 0.6,
            fontSize: 12,
            fontFamily: fontFamily.normalfont,
        },
        iconContainer: {
            position: 'relative',
        },
        rightContent: {
            padding: 8,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 25,
            width: 32,
            height: 32,
        },
        pointsBadge: {
            position: 'absolute',
            top: -6,
            right: -6,
            backgroundColor: '#FFD700',
            borderRadius: 12,
            paddingHorizontal: 5,
            paddingVertical: 2,
            alignItems: 'center',
            justifyContent: 'center',
        },
        pointsText: {
            color: '#000000',
            fontSize: 11,
            fontFamily: fontFamily.boldfont,
        },
        percentText: {
            color: themeColor.lightBlack,
            fontSize: 16,
            fontFamily: fontFamily.normalfont,
        },
        revealedText: {
            color: themeColor.text,
        },
        icon: {
            // color: '#FFFFFF',
            // fontSize: 20,
            // fontFamily: fontFamily.boldfont,
            // textAlign: 'center',
            // textAlignVertical: 'center'
        },
        progress: {
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            borderRadius: 12,
        },
    });

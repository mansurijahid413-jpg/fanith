import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { CheckIcon, CheckIconCopy } from '@/assets/svg/AuthSvg';
import moment from 'moment';

interface StreakComponentProps {
    streakData: any;
    onAction?: () => void;
    isLoading?: boolean;
    hideAction?: boolean;
    title?: string;
}

const StreakComponent = ({ streakData, onAction, isLoading, hideAction, title }: StreakComponentProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const currentDayIndex = (moment().isoWeekday() - 1); // 0-6 (Mon-Sun)

    const streakInfo = streakData || {};
    const currentStreak = streakInfo.currentStreakCount || 0;
    const hasCheckedInToday = streakInfo.hasCheckedInToday;
    const canRecover = streakInfo.recoveryStatus?.canRecover;


    const weeklyProgress = useMemo(() => {
        return days.map((day, index) => {
            let status: 'checked' | 'at-risk' | 'empty' = 'empty';

            if (index < currentDayIndex) {
                // Past days in the current week
                // Logic: if current streak covers this day
                const daysAgo = currentDayIndex - index;
                if (currentStreak >= (hasCheckedInToday ? daysAgo + 1 : daysAgo)) {
                    status = 'checked';
                }
            } else if (index === currentDayIndex) {
                if (hasCheckedInToday) {
                    status = 'checked';
                } else if (streakInfo.isStreakAtRisk) {
                    status = 'at-risk';
                }
            }

            return { day, status };
        });
    }, [currentStreak, currentDayIndex, hasCheckedInToday, streakInfo.isStreakAtRisk]);

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <View style={styles.header}>
                    <View style={styles.iconContainer}>
                        <FEEDICONS.FireIcon fill="#EAB308" stroke="#EAB308" width={32} height={32} />
                    </View>
                    <View style={styles.headerText}>
                        <Text style={styles.title}>{title || 'Daily Check In Streak'}</Text>
                        {/* <Text style={styles.subtitle}>
                            You've posted for {currentStreak} days in a row!
                        </Text> */}
                    </View>
                </View>

                <View style={styles.daysContainer}>
                    {weeklyProgress.map((item, index) => (
                        <View key={index} style={styles.dayItem}>
                            <Text style={styles.dayText}>{item.day}</Text>
                            <View style={[
                                styles.dot,
                                item.status === 'checked' && styles.dotChecked,
                                item.status === 'at-risk' && styles.dotAtRisk,
                            ]}>
                                {item.status === 'checked' && <CheckIconCopy stroke={themeColor.text} />}
                            </View>
                        </View>
                    ))}
                </View>

                {(!hideAction && canRecover) && (
                    <TouchableOpacity
                        style={[styles.button, canRecover && styles.recoverButton]}
                        onPress={onAction}
                        disabled={isLoading || (!canRecover && hasCheckedInToday)}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={themeColor.white} />
                        ) : (
                            <Text style={styles.buttonText}>
                                {canRecover ? 'Recover Your Streak' : 'Continue Your Streak'}
                            </Text>
                        )}
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

export default StreakComponent;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            marginTop: 20,
            paddingHorizontal: 15,
        },
        card: {
            backgroundColor: themeColor.primaryLight,
            borderRadius: 16,
            padding: 20,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 20,
        },
        iconContainer: {
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: '#4A4C52',
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 15,
        },
        headerText: {
            flex: 1,
        },
        title: {
            fontSize: 22,
            fontFamily: fontFamily.semifont,
            color: themeColor.white,
        },
        subtitle: {
            fontSize: 14,
            fontFamily: fontFamily.normalfont,
            color: '#CBD5E1',
            marginTop: 2,
        },
        daysContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 25,
        },
        dayItem: {
            alignItems: 'center',
        },
        dayText: {
            fontSize: 12,
            fontFamily: fontFamily.mediumfont,
            color: themeColor.white,
            marginBottom: 8,
        },
        dot: {
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: '#4A4C52',
            justifyContent: 'center',
            alignItems: 'center',
        },
        dotChecked: {
            backgroundColor: themeColor.primary,
            borderWidth: 2,
            borderColor: themeColor.secondery,
        },
        dotAtRisk: {
            borderWidth: 1.5,
            borderColor: themeColor.secondery,
            borderStyle: 'dashed',
            backgroundColor: 'transparent',
        },
        button: {
            backgroundColor: themeColor.secondery,
            borderRadius: 12,
            height: 50,
            justifyContent: 'center',
            alignItems: 'center',
        },
        recoverButton: {
            backgroundColor: themeColor.secondery, // Same color but different logic/label
        },
        buttonText: {
            fontSize: 16,
            fontFamily: fontFamily.semifont,
            color: themeColor.white,
        },
    });

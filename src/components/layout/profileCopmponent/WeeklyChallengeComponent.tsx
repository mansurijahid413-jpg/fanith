import React from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSelector } from 'react-redux';
import moment from 'moment';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';
import { SING_SCREEN_SVG } from '@/assets/svg/SettingScreenSvg';

export interface WeeklyChallenge {
    weeklyChallengeId: string;
    challengeKey: string;
    displayName: string;
    description: string;
    category: string;
    threshold: number;
    points: number;
    currentProgress: number;
    pointsEarned: number;
    isCompleted: boolean;
    completedAt: string | null;
    progressPercentage: number;
}

export interface WeeklyChallengeData {
    currentWeek: {
        startDate: string;
        endDate: string;
    };
    challenges: WeeklyChallenge[];
}

interface WeeklyChallengeComponentProps {
    data: WeeklyChallengeData;
    isShowTitlw?: boolean
}

const WeeklyChallengeComponent = ({ data, isShowTitlw = true }: WeeklyChallengeComponentProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = createStyle(themeColor);

    if (!data || !data.challenges || data.challenges.length === 0) {
        return null;
    }

    const { endDate } = data.currentWeek;
    const daysLeft = moment(endDate).diff(moment(), 'days');

    return (
        <View style={styles.container}>
            {isShowTitlw && <Text style={styles.sectionTitle}>Weekly Challenges</Text>}
            {data.challenges.map((challenge) => {
                const safeProgress = Math.min(challenge.progressPercentage, 100);

                return (
                    <View key={challenge.weeklyChallengeId} style={styles.card}>
                        <View style={styles.headerRow}>
                            <Text style={styles.challengeName}>{challenge.displayName}</Text>
                            <Text style={styles.completionText}>
                                {challenge.currentProgress}/{challenge.threshold} Completed
                            </Text>
                        </View>

                        <Text style={styles.description}>{challenge.description}</Text>

                        <View style={styles.barWrapper}>
                            <View style={styles.barContainer}>
                                <LinearGradient
                                    colors={['#FFD54F', '#FFB74D', '#F4511E', '#B71C1C']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={[styles.barFill, { width: `${safeProgress}%` }]}
                                />
                            </View>

                            {/* Progress Marker Badge */}
                            <View style={[styles.progressBadge, { left: `${safeProgress - 5}%` }]}>
                                <View style={styles.badgeInner}>
                                    {/* Placeholder for badge icon */}
                                    <View style={styles.placeholderIcon} />
                                </View>
                            </View>

                            {/* End Goal Badge */}
                            <View style={styles.goalBadge}>
                                <View style={styles.badgeInner}>
                                    <View style={styles.placeholderIcon} />
                                </View>
                            </View>
                        </View>

                        <View style={styles.footerRow}>
                            <SING_SCREEN_SVG.ClockIcon />
                            <Text style={styles.timeLeft}>{daysLeft > 0 ? `${daysLeft} days left` : 'Last day'}</Text>
                        </View>
                    </View>
                );
            })}
        </View>
    );
};

export default WeeklyChallengeComponent;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            paddingHorizontal: 15,
            marginTop: 25,
            marginBottom: 10,
        },
        sectionTitle: {
            fontSize: 22,
            fontFamily: fontFamily.semifont,
            color: themeColor.text,
            marginBottom: 15,
        },
        card: {
            backgroundColor: themeColor.primaryLight,
            borderRadius: 20,
            padding: 20,
            marginBottom: 15,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        challengeName: {
            fontSize: 18,
            fontFamily: fontFamily.semifont,
            color: themeColor.text,
            flex: 1,
            marginRight: 10,
        },
        completionText: {
            fontSize: 14,
            fontFamily: fontFamily.mediumfont,
            color: themeColor.text,
        },
        description: {
            fontSize: 14,
            fontFamily: fontFamily.normalfont,
            color: themeColor.text,
            marginBottom: 20,
        },
        barWrapper: {
            justifyContent: 'center',
            height: 40,
            marginBottom: 10,
        },
        barContainer: {
            height: 12,
            backgroundColor: themeColor.primary,
            borderRadius: 6,
            overflow: 'hidden',
        },
        barFill: {
            height: '100%',
            borderRadius: 6,
        },
        progressBadge: {
            position: 'absolute',
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: '#F4511E',
            borderWidth: 2,
            borderColor: '#F4511E',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 2,
        },
        goalBadge: {
            position: 'absolute',
            right: -5,
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: '#334155',
            borderWidth: 2,
            borderColor: '#475569',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1,
        },
        badgeInner: {
            width: '100%',
            height: '100%',
            borderRadius: 16,
            justifyContent: 'center',
            alignItems: 'center',
        },
        placeholderIcon: {
            width: 16,
            height: 16,
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: 8,
        },
        footerRow: {
            flexDirection: 'row',
            alignItems: 'center',
            columnGap: 6
        },
        timeLeft: {
            fontSize: 13,
            fontFamily: fontFamily.mediumfont,
            textAlignVertical: 'bottom',
            color: themeColor.text,
        },
    });

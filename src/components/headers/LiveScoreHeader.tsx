import React, { memo, useMemo } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import TextTicker from 'react-native-text-ticker';
import { LiveIcon } from '@/assets/svg/GameRoomComponentSvg';
import { InviteIcon, RoomCrownIcon, RoomDiscussionIcon } from '@/assets/svg/LiveChatSVg';
import { HeaderNavBackIcon } from '@/assets/svg/MainSvg';
import type { themeType } from '@/interface/theme.type';
import type { RootState } from '@/store';
import { ms, s, vs } from '@/utils/responsive.utils';

interface ScoreTeam {
    code?: string | null;
    shortName?: string | null;
    score?: string | number | null;
    wickets?: string | number | null;
    overs?: string | number | null;
}

export interface LiveScoreData {
    homeTeam?: ScoreTeam | null;
    awayTeam?: ScoreTeam | null;
    teamA?: ScoreTeam | null;
    teamB?: ScoreTeam | null;
    status?: string | null;
    note?: string | null;
    matchStatus?: string | null;
}

interface LiveScoreHeaderProps {
    data?: LiveScoreData | null;
    homeCode?: string;
    awayCode?: string;
    showingFanPoints: boolean;
    onBackPress: () => void;
    onToggleView: () => void;
    onInvitePress: () => void;
}

const LiveScoreHeader = ({
    data,
    homeCode,
    awayCode,
    showingFanPoints,
    onBackPress,
    onToggleView,
    onInvitePress,
}: LiveScoreHeaderProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const isCompleted = [data?.matchStatus, data?.status].some(
        status => typeof status === 'string' && status.toUpperCase() === 'COMPLETED',
    );

    const score = useMemo(() => {
        if (!data) return null;
        const { homeTeam, awayTeam, teamA, teamB, status, note } = data;
        const statusNote = typeof status === 'string' && status.includes('Target') ? status : note || status;
        if (isCompleted) return statusNote;

        const scoreText = (team: ScoreTeam | null | undefined, fallbackCode?: string) => {
            const code = team?.code || team?.shortName || fallbackCode;
            return (
                <>
                    {code && <Text style={styles.teamCode}>{code} </Text>}
                    {team?.score ?? '0'}/{team?.wickets ?? 0}
                    {team?.overs != null && team.overs !== '' && <Text style={styles.overs}> ({team.overs})</Text>}
                </>
            );
        };

        return (
            <>
                {scoreText(homeTeam ?? teamA, homeCode)}
                <Text style={styles.separator}> | </Text>
                {scoreText(awayTeam ?? teamB, awayCode)}
                {statusNote && <Text style={styles.separator}> | </Text>}
                {statusNote}
            </>
        );
    }, [data, homeCode, awayCode, isCompleted, styles]);

    return (
        <View style={styles.container}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Back" onPress={onBackPress} style={styles.control}>
                <View style={styles.backCircle}>
                    <HeaderNavBackIcon width={13} height={17} fill={themeColor.text} />
                </View>
            </TouchableOpacity>

            <View style={styles.scoreWrapper}>
                {data && !isCompleted && <LiveIcon width={18} height={18} />}
                <View style={styles.marquee}>
                    <TextTicker
                        style={styles.scoreText}
                        loop
                        bounce={false}
                        isInteraction={false}
                        scrollSpeed={45}
                        repeatSpacer={45}
                        marqueeDelay={600}
                        numberOfLines={1}
                        ellipsizeMode="clip"
                    >
                        {score}
                    </TextTicker>
                </View>
            </View>

            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={showingFanPoints ? 'Back to discussion' : 'Open Fan Points'}
                onPress={onToggleView}
                style={styles.control}
            >
                {showingFanPoints ? <RoomDiscussionIcon /> : <RoomCrownIcon />}
            </TouchableOpacity>

            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Share room" onPress={onInvitePress} style={styles.control}>
                <InviteIcon width={24} height={24} fill={themeColor.text} />
            </TouchableOpacity>
        </View>
    );
};

export default memo(LiveScoreHeader);

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: Platform.OS === 'ios' ? vs(8) : vs(4),
            paddingHorizontal: s(6),
        },
        control: {
            width: 40,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
        },
        backCircle: {
            width: 32,
            height: 32,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 16,
            borderWidth: 1.5,
            borderColor: themeColor.secondery,
        },
        scoreWrapper: {
            flex: 1,
            minWidth: 0,
            minHeight: 42,
            flexDirection: 'row',
            alignItems: 'center',
            marginLeft: s(4),
            paddingHorizontal: s(10),
            columnGap: s(6),
            backgroundColor: themeColor.primaryLight,
            borderRadius: 12,
            overflow: 'hidden',
        },
        marquee: {
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
        },
        scoreText: {
            color: themeColor.text,
            fontSize: ms(13),
            fontWeight: '500',
        },
        teamCode: { fontWeight: '800' },
        overs: { color: themeColor.lightBlack },
        separator: { color: themeColor.secondery, fontWeight: '800' },
    });

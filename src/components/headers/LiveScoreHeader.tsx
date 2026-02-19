import React, { memo, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Platform,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { ms, s, vs } from '@/utils/responsive.utils';
import { LiveIcon } from '@/assets/svg/GameRoomComponentSvg';

interface LiveScoreHeaderProps {
    scoreText?: string;
    data?: any;
    showLiveDot?: boolean;
    onBackPress?: () => void;
    onPollPress?: () => void;
    onInvitePress?: () => void;
    BackIcon: React.FC<any>;
    PollIcon: React.FC<any>;
    InviteIcon: React.FC<any>;
}

const LiveScoreHeader: React.FC<LiveScoreHeaderProps> = ({
    scoreText,
    data,
    showLiveDot = true,
    onBackPress,
    onPollPress,
    onInvitePress,
    BackIcon,
    PollIcon,
    InviteIcon,
}) => {
    const { themeColor } = useSelector(
        (state: RootState) => state.ThemeManager
    );

    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const renderScoreContent = () => {
        if (data) {
            const { homeTeam, awayTeam, status, note, isLive, matchStatus } = data;
            const isCompleted = matchStatus === 'COMPLETED' || status === 'COMPLETED' || (typeof status === 'string' && status.toLowerCase() === 'completed');

            if (isCompleted) {
                return (
                    <Text style={styles.targetText} numberOfLines={1}>
                        {note || status || ''}
                    </Text>
                );
            }

            return (
                <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 10 }}>
                    <Text style={styles.scoreText}>
                        <Text style={styles.teamCode}>{homeTeam?.code || ''}</Text> {homeTeam?.score}/{homeTeam?.wickets}
                        <Text style={styles.separator}>  |  </Text>
                        <Text style={styles.teamCode}>{awayTeam?.code || ''}</Text> {awayTeam?.score}/{awayTeam?.wickets}
                        <Text style={styles.separator}>  |  </Text>
                        <Text style={styles.targetText}>{typeof status === 'string' && status.includes('Target') ? status : note || status || ''}</Text>
                    </Text>
                </View>
            );
        }

        return (
            <Text numberOfLines={1} style={styles.scoreText}>
                {scoreText}
            </Text>
        );
    };

    return (
        <View style={styles.container}>
            {/* ---------- BACK BUTTON ---------- */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onBackPress}
                style={styles.iconWrapper}
            >
                <BackIcon width={24} height={24} fill={themeColor.text} />
            </TouchableOpacity>

            {/* ---------- SCORE SECTION ---------- */}
            <View style={styles.scoreWrapper}>
                <LiveIcon />
                {renderScoreContent()}
            </View>

            {/* ---------- POLL BUTTON ---------- */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onPollPress}
                style={styles.iconWrapper}
            >
                <PollIcon width={24} height={24} />
            </TouchableOpacity>

            {/* ---------- INVITE BUTTON ---------- */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onInvitePress}
                style={[styles.iconWrapper, { marginBottom: s(5) }]}
            >
                <InviteIcon width={24} height={24} fill={themeColor.secondery} />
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
            backgroundColor: themeColor.primary,
            borderRadius: s(14),
            marginTop: Platform.OS === 'ios' ? vs(10) : vs(6),
        },

        iconWrapper: {
            width: s(30),
            height: s(30),
            alignItems: 'center',
            justifyContent: 'center',
        },

        scoreWrapper: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: s(8),
            columnGap: s(5),
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: s(14),
            height: s(40),
            width: '75%',
            borderWidth: 1,
            borderColor: themeColor.gray + '40',
            overflow: 'hidden',
        },

        scoreText: {
            color: themeColor.text,
            fontSize: ms(13),
            fontWeight: '400',
            textAlign: 'center',
        },

        teamCode: {
            fontWeight: '800',
            fontSize: ms(14),
        },

        separator: {
            opacity: 0.6,
            marginHorizontal: s(8),
        },

        targetText: {
            fontSize: ms(13),
            fontWeight: '400',
            color: themeColor.text,
        },

        liveDot: {
            width: s(8),
            height: s(8),
            borderRadius: s(4),
            backgroundColor: 'red', // Explicit red as per image
            marginRight: s(8),
        },
    });



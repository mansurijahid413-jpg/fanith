import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Platform,
} from 'react-native';
import React, { memo, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { ms, s, vs } from '@/utils/responsive.utils';
import { LiveIcon } from '@/assets/svg/GameRoomComponentSvg';
import TextTicker from 'react-native-text-ticker';
import { HeaderNavBackIcon } from '@/assets/svg/MainSvg';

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

    /**
     * Build a flat string from the score data so TextTicker can display it.
     * We keep it as a single string to guarantee single-line behaviour.
     */
    const scoreString = useMemo(() => {
        if (data) {
            const { homeTeam, awayTeam, status, note, matchStatus } = data;
            const isCompleted =
                matchStatus === 'COMPLETED' ||
                status === 'COMPLETED' ||
                (typeof status === 'string' &&
                    status.toLowerCase() === 'completed');

            if (isCompleted) {
                return note || status || '';
            }

            const home = `${homeTeam?.code || ''} ${homeTeam?.score || '0'}/${homeTeam?.wickets || 0}`;
            const away = `${awayTeam?.code || ''} ${awayTeam?.score || '0'}/${awayTeam?.wickets || 0}`;
            const statusNote =
                typeof status === 'string' && status.includes('Target')
                    ? status
                    : note || status || '';

            return `${home}  |  ${away}${statusNote ? `  |  ${statusNote}` : ''}`;
        }

        return scoreText || '';
    }, [data, scoreText]);

    return (
        <View style={styles.container}>
            {/* ---------- BACK BUTTON ---------- */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onBackPress}
                style={{
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                    marginRight: 8,
                    padding: 8,
                    borderWidth: 1,
                    borderRadius: 50,
                    borderColor: themeColor.secondery,
                }}
            >
                <HeaderNavBackIcon width={12} height={12} fill={themeColor.text} />
            </TouchableOpacity>

            {/* ---------- SCORE SECTION ---------- */}
            <View style={styles.scoreWrapper}>
                <LiveIcon />

                <TextTicker
                    style={styles.scoreText}
                    loop
                    bounce={false}
                    scrollSpeed={60}      // 🔥 constant speed (px/sec)
                    repeatSpacer={100}    // spacing between loops
                    marqueeDelay={0}      // no delay
                    numberOfLines={1}     // single line
                    ellipsizeMode="clip"
                >
                    {scoreString}
                </TextTicker>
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
            justifyContent: 'space-between',
            backgroundColor: themeColor.primary,
            paddingHorizontal: s(5),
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
            alignItems: 'center',
            paddingHorizontal: s(8),
            columnGap: s(5),
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: s(14),
            height: s(40),
            width: '72%',
            borderWidth: 1,
            borderColor: themeColor.gray + '40',
            overflow: 'hidden',
        },

        scoreText: {
            color: themeColor.text,
            fontSize: ms(13),
            fontWeight: '400',
        },
    });

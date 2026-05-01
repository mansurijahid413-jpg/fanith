import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import { ms, s, vs } from '@/utils/responsive.utils';
import TextTicker from 'react-native-text-ticker';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

interface LiveScoreTickerProps {
    scoreText: string;
    onPressGameRoom?: () => void;
    isLocked?: boolean;
    matchType?: 'LIVE' | 'UPCOMING';
    /** Pass the active match ID so gameroom_entry can be logged with match_id */
    matchId?: string;
}

const LiveScoreTicker: React.FC<LiveScoreTickerProps> = ({
    scoreText,
    onPressGameRoom,
    isLocked,
    matchType = 'LIVE',
    matchId,
}) => {
    const { themeColor } = useSelector(
        (state: RootState) => state.ThemeManager
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.wrapper}>
            {/* LEFT ICON */}
            <View style={styles.leftIcon}>
                {matchType === 'LIVE' ? (
                    <FEEDICONS.LiveSCore width={24} height={24} />
                ) : (
                    <></>
                )}
            </View>

            {/* MARQUEE */}
            <View style={styles.marqueeContainer}>
                <TextTicker
                    style={styles.scoreText}
                    loop
                    bounce={false}
                    scrollSpeed={60}      // 🔥 constant speed (px/sec)
                    repeatSpacer={100}    // spacing between loops
                    marqueeDelay={0}      // no delay
                    numberOfLines={1}     // single line
                    ellipsizeMode="clip"  // 🚀 prevents ...
                >
                    {scoreText}
                </TextTicker>
            </View>

            {/* RIGHT BUTTON */}
            <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.gameRoomBtn, isLocked && styles.gameRoomBtnLocked]}
                onPress={() => {
                    // Track: user tapped Fan Room button on ScoreMarquee
                    if (matchId) {
                        FirebaseAnalytics.logGameroomEntry(
                            matchId,
                            matchType === 'LIVE' ? 'live' : 'upcoming',
                        );
                    }
                    onPressGameRoom?.();
                }}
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
            borderRadius: s(10),
            height: vs(40),
            overflow: 'hidden',
            marginHorizontal: s(4),
        },

        leftIcon: {
            marginRight: s(6),
            paddingLeft: s(8),
        },

        marqueeContainer: {
            flex: 1,
            overflow: 'hidden',
            justifyContent: 'center',
        },

        scoreText: {
            color: themeColor.text,
            fontSize: ms(16),
            fontWeight: '600',
            paddingRight: s(40), // gap between loops
        },

        gameRoomBtn: {
            backgroundColor: themeColor.secondery,
            height: '100%',
            paddingHorizontal: s(14),
            justifyContent: 'center',
            borderTopLeftRadius: s(10),
            borderBottomLeftRadius: s(10),
        },

        gameRoomText: {
            color: themeColor.white,
            fontSize: ms(15),
            fontWeight: '700',
        },
        gameRoomBtnLocked: {
            backgroundColor: themeColor.gray,
            opacity: 0.7
        },
    });


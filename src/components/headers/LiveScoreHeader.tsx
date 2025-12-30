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

interface LiveScoreHeaderProps {
    scoreText: string;
    showLiveDot?: boolean;
    onBackPress?: () => void;
    onPollPress?: () => void;
    BackIcon: React.FC<any>;
    PollIcon: React.FC<any>;
}

const LiveScoreHeader: React.FC<LiveScoreHeaderProps> = ({
    scoreText,
    showLiveDot = true,
    onBackPress,
    onPollPress,
    BackIcon,
    PollIcon,
}) => {
    const { themeColor } = useSelector(
        (state: RootState) => state.ThemeManager
    );

    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            {/* ---------- BACK BUTTON ---------- */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onBackPress}
                style={styles.iconWrapper}
            >
                <BackIcon width={30} height={30} fill={themeColor.text} />
            </TouchableOpacity>

            {/* ---------- SCORE SECTION ---------- */}
            <View style={styles.scoreWrapper}>
                {/* {showLiveDot && <View style={styles.liveDot} />} */}
                <Text numberOfLines={1} style={styles.scoreText}>
                    {scoreText}
                </Text>
            </View>

            {/* ---------- POLL BUTTON ---------- */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onPollPress}
                style={styles.iconWrapper}
            >
                <PollIcon width={30} height={30} />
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
            // height: 56,
            backgroundColor: themeColor.primary,
            borderRadius: 14,
            marginTop: Platform.OS === 'ios' ? 10 : 6,
        },

        iconWrapper: {
            width: 40,
            height: 40,
            alignItems: 'center',
            justifyContent: 'center',
        },

        scoreWrapper: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 8,
            backgroundColor: themeColor.primaryLight,
            borderRadius: 14,
            height: 40,
            borderWidth: 0.7,
            borderColor: themeColor.gray,
        },

        scoreText: {
            color: themeColor.text,
            fontSize: 15,
            fontWeight: '600',
        },

        // liveDot: {
        //     width: 8,
        //     height: 8,
        //     borderRadius: 4,
        //     backgroundColor: themeColor.secondery,
        //     marginRight: 8,
        // },
    });


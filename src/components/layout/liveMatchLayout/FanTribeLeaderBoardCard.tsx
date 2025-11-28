import { StyleSheet, Text, View, Image } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '../../../interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';

interface FanTribeLeaderBoardCardProps {
    item: {
        id: string;
        teamName: string;
        teamLogo: any;
        fanTribePoints: number;
        iplPoints: number;
    }
}

const FanTribeLeaderBoardCard = ({ item }: FanTribeLeaderBoardCardProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.cardContainer}>
            <View style={styles.headerContainer}>
                <Image source={item.teamLogo} style={styles.teamLogo} resizeMode='contain' />
                <Text style={styles.teamName} numberOfLines={2} ellipsizeMode='tail'>{item.teamName}</Text>
            </View>

            <View style={styles.pointsContainer}>
                <View style={styles.pointRow}>
                    <Text style={styles.pointLabel}>Fan Tribe points</Text>
                    <Text style={styles.pointValue}>{item.fanTribePoints}</Text>
                </View>
                <View style={styles.pointRow}>
                    <Text style={styles.pointLabel}>IPL points</Text>
                    <Text style={styles.pointValue}>{item.iplPoints}</Text>
                </View>
            </View>
        </View>
    )
}

export default FanTribeLeaderBoardCard

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        cardContainer: {
            borderRadius: 12,
            padding: 10,
            width: 160,
            marginRight: 12,
            borderWidth: 1,
            borderColor: themeColor.primaryLight,
        },
        headerContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 12,
        },
        teamLogo: {
            width: 25,
            height: 25,
            marginRight: 4,
        },
        teamName: {
            color: themeColor.text,
            fontSize: 14,
            fontFamily: fontFamily.semifont,
            width: '78%',
        },
        pointsContainer: {
            gap: 8,
        },
        pointRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        pointLabel: {
            color: themeColor.lightBlack,
            fontSize: 12,
            fontFamily: fontFamily.mediumfont,
        },
        pointValue: {
            color: themeColor.text,
            fontSize: 16,
            fontFamily: fontFamily.semifont,
        },
    })

import { StyleSheet, Text, View, Image } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import Svg, { Path } from 'react-native-svg';
import { OrangeCapIcon, PurpleCapIcon } from '@/assets/svg/ConstantImagesSvg';
import { width } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';



interface TrendingPlayerCardProps {
    item: {
        id: string;
        image: any;
        name: string;
        teamName: string;
        isCapHolder: boolean;
        capColor?: string;
        runs?: number;
        wickets?: number;
        strikeRate?: number;
        average?: number;
        fantasyPoints: number;
    }
}

const TrendingPlayerCard = ({ item }: TrendingPlayerCardProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.cardContainer}>
            <View style={styles.headerRow}>
                <View style={styles.playerInfo}>
                    <Image source={item.image} style={styles.playerImage} />
                    <View style={styles.nameContainer}>
                        <Text style={styles.playerName}>{item.name}</Text>
                        <Text style={styles.teamName} numberOfLines={1} ellipsizeMode='tail'>{item.teamName}</Text>
                    </View>
                </View>
                {item.isCapHolder && item.capColor && (
                    <View style={styles.capContainer}>
                        {item.capColor.toLowerCase() === 'orange' ? (
                            <OrangeCapIcon />
                        ) : (
                            <PurpleCapIcon />
                        )}
                    </View>
                )}
            </View>

            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                        {item.runs !== undefined ? item.runs : item.wickets}
                    </Text>
                    <Text style={styles.statLabel}>
                        {item.runs !== undefined ? 'Runs' : 'Wickets'}
                    </Text>
                </View>

                <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                        {item.strikeRate !== undefined ? item.strikeRate : item.average}
                    </Text>
                    <Text style={styles.statLabel}>
                        {item.strikeRate !== undefined ? 'Strike Rate' : 'Average'}
                    </Text>
                </View>

                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{item.fantasyPoints}</Text>
                    <Text style={styles.statLabel}>Fantasy Points</Text>
                </View>
            </View>
        </View>
    )
}

export default TrendingPlayerCard

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        cardContainer: {
            backgroundColor: themeColor.primaryLight,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 4,
            marginRight: 5,
            overflow: 'hidden',
            width: width - 60,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 6,
        },
        playerInfo: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        playerImage: {
            width: 50,
            height: 50,
            borderRadius: 25,
            marginRight: 12,
            backgroundColor: themeColor.gray,
        },
        nameContainer: {

        },
        playerName: {
            fontSize: 16,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
            marginBottom: 4,
        },
        teamName: {
            fontSize: 14,
            color: themeColor.lightBlack,
            fontFamily: fontFamily.mediumfont,
        },
        capContainer: {
            marginLeft: 8,
        },
        statsContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        statItem: {
            alignItems: 'center',
        },
        statValue: {
            fontSize: 17,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
        },
        statLabel: {
            fontSize: 14,
            color: themeColor.lightBlack,
            fontFamily: fontFamily.mediumfont,

        },
    })

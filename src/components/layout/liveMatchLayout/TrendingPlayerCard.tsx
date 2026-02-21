import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'
import { OrangeCapIcon, PurpleCapIcon } from '@/assets/svg/ConstantImagesSvg'
import { width } from '@/utils/helper.utils'
import { fontFamily } from '@/utils/fontIcon.utils'
import { navigate } from '@/utils/navigation.utils'

interface TrendingPlayerCardProps {
    item: {
        rank: number
        id: string
        fullName: string
        handle: string
        imageUrl: string
        currentTeamName: string
        currentLeagueName: string
        role: string
        totalPoints: number
        lifetimePoints: number
        followersCount: number
        isFollowing: boolean
        isCapHolder?: boolean
        capColor?: string
    }
}

const TrendingPlayerCard = ({ item }: TrendingPlayerCardProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager)
    const styles = useMemo(() => createStyle(themeColor), [themeColor])

    return (
        <TouchableOpacity style={styles.cardContainer} onPress={() => navigate('TeamPediaDetailScreen', { playerId: item.id, isFromHome: true })}>
            {/* Header */}
            <View style={styles.headerRow}>
                <View style={styles.playerInfo}>
                    <Image
                        source={{ uri: item.imageUrl }}
                        style={styles.playerImage}
                    />
                    <View>
                        <Text style={styles.playerName}>{item.fullName}</Text>
                        <Text
                            style={styles.teamName}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item.currentTeamName}
                        </Text>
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

            {/* Stats */}
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{item.rank}</Text>
                    <Text style={styles.statLabel}>Rank</Text>
                </View>

                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{item.followersCount}</Text>
                    <Text style={styles.statLabel}>Followers</Text>
                </View>

                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{item.lifetimePoints}</Text>
                    <Text style={styles.statLabel}>Pts</Text>
                </View>
            </View>
        </TouchableOpacity>
    )
}

export default TrendingPlayerCard

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        cardContainer: {
            backgroundColor: themeColor.primaryLight,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 6,
            marginRight: 5,
            width: width - 60,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 8,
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
        playerName: {
            fontSize: 16,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
        },
        teamName: {
            fontSize: 14,
            color: themeColor.lightBlack,
            fontFamily: fontFamily.mediumfont,
            marginTop: 2,
        },
        capContainer: {
            marginLeft: 8,
        },
        statsContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 6,
        },
        statItem: {
            alignItems: 'center',
            flex: 1,
        },
        statValue: {
            fontSize: 17,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
        },
        statLabel: {
            fontSize: 13,
            color: themeColor.lightBlack,
            fontFamily: fontFamily.mediumfont,
            marginTop: 2,
        },
    })

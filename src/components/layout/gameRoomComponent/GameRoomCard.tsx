import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '../../../interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { GameRoomCardSvg, GameRoomCardSvg2, RedDivider, VSIcon } from '@/assets/svg/GameRoomComponentSvg';
import GameRoomButton from '@/components/buttons/GameRoomButton';
import LinearGradient from 'react-native-linear-gradient';

interface GameRoomCardProps {
    item: {
        id: string;
        status: string;
        teamA: {
            name: string;
            logo: any;
            score: string;
            overs: string;
        };
        teamB: {
            name: string;
            logo: any;
            score: string;
            overs: string;
        };
        matchTitle: string;
        timer: string;
    }
}

const GameRoomCard = ({ item }: GameRoomCardProps) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>


            <View style={styles.svgContainer}>
                <GameRoomCardSvg width="100%" height="100%" stroke={themeColor.text} isDarkTheme={isDarkTheme} />
            </View>

            <View style={styles.contentContainer}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.matchTitle}>{item.matchTitle}</Text>
                </View>

                {/* Teams Section */}
                <View style={styles.teamsContainer}>
                    {/* Team A */}
                    <View style={styles.teamSection}>
                        <Image source={item.teamA.logo} style={styles.teamLogo} resizeMode="contain" />
                        <Text style={styles.score}>{item.teamA.score}</Text>
                        <Text style={styles.overs}>{item.teamA.overs}</Text>
                    </View>

                    {/* VS Section */}
                    <View style={styles.vsSection}>
                        <VSIcon fill={isDarkTheme ? themeColor.white : themeColor.secondery} />
                    </View>

                    {/* Team B */}
                    <View style={styles.teamSection}>
                        <Image source={item.teamB.logo} style={styles.teamLogo} resizeMode="contain" />
                        <Text style={styles.score}>{item.teamB.score}</Text>
                        <Text style={styles.overs}>{item.teamB.overs}</Text>
                    </View>
                </View>
                <RedDivider color={themeColor.secondery} />

                <GameRoomButton
                    title="ENTER CHAT ROOM"
                    onPress={() => console.log("Enter pressed")}
                    isLocked={false}
                />
            </View>
        </View>
    )
}

export default GameRoomCard

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            width: 323,
            height: 248,
            alignSelf: 'center',
            marginVertical: 10,
            justifyContent: 'center',
            alignItems: 'center',
        },
        svgContainer: {
            ...StyleSheet.absoluteFillObject,
            zIndex: 0,
        },
        contentContainer: {
            width: '100%',
            height: '100%',
            zIndex: 1,
            padding: 15,
            justifyContent: 'space-between',
        },
        header: {
            alignItems: 'center',
            marginTop: '-4%',
        },
        matchTitle: {
            color: themeColor.text,
            fontFamily: fontFamily.mediumfont,
            fontSize: 14,
            textTransform: 'uppercase',
        },
        teamsContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 10,
        },
        teamSection: {
            alignItems: 'center',
            width: '30%',
        },
        teamLogo: {
            width: 50,
            height: 50,
            marginBottom: 5,
        },

        score: {
            color: themeColor.text,
            fontFamily: fontFamily.boldfont,
            fontSize: 14,
        },
        overs: {
            color: themeColor.text,
            fontFamily: fontFamily.normalfont,
            fontSize: 12,
        },
        vsSection: {
            alignItems: 'center',
            justifyContent: 'center',
        },
        timerIcon: {
            color: themeColor.secondery,
            marginBottom: 5,
            fontSize: 12,
        },
        vsText: {
            color: themeColor.text,
            fontFamily: fontFamily.boldfont,
            fontSize: 30,
            fontStyle: 'italic',
        },
        button: {
            backgroundColor: '#9E1D1D',
            paddingVertical: 10,
            paddingHorizontal: 20,
            borderRadius: 10,
            alignItems: 'center',
            marginBottom: 20,
            marginHorizontal: 20,
        },
        buttonText: {
            color: themeColor.white,
            fontFamily: fontFamily.mediumfont,
            fontSize: 14,
        },
        gradientBG: {
            width: 323,
            height: 248,
            alignSelf: 'center',
            marginVertical: 10,
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 12,
            overflow: 'hidden',
        },
        devider: {
            width: '70%',
            height: 1,
            backgroundColor: themeColor.secondery,
            alignSelf: 'center',
        },
    })

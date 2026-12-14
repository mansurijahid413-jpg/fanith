import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    BackHandler,
} from 'react-native';
import React, { useMemo, useState, useEffect } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import TeamPediaLeaderBoard from './TeamPideaAcreens/TeamPediaLeaderBoard';
import TeamPediaPointTableScreen from './TeamPideaAcreens/TeamPediaPointTableScreen';
import InterNaltionalTeamLeaderBoard from './TeamPideaAcreens/InterNaltionalTeamLeaderBoard';
import PlayerPediaList from '@/components/layout/playerPediaComponent/PlayerPediaList';
import { useGetTeamLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import type { Sport } from '@/service/rtkQuery/types/match.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { TeamIcon, UserIcon } from '@/assets/svg/MainSvg';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const teamTabsArray = ['FANTRIBE', 'LEAGUES', 'TEAMS'];

type PediaMode = 'team' | 'player';

export default function FanPediaScreen() {
    const { themeColor, isDarkTheme } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { isFromHome, initialMode } = route.params || {};
    const sport: Sport = route.params?.sport === 'FOOTBALL' ? 'FOOTBALL' : 'CRICKET';

    const [pediaMode, setPediaMode] = useState<PediaMode>(initialMode || 'team');
    const [activeTeamTab, setActiveTeamTab] = useState(0);

    const {
        currentData: teamLeaderboardData,
    } = useGetTeamLeaderboardQuery({ sport });

    // Handle initial mode from params
    useEffect(() => {
        if (initialMode) {
            setPediaMode(initialMode);
        }
    }, [initialMode]);

    // Hardware back handler
    useEffect(() => {
        const backAction = () => {
            if (isFromHome) {
                navigation.navigate('DrawerStack', {
                    screen: 'TabStack',
                    params: { screen: 'HomeScreen' },
                });
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            backAction,
        );
        return () => backHandler.remove();
    }, [isFromHome, navigation]);

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            {/* ─── HEADER ─── */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    {pediaMode === 'team' ? 'Tribe Pedia' : 'Player Pedia'}
                </Text>

                {/* Toggle Pill */}
                <View style={styles.togglePill}>
                    <TouchableOpacity
                        onPress={() => setPediaMode('team')}
                        style={[
                            styles.toggleBtn,
                            pediaMode === 'team' && styles.toggleBtnActive,
                        ]}
                        activeOpacity={0.8}
                    >
                        <TeamIcon
                            width={16}
                            height={16}
                            fill={pediaMode === 'team' ? themeColor.white : themeColor.lightBlack}
                            opacity={pediaMode === 'team' ? 1 : 0.55}
                        />
                        <Text
                            style={[
                                styles.toggleLabel,
                                pediaMode === 'team' && styles.toggleLabelActive,
                            ]}
                        >
                            Team
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setPediaMode('player')}
                        style={[
                            styles.toggleBtn,
                            pediaMode === 'player' && styles.toggleBtnActive,
                        ]}
                        activeOpacity={0.8}
                    >
                        <UserIcon
                            width={16}
                            height={16}
                            fill={pediaMode === 'player' ? themeColor.white : themeColor.lightBlack}
                            opacity={pediaMode === 'player' ? 1 : 0.55}
                        />
                        <Text
                            style={[
                                styles.toggleLabel,
                                pediaMode === 'player' && styles.toggleLabelActive,
                            ]}
                        >
                            Player
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* ─── TEAM PEDIA ─── */}
            {pediaMode === 'team' && (
                <>
                    <View style={styles.stickyTabsContainer}>
                        <CustomTopTabs
                            tabs={teamTabsArray}
                            onTabChange={i => setActiveTeamTab(i)}
                        />
                    </View>
                    <View style={{ flex: 1, marginBottom: vs(60) }}>
                        {activeTeamTab === 0 && (
                            <TeamPediaLeaderBoard key={sport} data={teamLeaderboardData?.data} sport={sport} />
                        )}
                        {activeTeamTab === 1 && <TeamPediaPointTableScreen />}
                        {activeTeamTab === 2 && <InterNaltionalTeamLeaderBoard />}
                    </View>
                </>
            )}

            {/* ─── PLAYER PEDIA ─── */}
            {pediaMode === 'player' && (
                <View style={{ flex: 1, marginBottom: vs(60) }}>
                    <PlayerPediaList />
                </View>
            )}
        </SafeAreaWrapper>
    );
}

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },

        /* ── Header ── */
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: s(16),
            height: vs(56),
            backgroundColor: themeColor.primary,
        },
        headerTitle: {
            fontSize: ms(20),
            fontFamily: fontFamily.boldfont,
            color: themeColor.text,
            flex: 1,
        },

        /* ── Toggle pill ── */
        togglePill: {
            flexDirection: 'row',
            backgroundColor: themeColor.primaryLight,
            borderRadius: s(30),
            gap: 2,
        },
        toggleBtn: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingVertical: vs(10),
            paddingHorizontal: s(12),
            borderRadius: s(30),
        },
        toggleBtnActive: {
            backgroundColor: themeColor.secondery,
        },
        toggleLabel: {
            fontSize: ms(13),
            fontFamily: fontFamily.semifont,
            color: themeColor.lightBlack,
            opacity: 0.55,
        },
        toggleLabelActive: {
            opacity: 1,
            color: themeColor.white,
        },

        stickyTabsContainer: {
            zIndex: 10,
            backgroundColor: themeColor.primary,
        },
    });

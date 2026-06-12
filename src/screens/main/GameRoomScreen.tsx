import { ScrollView, StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import GameRoomTab from '@/components/layout/gameRoomComponent/GameRoomTab';
import GameRoomCard from '@/components/layout/gameRoomComponent/GameRoomCard';
import { gameRoomData } from '@/utils/content.utils';
import { useGetAllMatchesQuery, MatchStatusFilter } from '@/service/rtkQuery/endpoints/matchEndpoints';
import { navigate } from '@/utils/navigation.utils';
import { TouchableOpacity } from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';
import GameRoomSkeleton from '@/components/skelotens/GameRoomSkeleton';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import MainHeader from '@/components/headers/MainHeader';
import CustomTextInput from '@/components/input/CustomTextInput';
import { useDebounce } from '@/hooks/useDebounce';

export default function GameRoomScreen() {
    const { themeColor, isDarkTheme } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [selectedTab, setSelectedTab] = useState('ONGOING');
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 500);
    const limit = 10;

    const matchStatus = useMemo(() => {
        if (selectedTab === 'ONGOING') return MatchStatusFilter.ONGOING;
        if (selectedTab === 'UPCOMING') return MatchStatusFilter.SCHEDULED;
        if (selectedTab === 'PREVIOUS') return MatchStatusFilter.COMPLETED;
        return MatchStatusFilter.ONGOING;
    }, [selectedTab]);

    const { data: allData, isLoading: isAllLoading, isFetching: isAllFetching, refetch } = useGetAllMatchesQuery({
        matchStatus,
        page,
        limit,
        ...(debouncedSearch.trim() ? { search: debouncedSearch } : {})
    });

    useFocusEffect(
        useCallback(() => {
            refetch();
        }, [refetch])
    );

    const isDataLoading = isAllLoading || (isAllFetching && page === 1);

    const handleTabChange = (tab: string) => {
        if (tab !== selectedTab) {
            setSelectedTab(tab);
            setPage(1);
            setSearch('');
        }
    };

    const loadMore = () => {
        if (!isAllFetching && allData && allData.length >= page * limit) {
            setPage(prev => prev + 1);
        }
    };

    const renderFooter = () => {
        if (!isAllFetching || page === 1) return null;
        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={themeColor.secondery} />
            </View>
        );
    };






    const filteredData = useMemo(() => {
        return Array.isArray(allData) ? allData.map(item => {
            const homeScore = item.runs?.find((r: any) => r.team_id == item.homeTeam.id);
            const awayScore = item.runs?.find((r: any) => r.team_id == item.awayTeam.id);

            const liveScore = item.liveScore;

            // If liveScore is available, use it as priority
            const homeTeamScore = liveScore?.homeTeam ? `${liveScore.homeTeam.score || 0}/${liveScore.homeTeam.wickets || 0}` : (homeScore ? `${homeScore.score || 0}/${homeScore.wickets || 0}` : (selectedTab === 'UPCOMING' ? '' : '0/0'));
            const homeTeamOvers = liveScore?.homeTeam ? `(${liveScore.homeTeam.overs || 0})` : (homeScore ? `(${homeScore.overs || 0})` : (selectedTab === 'UPCOMING' ? '' : '(0)'));
            const awayTeamScore = liveScore?.awayTeam ? `${liveScore.awayTeam.score || 0}/${liveScore.awayTeam.wickets || 0}` : (awayScore ? `${awayScore.score || 0}/${awayScore.wickets || 0}` : (selectedTab === 'UPCOMING' ? '' : '0/0'));
            const awayTeamOvers = liveScore?.awayTeam ? `(${liveScore.awayTeam.overs || 0})` : (awayScore ? `(${awayScore.overs || 0})` : (selectedTab === 'UPCOMING' ? '' : '(0)'));
            const itemStatus = (item.status || selectedTab).toUpperCase();
            const normalizedStatus = itemStatus === 'SCHEDULED' ? 'UPCOMING' : (itemStatus === 'COMPLETED' ? 'PREVIOUS' : itemStatus);
            const isFuture = moment(item.startTime).isAfter(moment()) && normalizedStatus === 'UPCOMING';


            return {
                id: item.id,
                status: normalizedStatus,
                statusReason: item.statusReason,
                teamA: {
                    id: item.homeTeam.id,
                    name: item.homeTeam.name,
                    shortName: item.homeTeam.shortName,
                    logo: { uri: item.homeTeam.logoUrl },
                    score: homeTeamScore,
                    overs: homeTeamOvers,
                },
                teamB: {
                    id: item.awayTeam.id,
                    name: item.awayTeam.name,
                    shortName: item.awayTeam.shortName,
                    logo: { uri: item.awayTeam.logoUrl },
                    score: awayTeamScore,
                    overs: awayTeamOvers,
                },
                matchTitle: item.leagueName,
                timer: item.startTime,
                showTimer: isFuture,
                reminderEnabled: item.reminderEnabled,
                myParticipation: item.myParticipation,
                activeSponsor: item.activeSponsor,
            };
        }) : [];
    }, [selectedTab, allData]);


    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <MainHeader
                onSearchPress={() => navigate('SearchScreen')}
                onNotificationPress={() => navigate('NotificationScreen')}
                title="Game Room"
                showLeft={false}
                showSearch={false}
            />
            <View style={styles.tabContainer}>
                <GameRoomTab
                    tabs={['PREVIOUS', 'ONGOING', 'UPCOMING']}
                    selectedTab={selectedTab}
                    onSelectTab={handleTabChange}
                />
            </View>

            {(selectedTab === 'PREVIOUS' || selectedTab === 'UPCOMING') && (
                <View style={styles.searchSection}>
                    <CustomTextInput
                        placeholder={`Search ${selectedTab.toLowerCase()} matches...`}
                        value={search}
                        onChangeText={setSearch}
                        mode="search"
                        containerStyle={styles.searchInputContainer}
                    />
                </View>
            )}

            {isDataLoading && (!allData || allData.length === 0) ? (
                <View style={{ flex: 1 }}>
                    <GameRoomSkeleton />
                </View>
            ) : (
                <FlatList
                    data={filteredData}
                    renderItem={({ item }) => (
                        <GameRoomCard item={item} />
                    )}
                    keyExtractor={item => item.id.toString()}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    refreshControl={
                        <RefreshControl
                            refreshing={isAllFetching && page === 1}
                            onRefresh={() => {
                                setPage(1);
                            }}
                            colors={[themeColor.secondery]}
                            tintColor={themeColor.secondery}
                        />
                    }
                    ListEmptyComponent={
                        !isDataLoading ? (
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>
                                    {selectedTab === 'ONGOING'
                                        ? 'No ongoing matches at the moment'
                                        : 'No matches found'}
                                </Text>
                                {selectedTab === 'ONGOING' && (
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        style={styles.feedButton}
                                        onPress={() => navigate('FeedScreen')}
                                    >
                                        <Text style={styles.feedButtonText}>
                                            Continue your chat in general feed
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        ) : null
                    }
                />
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
        tabContainer: {
            paddingHorizontal: s(20),
        },
        searchSection: {
            paddingHorizontal: s(20),
            marginTop: vs(10),
        },
        searchInputContainer: {
            height: vs(40),
            borderRadius: s(12),
            backgroundColor: themeColor.primary,
            borderWidth: 1,
            borderColor: themeColor.lightBlack,
        },
        listContent: {
            paddingBottom: vs(60),
            paddingTop: vs(10),
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: vs(100),
            paddingHorizontal: s(40),
        },
        emptyText: {
            color: themeColor.text,
            fontSize: ms(16),
            textAlign: 'center',
            fontFamily: fontFamily.mediumfont,
            marginBottom: vs(20),
        },
        footerLoader: {
            paddingVertical: vs(20),
            alignItems: 'center',
            justifyContent: 'center',
        },
        feedButton: {
            backgroundColor: themeColor.secondery,
            paddingHorizontal: s(20),
            paddingVertical: vs(12),
            borderRadius: s(25),
            shadowColor: themeColor.secondery,
            shadowOffset: { width: s(0), height: vs(4) },
            shadowOpacity: 0.3,
            shadowRadius: s(5),
            elevation: 5,
        },
        feedButtonText: {
            color: '#FFFFFF',
            fontSize: ms(14),
            fontFamily: fontFamily.boldfont,
            textAlign: 'center',
        },
    });


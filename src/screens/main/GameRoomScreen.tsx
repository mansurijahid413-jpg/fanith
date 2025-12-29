import { ScrollView, StyleSheet, Text, View, FlatList } from 'react-native';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import GameRoomTab from '@/components/layout/gameRoomComponent/GameRoomTab';
import GameRoomCard from '@/components/layout/gameRoomComponent/GameRoomCard';
import { gameRoomData } from '@/utils/content.utils';
import { useGetAllMatchesQuery, useGetLiveMatchesQuery, useGetUpcomingMatchesQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';

import GameRoomSkeleton from '@/components/skelotens/GameRoomSkeleton';

export default function GameRoomScreen() {
    const { themeColor, isDarkTheme } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [selectedTab, setSelectedTab] = useState('ONGOING');
    const { data: liveData, isLoading: isLiveLoading, isFetching: isLiveFetching } = useGetLiveMatchesQuery();
    const { data: upcomingData, isLoading: isUpcomingLoading, isFetching: isUpcomingFetching } = useGetUpcomingMatchesQuery('5');
    const { data: allData, isLoading: isAllLoading, isFetching: isAllFetching } = useGetAllMatchesQuery();

    console.log("AllDtata =--->", allData);
    console.log("upcomingData=>", upcomingData);




    const isDataLoading = useMemo(() => {
        if (selectedTab === 'ONGOING') return isLiveLoading || isLiveFetching;
        if (selectedTab === 'UPCOMING') return isUpcomingLoading || isUpcomingFetching;
        return false;
    }, [selectedTab, isLiveLoading, isLiveFetching, isUpcomingLoading, isUpcomingFetching]);

    const filteredData = useMemo(() => {
        if (selectedTab === 'ONGOING') {
            return Array.isArray(allData) ? allData.map(item => ({
                id: item.id,
                status: 'ONGOING',
                teamA: {
                    id: item.homeTeam.id,
                    name: item.homeTeam.name,
                    shortName: item.homeTeam.shortName,
                    logo: { uri: item.homeTeam.logoUrl },
                    score: item.runs?.find((r: any) => r.team_id == item.homeTeam.id)?.score ? `${item.runs.find((r: any) => r.team_id == item.homeTeam.id).score}/${item.runs.find((r: any) => r.team_id == item.homeTeam.id).wickets}` : '0/0',
                    overs: item.runs?.find((r: any) => r.team_id == item.homeTeam.id)?.overs ? `(${item.runs.find((r: any) => r.team_id == item.homeTeam.id).overs})` : '(0)',
                },
                teamB: {
                    id: item.awayTeam.id,
                    name: item.awayTeam.name,
                    shortName: item.awayTeam.shortName,
                    logo: { uri: item.awayTeam.logoUrl },
                    score: item.runs?.find((r: any) => r.team_id == item.awayTeam.id)?.score ? `${item.runs.find((r: any) => r.team_id == item.awayTeam.id).score}/${item.runs.find((r: any) => r.team_id == item.awayTeam.id).wickets}` : '0/0',
                    overs: item.runs?.find((r: any) => r.team_id == item.awayTeam.id)?.overs ? `(${item.runs.find((r: any) => r.team_id == item.awayTeam.id).overs})` : '(0)',
                },
                matchTitle: item.leagueName,
                timer: item.startTime,
            })) : [];
        } else if (selectedTab === 'UPCOMING') {
            return Array.isArray(upcomingData) ? upcomingData.map(item => ({
                id: item.id,
                status: 'UPCOMING',
                teamA: {
                    id: item.homeTeam.id,
                    name: item.homeTeam.name,
                    shortName: item.homeTeam.shortName,
                    logo: { uri: item.homeTeam.logoUrl },
                    score: '',
                    overs: '',
                },
                teamB: {
                    id: item.awayTeam.id,
                    name: item.awayTeam.name,
                    shortName: item.awayTeam.shortName,
                    logo: { uri: item.awayTeam.logoUrl },
                    score: '',
                    overs: '',
                },
                matchTitle: item.leagueName,
                timer: item.startTime,
            })) : [];
        }
        return [];
    }, [selectedTab, allData, upcomingData]);

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title="Game Room" showBackIcon titleStyle={{ textAlign: 'left' }} titleColor={themeColor.text} />

            <View style={styles.tabContainer}>
                <GameRoomTab
                    tabs={['PREVIOUS', 'ONGOING', 'UPCOMING']}
                    selectedTab={selectedTab}
                    onSelectTab={setSelectedTab}
                />
            </View>

            {isDataLoading && filteredData.length === 0 ? (
                <View style={{ flex: 1 }}>
                    <GameRoomSkeleton />
                </View>
            ) : (
                <FlatList
                    data={filteredData}
                    renderItem={({ item }) => <GameRoomCard item={item} />}
                    keyExtractor={item => item.id.toString()}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        !isDataLoading ? (
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 }}>
                                <Text style={{ color: themeColor.text }}>No matches found</Text>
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
            paddingHorizontal: 20,
        },
        listContent: {
            paddingBottom: 60,
        },
    });

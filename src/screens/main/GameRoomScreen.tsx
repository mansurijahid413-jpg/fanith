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
import { useGetLiveMatchesQuery, useGetUpcomingMatchesQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';

export default function GameRoomScreen() {
    const { themeColor, isDarkTheme } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [selectedTab, setSelectedTab] = useState('ONGOING');
    const { data: liveData, isLoading: isLiveLoading } = useGetLiveMatchesQuery();
    const { data: upcomingData, isLoading: isUpcomingLoading } = useGetUpcomingMatchesQuery('5');
    console.log("liveData", liveData);
    console.log("upcomingData", upcomingData);


    const filteredData = useMemo(() => {
        if (selectedTab === 'ONGOING') {
            return Array.isArray(liveData) ? liveData.map(item => ({
                id: item.id,
                status: 'ONGOING',
                teamA: {
                    name: item.homeTeam.name,
                    shortName: item.homeTeam.shortName,
                    logo: { uri: item.homeTeam.logoUrl },
                    score: item.runs?.find((r: any) => r.team_id == item.homeTeam.id)?.score ? `${item.runs.find((r: any) => r.team_id == item.homeTeam.id).score}/${item.runs.find((r: any) => r.team_id == item.homeTeam.id).wickets}` : '0/0',
                    overs: item.runs?.find((r: any) => r.team_id == item.homeTeam.id)?.overs ? `(${item.runs.find((r: any) => r.team_id == item.homeTeam.id).overs})` : '(0)',
                },
                teamB: {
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
                    name: item.homeTeam.name,
                    shortName: item.homeTeam.shortName,
                    logo: { uri: item.homeTeam.logoUrl },
                    score: '',
                    overs: '',
                },
                teamB: {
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
    }, [selectedTab, liveData, upcomingData]);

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

            <FlatList
                data={filteredData}
                renderItem={({ item }) => <GameRoomCard item={item} />}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    !isLiveLoading && !isUpcomingLoading ? (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 }}>
                            <Text style={{ color: themeColor.text }}>No matches found</Text>
                        </View>
                    ) : null
                }
            />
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

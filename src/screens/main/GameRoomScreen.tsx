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

export default function GameRoomScreen() {
    const { themeColor, isDarkTheme } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [selectedTab, setSelectedTab] = useState('ONGOING');

    const filteredData = useMemo(() => {
        return gameRoomData.filter(item => item.status === selectedTab);
    }, [selectedTab]);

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
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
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
            marginBottom: 10,
        },
        listContent: {
            paddingBottom: 60,
        },
    });

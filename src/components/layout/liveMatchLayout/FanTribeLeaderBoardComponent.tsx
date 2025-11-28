import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import FanTribeLeaderBoardCard from './FanTribeLeaderBoardCard';
import { fanTribeLeaderBoardData } from '@/utils/content.utils';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';

const FanTribeLeaderBoardComponent = () => {
    const { themeColor } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <Text style={styles.title}>IPL Fan Tribe Leaderboard</Text>
            </View>

            <FlatList
                data={fanTribeLeaderBoardData}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => <FanTribeLeaderBoardCard item={item} />}
                keyExtractor={item => item.id}
            />
        </View>
    );
};

export default FanTribeLeaderBoardComponent;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            marginVertical: 16,
        },
        headerRow: {
            paddingHorizontal: 16,
            marginBottom: 12,
        },
        title: {
            fontSize: 20,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
            fontWeight: '600',
        },
        listContent: {
            paddingHorizontal: 16,
        },
    });

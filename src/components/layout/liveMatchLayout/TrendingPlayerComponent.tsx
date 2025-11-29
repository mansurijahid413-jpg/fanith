import { StyleSheet, Text, View, FlatList } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { trendingPlayerData } from '@/utils/content.utils';
import TrendingPlayerCard from './TrendingPlayerCard';

const TrendingPlayerComponent = () => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Trending Players</Text>
            <FlatList
                data={trendingPlayerData}
                renderItem={({ item }) => <TrendingPlayerCard item={item} />}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </View>
    )
}

export default TrendingPlayerComponent

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            marginTop: 15,
            marginBottom: 30,
            width: '100%',
        },
        title: {
            fontSize: 18,
            fontWeight: 'bold',
            color: themeColor.text,
            marginBottom: 12,
            paddingHorizontal: 16,
        },
        listContent: {
            paddingHorizontal: 16,
            // width: '100%',
        },
    })

import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import MatchCard from './MatchCard';
import { matches } from '@/utils/content.utils';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';

const LiveMatches = () => {
    const { themeColor, isDarkTheme } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <Text style={styles.title}>Live Match</Text>
                <Text style={styles.seeAll}>See all</Text>
            </View>

            <FlatList
                data={matches}
                horizontal
                pagingEnabled
                snapToAlignment="center"
                decelerationRate="fast"
                onScroll={e => {
                    const index = Math.round(
                        e.nativeEvent.contentOffset.x / (width - 50 + 20),
                    );
                    setActiveIndex(index);
                }}
                scrollEventThrottle={16}
                contentContainerStyle={{ paddingHorizontal: 10 }}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => <MatchCard {...item} />}
                keyExtractor={item => item.id}
                snapToInterval={width - 50 + 20}
            />
            <View style={styles.dotContainer}>
                {matches.map((_, i) => (
                    <View
                        key={i}
                        style={[
                            styles.dot,
                            i === activeIndex && styles.activeDot
                        ]}
                    />
                ))}
            </View>

        </View>
    );
};

export default LiveMatches;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            marginTop: 20,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 12,
            paddingHorizontal: 16,
        },
        title: {
            fontSize: 16,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
        },
        seeAll: {
            color: themeColor.secondery,
            fontFamily: fontFamily.semifont,
            fontSize: 12,
        },
        dotContainer: {
            flexDirection: 'row',
            alignSelf: 'center',
            marginTop: 10,
            marginBottom: 5,
        },
        dot: {
            width: 8,
            height: 8,
            borderRadius: 10,
            backgroundColor: '#D1D8DD',
            marginHorizontal: 4,
            opacity: 0.5,
        },
        activeDot: {
            width: 18,
            height: 8,
            borderRadius: 6,
            backgroundColor: themeColor.secondery,
            opacity: 1,
        },

    });

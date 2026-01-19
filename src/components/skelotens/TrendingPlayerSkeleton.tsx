import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { width } from '@/utils/helper.utils';

const TrendingPlayerSkeleton = () => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
                highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
            >
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.listContent}>
                    {[1].map((_, index) => (
                        <View key={index} style={styles.card}>
                            <View style={styles.headerRow}>
                                <View style={styles.playerInfo}>
                                    <View style={styles.image} />
                                    <View>
                                        <View style={styles.name} />
                                        <View style={styles.team} />
                                    </View>
                                </View>
                            </View>
                            <View style={styles.statsRow}>
                                <View style={styles.statItem} />
                                <View style={styles.statItem} />
                                <View style={styles.statItem} />
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </SkeletonPlaceholder>
        </View>
    );
};

export default TrendingPlayerSkeleton;

const styles = StyleSheet.create({
    container: {
        marginTop: 15,
        marginBottom: 30,
    },
    listContent: {
        paddingHorizontal: 16,
    },
    card: {
        width: width - 60,
        height: 110,
        borderRadius: 14,
        marginRight: 5,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    headerRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    playerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    image: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 12,
    },
    name: {
        width: 120,
        height: 16,
        borderRadius: 4,
        marginBottom: 6,
    },
    team: {
        width: 80,
        height: 14,
        borderRadius: 4,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 6,
    },
    statItem: {
        width: 60,
        height: 30,
        borderRadius: 4,
    },
});

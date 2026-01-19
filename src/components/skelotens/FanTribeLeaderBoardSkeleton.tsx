import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const FanTribeLeaderBoardSkeleton = () => {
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
                                <View style={styles.logo} />
                                <View style={styles.teamName} />
                            </View>
                            <View style={styles.pointsRow}>
                                <View style={styles.label} />
                                <View style={styles.value} />
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </SkeletonPlaceholder>
        </View>
    );
};

export default FanTribeLeaderBoardSkeleton;

const styles = StyleSheet.create({
    container: {
        marginVertical: 16,
    },
    listContent: {
        paddingHorizontal: 16,
    },
    card: {
        width: 160,
        height: 90,
        borderRadius: 12,
        marginRight: 12,
        padding: 10,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    logo: {
        width: 25,
        height: 25,
        borderRadius: 12.5,
        marginRight: 6,
    },
    teamName: {
        width: 80,
        height: 14,
        borderRadius: 4,
    },
    pointsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    label: {
        width: 70,
        height: 10,
        borderRadius: 4,
    },
    value: {
        width: 30,
        height: 16,
        borderRadius: 4,
    }
});

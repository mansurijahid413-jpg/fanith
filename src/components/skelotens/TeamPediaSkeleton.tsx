import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const TeamPediaSkeleton = () => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <SkeletonPlaceholder
                backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
                highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
            >
                <View style={styles.paddingContainer}>
                    {/* Title Section */}
                    <View style={styles.headerContainer}>
                        <View style={styles.titlePlaceholder} />
                        <View style={styles.iconPlaceholder} />
                    </View>

                    {/* Table Header */}
                    <View style={styles.tableHeaderRow}>
                        <View style={styles.headerCol} />
                        <View style={[styles.headerCol, { flex: 1.5 }]} />
                        <View style={styles.headerCol} />
                        <View style={styles.headerCol} />
                        <View style={styles.headerCol} />
                        <View style={styles.headerCol} />
                        <View style={styles.headerCol} />
                    </View>

                    {/* Table Rows */}
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((_, index) => (
                        <View key={index} style={styles.rowContainer}>
                            {/* SR */}
                            <View style={styles.srCol} />

                            {/* Team */}
                            <View style={styles.teamCol}>
                                <View style={styles.logoCircle} />
                                <View style={styles.teamNameCode} />
                            </View>

                            {/* Stats */}
                            <View style={styles.statCol} />
                            <View style={styles.statCol} />
                            <View style={styles.statCol} />
                            <View style={styles.statCol} />

                            {/* Points */}
                            <View style={styles.ptsCol} />
                        </View>
                    ))}
                </View>
            </SkeletonPlaceholder>
        </ScrollView>
    );
};

export default TeamPediaSkeleton;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    paddingContainer: {
        paddingHorizontal: 16,
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 15,
        gap: 10,
    },
    titlePlaceholder: {
        width: 180,
        height: 24,
        borderRadius: 4,
    },
    iconPlaceholder: {
        width: 24,
        height: 24,
        borderRadius: 12,
    },
    tableHeaderRow: {
        flexDirection: 'row',
        paddingVertical: 10,
        paddingHorizontal: 4,
        marginBottom: 10,
    },
    headerCol: {
        flex: 1,
        height: 14,
        marginHorizontal: 4,
        borderRadius: 3,
    },
    rowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginBottom: 12,
        height: 62,
    },
    srCol: {
        width: 28,
        height: 14,
        borderRadius: 3,
    },
    teamCol: {
        flex: 1.6,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    logoCircle: {
        width: 30,
        height: 30,
        borderRadius: 15,
    },
    teamNameCode: {
        width: 40,
        height: 14,
        borderRadius: 3,
    },
    statCol: {
        flex: 1,
        height: 14,
        marginHorizontal: 4,
        borderRadius: 3,
    },
    ptsCol: {
        flex: 1,
        height: 14,
        marginHorizontal: 4,
        borderRadius: 3,
    },
});

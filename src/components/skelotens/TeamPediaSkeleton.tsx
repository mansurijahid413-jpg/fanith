import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ms, s, vs } from '@/utils/responsive.utils';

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
        paddingHorizontal: s(16),
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: vs(15),
        gap: s(10),
    },
    titlePlaceholder: {
        width: s(180),
        height: vs(24),
        borderRadius: s(4),
    },
    iconPlaceholder: {
        width: s(24),
        height: s(24),
        borderRadius: s(12),
    },
    tableHeaderRow: {
        flexDirection: 'row',
        paddingVertical: vs(10),
        paddingHorizontal: s(4),
        marginBottom: vs(10),
    },
    headerCol: {
        flex: 1,
        height: vs(14),
        marginHorizontal: s(4),
        borderRadius: s(3),
    },
    rowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: vs(16),
        paddingHorizontal: s(12),
        borderRadius: s(12),
        marginBottom: vs(12),
        height: vs(62),
    },
    srCol: {
        width: s(28),
        height: vs(14),
        borderRadius: s(3),
    },
    teamCol: {
        flex: 1.6,
        flexDirection: 'row',
        alignItems: 'center',
        gap: s(8),
    },
    logoCircle: {
        width: s(30),
        height: s(30),
        borderRadius: s(15),
    },
    teamNameCode: {
        width: s(40),
        height: vs(14),
        borderRadius: s(3),
    },
    statCol: {
        flex: 1,
        height: vs(14),
        marginHorizontal: s(4),
        borderRadius: s(3),
    },
    ptsCol: {
        flex: 1,
        height: vs(14),
        marginHorizontal: s(4),
        borderRadius: s(3),
    },
});


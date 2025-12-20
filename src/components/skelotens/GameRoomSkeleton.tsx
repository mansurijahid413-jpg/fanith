import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const GameRoomSkeleton = () => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <SkeletonPlaceholder
                backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
                highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
            >
                <View style={{ alignItems: 'center', paddingBottom: 100 }}>
                    {[1, 2, 3].map((_, index) => (
                        <View key={index} style={styles.cardContainer}>
                            {/* Header placeholder */}
                            <View style={styles.header}>
                                <View style={styles.matchTitlePlaceholder} />
                            </View>

                            {/* Teams row placeholder */}
                            <View style={styles.teamsContainer}>
                                <View style={styles.teamSection}>
                                    <View style={styles.logoCircle} />
                                    <View style={styles.teamNamePlaceholder} />
                                    <View style={styles.scorePlaceholder} />
                                </View>

                                <View style={styles.vsSection}>
                                    <View style={styles.vsBadge} />
                                </View>

                                <View style={styles.teamSection}>
                                    <View style={styles.logoCircle} />
                                    <View style={styles.teamNamePlaceholder} />
                                    <View style={styles.scorePlaceholder} />
                                </View>
                            </View>

                            {/* Divider placeholder */}
                            <View style={styles.dividerPlaceholder} />

                            {/* Button placeholder */}
                            <View style={styles.buttonPlaceholder} />
                        </View>
                    ))}
                </View>
            </SkeletonPlaceholder>
        </ScrollView>
    );
};

export default GameRoomSkeleton;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    cardContainer: {
        width: 323,
        height: 248,
        borderRadius: 20,
        marginVertical: 10,
        padding: 15,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    header: {
        alignItems: 'center',
        width: '100%',
    },
    matchTitlePlaceholder: {
        width: 100,
        height: 14,
        borderRadius: 4,
    },
    teamsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        marginTop: 10,
    },
    teamSection: {
        alignItems: 'center',
        width: '30%',
    },
    logoCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginBottom: 8,
    },
    teamNamePlaceholder: {
        width: 60,
        height: 12,
        borderRadius: 3,
        marginBottom: 5,
    },
    scorePlaceholder: {
        width: 40,
        height: 14,
        borderRadius: 3,
    },
    vsSection: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    vsBadge: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    dividerPlaceholder: {
        width: '80%',
        height: 2,
        borderRadius: 1,
        marginVertical: 10,
    },
    buttonPlaceholder: {
        width: '100%',
        height: 45,
        borderRadius: 12,
    },
});

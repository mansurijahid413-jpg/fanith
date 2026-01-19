import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const TopFanithSkeleton = () => {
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
                            <View style={styles.image} />
                            <View style={styles.name} />
                            <View style={styles.points} />
                        </View>
                    ))}
                </ScrollView>
            </SkeletonPlaceholder>
        </View>
    );
};

export default TopFanithSkeleton;

const styles = StyleSheet.create({
    container: {
        marginVertical: 15,
    },
    listContent: {
        paddingHorizontal: 16,
    },
    card: {
        alignItems: 'center',
        marginRight: 20,
    },
    image: {
        width: 80,
        height: 80,
        borderRadius: 40,
        marginBottom: 10,
    },
    name: {
        width: 60,
        height: 14,
        borderRadius: 4,
        marginBottom: 5,
    },
    points: {
        width: 40,
        height: 12,
        borderRadius: 4,
    },
});

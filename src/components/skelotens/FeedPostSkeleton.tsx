import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { width } from '@/utils/helper.utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface FeedPostSkeletonProps {
    cardHeight?: number;
}

const FeedPostSkeleton = ({ cardHeight }: FeedPostSkeletonProps) => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const skeletonHeight = cardHeight && cardHeight > 0 ? cardHeight : 600;

    return (
        <View style={[styles.container, { height: skeletonHeight }]}>
            <SkeletonPlaceholder
                backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
                highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
            >
                <View style={{ flex: 1 }}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.avatar} />
                        <View style={styles.userInfo}>
                            <View style={styles.userName} />
                            <View style={styles.handle} />
                        </View>
                        <View style={styles.typeBadge} />
                    </View>

                    {/* Content */}
                    <View style={styles.contentContainer}>
                        <View style={styles.textLine} />
                        <View style={[styles.textLine, { width: '80%', }]} />
                    </View>

                    {/* Media */}
                    <View style={styles.mediaPlaceholder} />

                    {/* Stats */}
                    <View style={styles.statsContainer}>
                        <View style={styles.statItem} />
                        <View style={styles.statItem} />
                        <View style={styles.statItem} />
                        <View style={styles.statItem} />
                    </View>
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};

export default FeedPostSkeleton;

const styles = StyleSheet.create({
    container: {
        width: width,
        padding: 12,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    userInfo: {
        flex: 1,
        marginLeft: 10,
    },
    userName: {
        width: 120,
        height: 14,
        borderRadius: 4,
        marginBottom: 6,
    },
    handle: {
        width: 80,
        height: 12,
        borderRadius: 4,
    },
    typeBadge: {
        width: 60,
        height: 20,
        borderRadius: 12,
    },
    contentContainer: {
        marginBottom: 12,
    },
    textLine: {
        width: '100%',
        height: 14,
        borderRadius: 4,
        marginBottom: 6,
        marginTop: 20
    },
    mediaPlaceholder: {
        width: '100%',
        height: 400,
        borderRadius: 10,
        marginBottom: 12,
        marginTop: 30
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 'auto',
        paddingTop: 12,
    },
    statItem: {
        width: 40,
        height: 20,
        borderRadius: 4,
    },
});

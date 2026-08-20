import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { width } from '@/utils/helper.utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface FeedPostSkeletonProps {
    showMedia?: boolean;
}

const FeedPostSkeleton = ({ showMedia = true }: FeedPostSkeletonProps) => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
                highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
            >
                <View>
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
                        <View style={[styles.textLine, styles.shortTextLine]} />
                    </View>

                    {showMedia && <View style={styles.mediaPlaceholder} />}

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
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#0000001A',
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
        marginTop: 4,
    },
    shortTextLine: {
        width: '80%',
    },
    mediaPlaceholder: {
        width: '100%',
        height: (width - 24) * 9 / 16,
        borderRadius: 10,
        marginBottom: 12,
        marginTop: 12,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        paddingTop: 12,
    },
    statItem: {
        width: 40,
        height: 20,
        borderRadius: 4,
    },
});

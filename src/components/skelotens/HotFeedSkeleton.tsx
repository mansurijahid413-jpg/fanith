import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { width } from '@/utils/helper.utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const HotFeedSkeleton = () => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
                highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
            >
                <View style={styles.card}>
                    {/* Media Container */}
                    <View style={styles.mediaPlaceholder} />

                    {/* Content Container */}
                    <View style={styles.contentPlaceholder}>
                        <View>
                            <View style={styles.textLine} />
                            <View style={styles.textLine} />
                            <View style={styles.textLine} />
                            <View style={[styles.textLine, { width: '80%', marginTop: 6 }]} />
                            <View style={[styles.textLine, { width: '60%', marginTop: 6 }]} />
                        </View>

                        <View style={styles.userRow}>
                            <View style={styles.avatar} />
                            <View>
                                <View style={styles.userName} />
                                <View style={styles.userHandle} />
                            </View>
                        </View>
                    </View>
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};

export default HotFeedSkeleton;

const styles = StyleSheet.create({
    container: {
        width: width,
        alignItems: 'center',
        marginVertical: 5,
    },
    card: {
        flexDirection: 'row',
        width: width * 0.9,
        height: 140,
        borderRadius: 16,
    },
    mediaPlaceholder: {
        width: '45%',
        height: '100%',
    },
    contentPlaceholder: {
        width: '55%',
        padding: 12,
        justifyContent: 'space-between',
    },
    textLine: {
        width: '100%',
        height: 14,
        borderRadius: 4,
        marginBottom: 6
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: 10,
    },
    userName: {
        width: 80,
        height: 12,
        borderRadius: 4,
    },
    userHandle: {
        width: 50,
        height: 10,
        borderRadius: 4,
        marginTop: 4,
    },
});

import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { width } from '@/utils/helper.utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const ProfileDetailSkeleton = () => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <SkeletonPlaceholder
                backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
                highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
            >
                <View>
                    {/* Banner */}
                    <View style={styles.banner} />

                    {/* Profile Image Wrapper */}
                    <View style={styles.profileImageContainer}>
                        <View style={styles.profileImage} />
                    </View>

                    {/* Content */}
                    <View style={styles.contentContainer}>
                        {/* Name */}
                        <View style={styles.name} />

                        {/* Stats Row */}
                        <View style={styles.statsRow}>
                            <View style={styles.statItem} />
                            <View style={styles.statItem} />
                            <View style={styles.statItem} />
                        </View>

                        {/* Buttons Row */}
                        <View style={styles.buttonRow}>
                            <View style={styles.button} />
                            <View style={styles.button} />
                        </View>
                    </View>

                    {/* Feed Tabs Skeleton */}
                    <View style={styles.tabsContainer}>
                        <View style={styles.tab} />
                        <View style={styles.tab} />
                        <View style={styles.tab} />
                    </View>

                    {/* Feed Posts Skeleton */}
                    {[1, 2, 3].map((item) => (
                        <View key={item} style={styles.postCard}>
                            <View style={styles.postHeader}>
                                <View style={styles.postAvatar} />
                                <View>
                                    <View style={styles.postName} />
                                    <View style={styles.postHandle} />
                                </View>
                            </View>
                            <View style={styles.postContent} />
                            <View style={styles.postMedia} />
                        </View>
                    ))}
                </View>
            </SkeletonPlaceholder>
        </ScrollView>
    );
};

export default ProfileDetailSkeleton;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // backgroundColor: '#000', // This will be handled by Parent Container
    },
    banner: {
        width: width,
        height: 120,
    },
    profileImageContainer: {
        alignItems: 'center',
        marginTop: -50,
    },
    profileImage: {
        width: 90,
        height: 90,
        borderRadius: 45,
        borderWidth: 4,
        borderColor: '#000', // Mock border
    },
    contentContainer: {
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 10,
    },
    name: {
        width: 150,
        height: 24,
        borderRadius: 4,
        marginBottom: 15,
    },
    statsRow: {
        flexDirection: 'row',
        width: width - 40,
        height: 60,
        borderRadius: 14,
        marginBottom: 15,
    },
    statItem: {
        flex: 1,
        marginHorizontal: 10,
    },
    buttonRow: {
        flexDirection: 'row',
        width: width - 40,
        height: 44,
        gap: 10,
        marginBottom: 20,
    },
    button: {
        flex: 1,
        borderRadius: 10,
    },
    tabsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    tab: {
        width: 80,
        height: 20,
        borderRadius: 4,
    },
    postCard: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    postHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    postAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    postName: {
        width: 100,
        height: 14,
        borderRadius: 4,
        marginBottom: 6,
    },
    postHandle: {
        width: 60,
        height: 10,
        borderRadius: 4,
    },
    postContent: {
        width: '100%',
        height: 15,
        borderRadius: 4,
        marginBottom: 10,
    },
    postMedia: {
        width: '100%',
        height: 200,
        borderRadius: 12,
    },
});

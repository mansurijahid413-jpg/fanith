import {
    FlatList,
    StyleSheet,
    Text,
    View,
    Image,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { TFollowListStackProps } from '@/interface/navigation.type';
import StackHeader from '@/components/headers/StackHeader';
import { fontFamily } from '@/utils/fontIcon.utils';
import {
    useGetFollowersQuery,
    useGetFollowingQuery,
    useFollowUserMutation,
    useUnfollowUserMutation
} from '@/service/rtkQuery/endpoints/userEndpoints';
import { IMAGES } from '@/assets';
import CustomButton from '@/components/buttons/CustomButton';

const FollowListScreen = ({ route, navigation }: TFollowListStackProps) => {
    const { userId, initialTab, username } = route.params;
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const [activeTab, setActiveTab] = useState(initialTab || 0);

    const { data: followersData, isLoading: isFollowersLoading, refetch: refetchFollowers } = useGetFollowersQuery(userId);
    const { data: followingData, isLoading: isFollowingLoading, refetch: refetchFollowing } = useGetFollowingQuery(userId);

    const { user: currentUser } = useSelector((state: RootState) => state.AuthManager);
    const currentUserId = currentUser?.id;

    console.log('followersData', followersData);
    console.log('followingData', followingData);

    const [followUser] = useFollowUserMutation();
    const [unfollowUser] = useUnfollowUserMutation();

    const currentData = activeTab === 0 ? followersData?.data?.users : followingData?.data?.users;
    const isLoading = activeTab === 0 ? isFollowersLoading : isFollowingLoading;

    const handleFollowToggle = async (user: any) => {
        try {
            if (user.isFollowing) {
                await unfollowUser(user.id).unwrap();
            } else {
                await followUser(user.id).unwrap();
            }
            // Refetch both lists to keep synced
            refetchFollowers();
            refetchFollowing();
        } catch (error) {
            console.error('Follow toggle error:', error);
        }
    };

    const renderUserItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.userItem}
            onPress={() => navigation.navigate('OtherUserProfileDetail', { userId: item.id })}
            activeOpacity={0.7}
        >
            <Image
                source={item.profilePhoto ? { uri: item.profilePhoto } : IMAGES.normalUser}
                style={styles.profileImage}
            />
            <View style={styles.userInfo}>
                <Text style={styles.fullName}>{item.fullName || item.username}</Text>
                <Text style={styles.username}>@{item.username}</Text>
            </View>
            {/* Don't show follow button for current user if they are in the list */}
            {item.id !== currentUserId && (
                <CustomButton
                    title={item.isFollowing ? "Following" : item.followStatus === 'pending' ? 'Pending' : "Follow"}
                    onPress={() => handleFollowToggle(item)}
                    mainStyle={[styles.followButton, (item.isFollowing || item.followStatus === 'pending') && styles.followingButton]}
                    textStyle={[styles.followButtonText, (item.isFollowing || item.followStatus === 'pending') && styles.followingButtonText]}
                />
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaWrapper
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.container}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title={username || 'Profile'} titleColor={themeColor.text} />

            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 0 && styles.activeTab]}
                    onPress={() => setActiveTab(0)}
                >
                    <Text style={[styles.tabText, activeTab === 0 && styles.activeTabText]}>
                        Followers
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 1 && styles.activeTab]}
                    onPress={() => setActiveTab(1)}
                >
                    <Text style={[styles.tabText, activeTab === 1 && styles.activeTabText]}>
                        Following
                    </Text>
                </TouchableOpacity>
            </View>

            {isLoading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={themeColor.secondery} />
                </View>
            ) : (
                <FlatList
                    data={currentData}
                    renderItem={renderUserItem}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.centerContainer}>
                            <Text style={styles.emptyText}>
                                {activeTab === 0 ? 'No followers yet' : 'Not following anyone yet'}
                            </Text>
                        </View>
                    }
                />
            )}
        </SafeAreaWrapper>
    );
};

export default FollowListScreen;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        tabContainer: {
            flexDirection: 'row',
            borderBottomWidth: 1,
            borderBottomColor: themeColor.primaryLight,
        },
        tab: {
            flex: 1,
            paddingVertical: 15,
            alignItems: 'center',
            borderBottomWidth: 2,
            borderBottomColor: 'transparent',
        },
        activeTab: {
            borderBottomColor: themeColor.secondery,
        },
        tabText: {
            fontSize: 16,
            fontFamily: fontFamily.mediumfont,
            color: themeColor.lightBlack || '#888',
        },
        activeTabText: {
            color: themeColor.text,
        },
        listContent: {
            padding: 20,
        },
        userItem: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 20,
        },
        profileImage: {
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: themeColor.primaryLight,
        },
        userInfo: {
            flex: 1,
            marginLeft: 15,
        },
        fullName: {
            fontSize: 16,
            fontFamily: fontFamily.semifont,
            color: themeColor.text,
        },
        username: {
            fontSize: 14,
            fontFamily: fontFamily.normalfont,
            color: themeColor.lightBlack || '#888',
            marginTop: 2,
        },
        followButton: {
            width: 100,
            height: 35,
            borderRadius: 8,
            backgroundColor: themeColor.secondery,
            marginTop: 0,
        },
        followingButton: {
            backgroundColor: themeColor.primaryLight,
            borderWidth: 1,
            borderColor: themeColor.secondery,
        },
        followButtonText: {
            fontSize: 14,
            fontFamily: fontFamily.mediumfont,
            color: themeColor.white,
        },
        followingButtonText: {
            color: themeColor.secondery,
        },
        centerContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 50,
        },
        emptyText: {
            fontSize: 16,
            fontFamily: fontFamily.normalfont,
            color: themeColor.lightBlack || '#888',
        },
    });

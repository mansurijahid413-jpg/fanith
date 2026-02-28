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
    useGetAllFollowingQuery,
} from '@/service/rtkQuery/endpoints/userEndpoints';
import {
    useFollowEntityMutation,
    useUnfollowEntityMutation,
} from '@/service/rtkQuery/endpoints/commonENdpoints';
import { IMAGES } from '@/assets';
import CustomButton from '@/components/buttons/CustomButton';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const FollowListScreen = ({ route, navigation }: TFollowListStackProps) => {
    const { userId, initialTab, username } = route.params;
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const [activeTab, setActiveTab] = useState(initialTab || 0);

    const { data: followersData, isLoading: isFollowersLoading, refetch: refetchFollowers } = useGetFollowersQuery(userId);
    const { data: followingData, isLoading: isFollowingLoading, refetch: refetchFollowing } = useGetFollowingQuery(userId);
    const { data: allFollowingData, isLoading: isAllFollowingLoading, refetch: refetchAllFollowing } = useGetAllFollowingQuery();

    const { user: currentUser } = useSelector((state: RootState) => state.AuthManager);
    const currentUserId = currentUser?.id;

    console.log('followingData', followingData);
    console.log('allFollowingData', allFollowingData);
    console.log("userid======-->", userId);


    const [followEntity] = useFollowEntityMutation();
    const [unfollowEntity] = useUnfollowEntityMutation();

    const currentData = activeTab === 0
        ? (followersData?.data?.items || followersData?.data?.users)
        : (allFollowingData?.data?.items || followingData?.data?.users);
    const isLoading = activeTab === 0 ? isFollowersLoading : isFollowingLoading;


    const renderUserItem = ({ item }: { item: any }) => {
        const isPlayer = item.followableType === 'PLAYER';
        const isTeam = item.followableType === 'TEAM';
        const isUser = item.followableType === 'USER' || (!isPlayer && !isTeam);

        const handlePress = () => {
            if (isPlayer) {
                navigation.navigate('TeamPediaDetailScreen', { playerId: item.entityId });
            } else if (isTeam) {
                navigation.navigate('TeamPediaDetailScreen', { teamId: item.externalTeamId });
            } else {
                navigation.navigate('OtherUserProfileDetail', { userId: item.entityId || item.id });
            }
        };


        console.log("currentData--->", currentData);

        return (
            <TouchableOpacity
                style={styles.userItem}
                onPress={handlePress}
                activeOpacity={0.7}
            >
                <Image
                    source={(item.imageUrl || item.profilePhoto) ? { uri: item.imageUrl || item.profilePhoto } : IMAGES.normalUser}
                    style={styles.profileImage}
                />
                <View style={styles.userInfo}>
                    <Text style={styles.fullName}>{item.name || item.fullName || item.username}</Text>
                    {item.username ? (
                        <Text style={styles.username}>@{item.username}</Text>
                    ) : item.teamName ? (
                        <Text style={styles.username}>{item.teamName}</Text>
                    ) : (
                        item.followableType && <Text style={styles.username}>{item.followableType}</Text>
                    )}
                </View>
                {/* {item.entityId !== currentUserId && item.id !== currentUserId && (
                    <CustomButton
                        title={item.isFollowing ? "Following" : "Follow"}
                        onPress={() => handleFollowToggle(item)}
                        mainStyle={[styles.followButton, item.isFollowing && styles.followingButton]}
                        textStyle={[styles.followButtonText, item.isFollowing && styles.followingButtonText]}
                    />
                )} */}
            </TouchableOpacity>
        );
    };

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
            paddingVertical: vs(15),
            alignItems: 'center',
            borderBottomWidth: 2,
            borderBottomColor: 'transparent',
        },
        activeTab: {
            borderBottomColor: themeColor.secondery,
        },
        tabText: {
            fontSize: ms(16),
            fontFamily: fontFamily.mediumfont,
            color: themeColor.lightBlack || '#888',
        },
        activeTabText: {
            color: themeColor.text,
        },
        listContent: {
            padding: s(20),
        },
        userItem: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: vs(20),
        },
        profileImage: {
            width: s(50),
            height: vs(50),
            borderRadius: s(25),
            backgroundColor: themeColor.primaryLight,
        },
        userInfo: {
            flex: 1,
            marginLeft: 15,
        },
        fullName: {
            fontSize: ms(16),
            fontFamily: fontFamily.semifont,
            color: themeColor.text,
        },
        username: {
            fontSize: ms(14),
            fontFamily: fontFamily.normalfont,
            color: themeColor.lightBlack || '#888',
            marginTop: vs(2),
        },
        followButton: {
            width: s(100),
            height: vs(35),
            borderRadius: s(8),
            backgroundColor: themeColor.secondery,
            marginTop: vs(0),
        },
        followingButton: {
            backgroundColor: themeColor.primaryLight,
            borderWidth: 1,
            borderColor: themeColor.secondery,
        },
        followButtonText: {
            fontSize: ms(14),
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
            marginTop: vs(50),
        },
        emptyText: {
            fontSize: ms(16),
            fontFamily: fontFamily.normalfont,
            color: themeColor.lightBlack || '#888',
        },
    });

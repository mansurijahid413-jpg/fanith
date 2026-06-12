import {
    ScrollView,
    StyleSheet,
    Text,
    View,
    Animated,
    Image,
    TouchableOpacity,
    ImageBackground,
    BackHandler,
} from 'react-native';
import React, { memo, useState, useRef, useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { TOtherUserProfileDetailStackProps } from '@/interface/navigation.type';
import StackHeader from '@/components/headers/StackHeader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackArrow } from '@/assets/svg/AuthSvg';
import CustomButton from '@/components/buttons/CustomButton';
import { fontFamily } from '@/utils/fontIcon.utils';
import { useGetOtherUserProfileQuery, useFollowUserMutation, useUnfollowUserMutation, useBlockUserMutation, useUnblockUserMutation } from '@/service/rtkQuery/endpoints/userEndpoints';
import { useGetUserPostsQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import OtherUserProfileHeader from '@/components/headers/OtherUserProfileHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import ProfileFanithComponent from '@/components/layout/profileCopmponent/ProfileFanithComponent';
import ProfileFeedComponent from '@/components/layout/profileCopmponent/ProfileFeedComponent';
import { IMAGES } from '@/assets';
import CommentBottomSheet from '@/components/modals/CommentBottomSheet';
import LikesBottomSheet from '@/components/modals/LikesBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import ProfileDetailSkeleton from '@/components/skelotens/ProfileDetailSkeleton';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import { navigate } from '@/utils/navigation.utils';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { HeaderNavBackIcon } from '@/assets/svg/MainSvg';

const tabsArray = ['FANITH', 'BOARD', 'PEDIA'];
const STICKY_HEADER_THRESHOLD = 290;

/* ---------------- Sticky Header ---------------- */
const StickyHeader = memo(({ themeColor, navigation, styles, userData, onFollowPress, followLoading, opacity, isFromHome, translateY, pointerEvents }: any) => (
    <Animated.View
        style={[
            styles.stickyHeader,
            {
                opacity,
                transform: [{ translateY }]
            }
        ]}
        pointerEvents={pointerEvents}
    >
        <ImageBackground
            style={styles.stickyHeaderContent}
            source={userData?.coverPhoto ? { uri: userData.coverPhoto } : IMAGES.teamBackgroundImg}
        >
            <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: themeColor.primary, opacity: 0.9 }} />
            <View style={styles.stickyLeftSection}>
                {/* <TouchableOpacity
                    onPress={() => {
                        if (isFromHome) {
                            navigation.navigate('DrawerStack', {
                                screen: 'TabStack',
                                params: { screen: 'FanithScreen' }
                            } as any);
                        } else {
                            navigation.goBack();
                        }
                    }}
                    style={{ marginRight: 10 }}
                    activeOpacity={0.7}
                >
                    <BackArrow fill={themeColor.text} />
                </TouchableOpacity> */}
                <TouchableOpacity
                    onPress={() => {
                        if (isFromHome) {
                            navigation.navigate('DrawerStack', {
                                screen: 'TabStack',
                                params: { screen: 'FanithScreen' }
                            } as any);
                        } else {
                            navigation.goBack();
                        }
                    }}
                    style={{
                        justifyContent: 'center',
                        alignItems: 'flex-start',
                        marginRight: 8,
                        padding: 8,
                        borderWidth: 1,
                        borderRadius: 50,
                        borderColor: themeColor.secondery,
                    }}
                    activeOpacity={0.7}
                >
                    <HeaderNavBackIcon fill={themeColor.text} height={14} width={14} />

                </TouchableOpacity>

                <View style={(userData as any)?.overallBadgeImageUrl ? styles.stickyBadgeWrapper : styles.stickyProfileImageWrapper}>
                    {(userData as any)?.overallBadgeImageUrl ? (
                        <View style={styles.stickyBadgeContainer}>
                            <Image
                                source={{ uri: (userData as any).overallBadgeImageUrl }}
                                style={styles.stickyBadgeFrame}
                            />
                            <Image
                                source={userData?.profilePhoto ? { uri: userData.profilePhoto } : IMAGES.normalUser}
                                style={styles.stickyProfileImageInsideBadge}
                                resizeMode="cover"
                            />
                        </View>
                    ) : (
                        <Image
                            source={userData?.profilePhoto ? { uri: userData.profilePhoto } : IMAGES.normalUser}
                            style={styles.stickyProfileImage}
                            resizeMode="cover"
                        />
                    )}
                </View>

                <View style={styles.stickyNameWrapper}>
                    <View style={styles.stickyNameRow}>
                        {(userData as any)?.overallBadgeImageUrl && (
                            <Image
                                source={{ uri: (userData as any).overallBadgeImageUrl }}
                                style={styles.stickyNameBadge}
                            />
                        )}
                        <View>
                            <Text style={styles.stickyNameText} numberOfLines={1}>
                                {userData?.fullName || userData?.username}
                            </Text>
                            <Text style={styles.stickyUsernameText} numberOfLines={1}>
                                {userData?.followersCount || 0} Fans
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            <CustomButton
                title={userData?.followStatus === 'pending' ? 'Pending' : userData?.isFollowing ? "Following" : userData?.isFollowedBy ? "Follow back" : "Follow"}
                mainStyle={styles.stickyFollowButton}
                textStyle={styles.stickyFollowButtonText}
                onPress={onFollowPress}
                loading={followLoading}
            />
        </ImageBackground>
    </Animated.View >
));

StickyHeader.displayName = 'StickyHeader';

// Memoized Sticky Tabs Component
const StickyTabs = memo(
    ({ activeTab, setActiveTab, tabsArray, styles, opacity, translateY, pointerEvents }: any) => (
        <Animated.View
            style={[
                styles.stickyTabs,
                {
                    opacity,
                    transform: [{ translateY }]
                }
            ]}
            pointerEvents={pointerEvents}
        >
            <CustomTopTabs
                tabs={tabsArray}
                activeIndex={activeTab}
                onTabChange={setActiveTab}
            />
        </Animated.View>
    ),
);

StickyTabs.displayName = 'StickyTabs';

// Memoized Tab Content Component
const TabContent = memo(({ activeTab, themeColor, postsData, mentionedPostsData, onCommentPress, onGuestAction, isGuest, userId, isPostsLoading, isMentionedPostsLoading, onLikesCountPress, userName, selectedPostTypeFilter, selectedEventTag, onPostTypeFilterChange, onEventTagChange }: any) => {
    if (activeTab === 0) return <ProfileFanithComponent userId={userId} userName={userName} />;
    if (activeTab === 1) return <ProfileFeedComponent postsData={postsData} onCommentPress={onCommentPress} onGuestAction={onGuestAction} isGuest={isGuest} isLoading={isPostsLoading} onLikesCountPress={onLikesCountPress} selectedPostTypeFilter={selectedPostTypeFilter} selectedEventTag={selectedEventTag} onPostTypeFilterChange={onPostTypeFilterChange} onEventTagChange={onEventTagChange} />;
    if (activeTab === 2)
        return <ProfileFeedComponent postsData={mentionedPostsData} onCommentPress={onCommentPress} onGuestAction={onGuestAction} isGuest={isGuest} isLoading={isMentionedPostsLoading} onLikesCountPress={onLikesCountPress} selectedPostTypeFilter={selectedPostTypeFilter} selectedEventTag={selectedEventTag} onPostTypeFilterChange={onPostTypeFilterChange} onEventTagChange={onEventTagChange} />;
    return null;
});

TabContent.displayName = 'TabContent';

/* ---------------- Main Screen ---------------- */
const OtherUserProfileDetail = ({ route, navigation }: TOtherUserProfileDetailStackProps) => {
    const { userId, isFromHome } = route.params;
    const { data: userResponse } = useGetOtherUserProfileQuery(userId);

    const [selectedPostTypeFilter, setSelectedPostTypeFilter] = useState<any>('All Post');
    const [selectedEventTag, setSelectedEventTag] = useState<string | undefined>(undefined);
    const [selectedPostType, setSelectedPostType] = useState<string | undefined>(undefined);
    const [selectedFeedType, setSelectedFeedType] = useState<string | undefined>(undefined);

    const handlePostTypeFilterChange = useCallback((type: any) => {
        setSelectedPostTypeFilter(type);
        if (type === 'All Post') {
            setSelectedPostType(undefined);
            setSelectedFeedType(undefined);
        } else if (type === 'Memes') {
            setSelectedPostType('MEME');
            setSelectedFeedType('HOT');
        } else if (type === 'Polls') {
            setSelectedPostType('POLL');
            setSelectedFeedType(undefined);
        } else if (type === 'Trivia') {
            setSelectedPostType('TRIVIA');
            setSelectedFeedType(undefined);
        } else if (type === 'Trending') {
            setSelectedPostType(undefined);
            setSelectedFeedType('TRENDING');
        } else if (type === 'Stats') {
            setSelectedPostType('STATS');
            setSelectedFeedType(undefined);
        } else if (type === 'News') {
            setSelectedPostType('NEWS');
            setSelectedFeedType(undefined);
        } else if (type === 'Analysis') {
            setSelectedPostType('ANALYSIS');
            setSelectedFeedType(undefined);
        } else if (type === 'Images') {
            setSelectedPostType('IMAGES');
            setSelectedFeedType(undefined);
        } else if (type === 'Videos') {
            setSelectedPostType('VIDEOS');
            setSelectedFeedType(undefined);
        }
    }, []);

    const handleEventTagChange = useCallback((tag: string) => {
        setSelectedEventTag(tag === 'All Tag' ? undefined : tag);
    }, []);

    const { data: postsResponse, isLoading: isPostsLoading } = useGetUserPostsQuery({ authorId: userId, postType: selectedPostType, feedType: selectedFeedType, eventTag: selectedEventTag });
    const { data: mentionedPostsResponse, isLoading: isMentionedPostsLoading } = useGetUserPostsQuery({ authorId: userId, hasMentions: true, postType: selectedPostType, feedType: selectedFeedType, eventTag: selectedEventTag });
    const [followUser, { isLoading: isFollowingLoading }] = useFollowUserMutation();
    const [unfollowUser, { isLoading: isUnfollowingLoading }] = useUnfollowUserMutation();
    const [blockUser, { isLoading: isBlockingLoading }] = useBlockUserMutation();
    const [unblockUser, { isLoading: isUnblockingLoading }] = useUnblockUserMutation();
    const [showReportButton, setShowReportButton] = useState(false);

    const userData = userResponse?.data;
    const userPostsData = postsResponse?.data;
    const userMentionedPostsData = mentionedPostsResponse?.data;



    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { user: currentUser, isGuest } = useSelector((state: RootState) => state.AuthManager);
    const currentUserId = currentUser?.id;

    const insets = useSafeAreaInsets();
    const styles = useMemo(() => createStyle(themeColor, insets.top), [themeColor, insets.top]);

    const scrollY = useRef(new Animated.Value(0)).current;
    const [activeTab, setActiveTab] = useState(0);

    const stickyOpacity = useMemo(() => scrollY.interpolate({
        inputRange: [STICKY_HEADER_THRESHOLD - 20, STICKY_HEADER_THRESHOLD],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    }), [scrollY]);

    const stickyTranslateY = useMemo(() => scrollY.interpolate({
        inputRange: [STICKY_HEADER_THRESHOLD - 30, STICKY_HEADER_THRESHOLD - 20, STICKY_HEADER_THRESHOLD],
        outputRange: [-600, -20, 0],
        extrapolate: 'clamp',
    }), [scrollY]);

    const staticTabsOpacity = useMemo(() => scrollY.interpolate({
        inputRange: [STICKY_HEADER_THRESHOLD - 10, STICKY_HEADER_THRESHOLD],
        outputRange: [1, 0],
        extrapolate: 'clamp',
    }), [scrollY]);

    const handleScroll = useMemo(() => Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: true }
    ), [scrollY]);
    const [activePostId, setActivePostId] = useState<string | null>(null);
    const [selectedPostIdForLikes, setSelectedPostIdForLikes] = useState<string | null>(null);
    const commentSheetRef = useRef<BottomSheet>(null);
    const likesBottomSheetRef = useRef<BottomSheet>(null);
    const guestAuthSheetRef = useRef<BottomSheet>(null);

    // Hardware back handler
    React.useEffect(() => {
        const backAction = () => {
            if (isFromHome) {
                navigation.navigate('DrawerStack', {
                    screen: 'TabStack',
                    params: { screen: 'FanithScreen' }
                } as any);
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => backHandler.remove();
    }, [isFromHome, navigation]);

    const handleCommentPress = (postId: string) => {
        setActivePostId(postId);
        commentSheetRef.current?.expand();
    };

    const handleLikesCountPress = (postId: string) => {
        setSelectedPostIdForLikes(postId);
        likesBottomSheetRef.current?.expand();
    };

    const handleFollowPress = async () => {
        if (isGuest) {
            handleGuestAction();
            return;
        }
        try {
            if (userData?.isFollowing) {
                await unfollowUser(userId).unwrap();
            } else {
                await followUser(userId).unwrap();
            }
        } catch (error) {
            console.error('Follow/Unfollow error:', error);
        }
    };

    const handleGuestAction = useCallback(() => {
        guestAuthSheetRef.current?.expand();
    }, []);

    const handleStatsPress = (type: 'Followers' | 'Following' | 'Posts') => {
        if (type === 'Followers' || type === 'Following') {
            navigation.navigate('FollowList', {
                userId,
                initialTab: type === 'Followers' ? 0 : 1,
                username: userData?.username || userData?.fullName
            });
        }
    };

    const handleTabChange = useCallback((index: number) => {
        setActiveTab(index);
    }, []);

    const handleBlockPress = async () => {
        if (isGuest) {
            handleGuestAction();
            return;
        }
        try {
            if (userData?.isBlocked) {
                const res = await unblockUser(userId).unwrap();
                console.log("unblock res", res)
            } else {
                const res = await blockUser(userId).unwrap();
                console.log("block res", res)
            }
            setShowReportButton(false);
        } catch (error) {
            console.error('Block/Unblock error:', error);
        }
    };

    if (!userResponse || !postsResponse) {
        return (
            <SafeAreaWrapper
                useSafeArea
                style={styles.mainContainer}
                statusBarColor={themeColor.primary}
            >
                <StackHeader
                    title="Profile"
                    titleColor={themeColor.text}
                    onBackPress={() => {
                        if (isFromHome) {
                            navigation.navigate('DrawerStack', {
                                screen: 'TabStack',
                                params: { screen: 'FanithScreen' }
                            } as any);
                        } else {
                            navigation.goBack();
                        }
                    }}
                />
                <ProfileDetailSkeleton />
            </SafeAreaWrapper>
        );
    }

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StickyHeader
                themeColor={themeColor}
                navigation={navigation}
                styles={styles}
                userData={userData}
                onFollowPress={handleFollowPress}
                followLoading={isFollowingLoading || isUnfollowingLoading}
                opacity={stickyOpacity}
                translateY={stickyTranslateY}
                pointerEvents="box-none"
                isFromHome={isFromHome}
            />

            {/* Sticky Tabs */}
            <StickyTabs
                activeTab={activeTab}
                setActiveTab={handleTabChange}
                tabsArray={tabsArray}
                styles={styles}
                opacity={stickyOpacity}
                translateY={stickyTranslateY}
                pointerEvents="box-none"
            />

            <Animated.ScrollView
                style={styles.container}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={1}
            >
                <OtherUserProfileHeader
                    userData={userData}
                    currentUserId={currentUserId}
                    onFollowPress={handleFollowPress}
                    followLoading={isFollowingLoading || isUnfollowingLoading}
                    onStatsPress={handleStatsPress}
                    onChatPress={() => {
                        if (isGuest) {
                            handleGuestAction();
                            return;
                        }
                        navigate('OneToOneChatScreen', { user: userData })
                    }}
                    onUnblockPress={handleBlockPress}
                    onBackPress={() => {
                        if (isFromHome) {
                            navigation.navigate('DrawerStack', {
                                screen: 'TabStack',
                                params: { screen: 'FanithScreen' }
                            } as any);
                        } else {
                            navigation.goBack();
                        }
                    }}
                />
                <View style={{ position: 'absolute', top: vs(20), right: s(10) }}>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => {
                            if (isGuest) {
                                // onGuestAction?.()
                                return
                            }
                            setShowReportButton(!showReportButton)
                        }}
                    >
                        <FEEDICONS.ThreeDotIcon width={24} height={24} fill={themeColor.text} />
                    </TouchableOpacity>
                    {showReportButton && (
                        <View style={styles.reportButton}>
                            <TouchableOpacity
                                onPress={handleBlockPress}
                                disabled={isBlockingLoading || isUnblockingLoading}
                            >
                                <Text style={styles.reportText}>{userData?.isBlocked ? 'Unblock' : 'Block'}</Text>
                            </TouchableOpacity>
                         </View>
                    )}
                </View>
                <Animated.View
                    style={{
                        opacity: staticTabsOpacity,
                        transform: [{
                            translateY: scrollY.interpolate({
                                inputRange: [STICKY_HEADER_THRESHOLD, STICKY_HEADER_THRESHOLD + 1],
                                outputRange: [0, -1000],
                                extrapolate: 'clamp'
                            })
                        }]
                    }}
                >
                    <CustomTopTabs
                        tabs={tabsArray}
                        activeIndex={activeTab}
                        onTabChange={handleTabChange}
                    />
                </Animated.View>
                <TabContent
                    activeTab={activeTab}
                    themeColor={themeColor}
                    postsData={userPostsData}
                    mentionedPostsData={userMentionedPostsData}
                    onCommentPress={handleCommentPress}
                    onGuestAction={handleGuestAction}
                    isGuest={isGuest}
                    userId={userId}
                    isPostsLoading={isPostsLoading}
                    isMentionedPostsLoading={isMentionedPostsLoading}
                    onLikesCountPress={handleLikesCountPress}
                    userName={userData?.fullName || userData?.username}
                    selectedPostTypeFilter={selectedPostTypeFilter}
                    selectedEventTag={selectedEventTag}
                    onPostTypeFilterChange={handlePostTypeFilterChange}
                    onEventTagChange={handleEventTagChange}
                />
            </Animated.ScrollView>
            <CommentBottomSheet ref={commentSheetRef} postId={activePostId || ''} />
            <LikesBottomSheet ref={likesBottomSheetRef} postId={selectedPostIdForLikes || ''} />
            <GuestAuthBottomSheet ref={guestAuthSheetRef} />
        </SafeAreaWrapper>
    );
}

export default OtherUserProfileDetail;

const createStyle = (themeColor: themeType, safeAreaTop: number) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        container: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        contentContainer: {
            paddingTop: vs(0),
            paddingBottom: vs(20),
        },
        contentContainerWithSticky: {
            paddingTop: vs(0),
        },
        stickyHeader: {
            position: 'absolute',
            top: safeAreaTop,
            left: s(0),
            right: s(0),
            zIndex: 1,
            backgroundColor: themeColor.primary,
            paddingTop: vs(12),
        },
        stickyHeaderContent: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: s(15),
            paddingVertical: vs(5)
        },
        stickyLeftSection: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        stickyProfileImageWrapper: {
            width: s(44),
            height: vs(44),
            borderRadius: s(22),
            overflow: 'hidden',
            borderWidth: 2,
            borderColor: themeColor.text,
            marginRight: 10,
        },
        stickyBadgeWrapper: {
            width: s(54),
            height: vs(54),
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 6,
        },
        stickyBadgeContainer: {
            width: s(54),
            height: vs(54),
            justifyContent: 'center',
            alignItems: 'center',
        },
        stickyBadgeFrame: {
            width: s(54),
            height: vs(54),
            position: 'absolute',
        },
        stickyProfileImageInsideBadge: {
            width: s(40),
            height: vs(40),
            borderRadius: s(20),
        },
        stickyProfileImage: {
            width: '100%',
            height: '100%',
        },
        stickyNameWrapper: {
            flex: 1,
            marginRight: 10,
        },
        stickyNameRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
        },
        stickyNameBadge: {
            width: s(22),
            height: vs(22),
        },
        stickyNameText: {
            fontSize: ms(15),
            fontFamily: fontFamily.mediumfont,
            color: themeColor.text,
        },
        stickyUsernameText: {
            fontSize: ms(12),
            fontFamily: fontFamily.normalfont,
            color: themeColor.lightBlack || '#888',
        },
        stickyFollowButton: {
            height: vs(38),
            borderRadius: s(10),
            paddingHorizontal: s(18),
            backgroundColor: themeColor.secondery,
            marginTop: vs(0)
        },
        stickyFollowButtonText: {
            fontSize: ms(14),
            fontFamily: fontFamily.mediumfont,
            color: themeColor.white,
        },
        reportButton: {
            position: 'absolute',
            top: vs(30),
            right: s(1),
            width: s(100),
            backgroundColor: themeColor.primary,
            paddingHorizontal: s(16),
            paddingVertical: vs(8),
            borderRadius: s(8),
            borderWidth: 1,
            borderColor: themeColor.text,
            zIndex: 1000,
        },
        reportText: {
            color: themeColor.text,
            fontSize: ms(14),
            fontFamily: fontFamily.normalfont,
            textAlign: 'center',
        },
        stickyTabs: {
            position: 'absolute',
            top: safeAreaTop + 64,
            left: s(0),
            right: s(0),
            zIndex: 999,
            backgroundColor: themeColor.primary,
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: s(0), height: vs(1) },
            shadowOpacity: 0.08,
            shadowRadius: 2,
        },
    });
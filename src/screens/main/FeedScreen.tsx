import { FlatList, LayoutChangeEvent, StyleSheet, Text, View, BackHandler, Animated, TouchableOpacity } from 'react-native';
import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import LottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ANIMATION } from '@/assets/index';
import { useRoute, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useFeedActions } from '@/hooks/useFeedActions';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import MainHeader from '@/components/headers/MainHeader';
import ScoreMarquee from '@/components/layout/feedComponent/ScoreMarquee';
import { navigate } from '@/utils/navigation.utils';
import FeedPostComponent from '@/components/layout/feedComponent/FeedPostComponent';
import FlashUpdateMarquee from '@/components/layout/feedComponent/FlashUpdateMarquee';
import { useGetFeedQuery, useGetPostByIdQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { skipToken } from '@reduxjs/toolkit/query/react';
import CommentBottomSheet from '@/components/modals/CommentBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import FeedPostSkeleton from '@/components/skelotens/FeedPostSkeleton';
import { MatchStatusFilter, useGetAllMatchesQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';
import TeamSelectionModal from '@/components/modals/TeamSelectionModal';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import { fontSizes, width } from '@/utils/helper.utils';
import FeedFilterButtons from '@/components/layout/feedComponent/FeedFilterButtons';
import { PostTypeFilter } from '@/components/modals/FeedFilterDropdown';
import { s, vs, ms } from '@/utils/responsive.utils';
// import AffiliateCardComponent from '@/components/layout/feedComponent/AffiliateCardComponent';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';
import { FeedItemLayout, getMostVisibleVideoId } from '@/utils/feedViewport.utils';


const FeedScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { isGuest } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [feedViewportHeight, setFeedViewportHeight] = useState(0);
    const [selectedPostTypeFilter, setSelectedPostTypeFilter] = useState<PostTypeFilter>('All Post');
    const [selectedEventTag, setSelectedEventTag] = useState<string | undefined>(undefined);
    const [selectedPostType, setSelectedPostType] = useState<string | undefined>(undefined);
    const [selectedFeedType, setSelectedFeedType] = useState<string | undefined>(undefined);
    const [activePostId, setActivePostId] = useState<string | null>(null);
    const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
    const [isCommentSheetOpen, setIsCommentSheetOpen] = useState(false);
    const commentSheetRef = React.useRef<BottomSheet>(null);
    const [showTeamModal, setShowTeamModal] = useState(false);
    const guestAuthSheetRef = useRef<BottomSheet>(null);
    const flatListRef = useRef<FlatList>(null);

    // ─── Scroll depth tracking ────────────────────────────────────────────────
    // Tracks which checkpoints (25/50/75) have already fired this feed session.
    // Resets on filter change so each new content view gets fresh checkpoints.
    const scrollDepthFired = useRef(new Set<number>());
    const scrollableContentHeight = useRef(0); // total content height - visible height
    const viewedPostIds = useRef(new Set<string>());
    const queuedViewedPostIds = useRef(new Set<string>());
    const viewBatchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const feedItemLayouts = useRef(new Map<string, FeedItemLayout>());
    const feedScrollOffset = useRef(0);
    const isFeedScrolling = useRef(false);
    const activeVideoIdRef = useRef<string | null>(null);

    // --- Swipe-up hint (first-time only) ---
    const SWIPE_HINT_KEY = 'feed_vertical_swipe_hint_seen';
    const [showSwipeHint, setShowSwipeHint] = useState(false);
    const swipeHintOpacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        AsyncStorage.getItem(SWIPE_HINT_KEY).then((value) => {
            if (value === null) {
                // First time — show the hint
                setShowSwipeHint(true);
                Animated.timing(swipeHintOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }).start();

                // Auto-dismiss after 2.5 s
                const timer = setTimeout(() => dismissSwipeHint(), 3500);
                return () => clearTimeout(timer);
            }
        });
    }, []);

    const dismissSwipeHint = useCallback(() => {
        Animated.timing(swipeHintOpacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            setShowSwipeHint(false);
            AsyncStorage.setItem(SWIPE_HINT_KEY, 'true');
        });
    }, [swipeHintOpacity]);
    // -----------------------------------------


    const route = useRoute<any>();
    const { initialPost, postId, isDeeplink } = route.params || {};
    const { data: deepPostData } = useGetPostByIdQuery(isDeeplink && postId ? postId : skipToken);
    const fetchedPost = deepPostData;
    const [beforeId, setBeforeId] = useState<string | undefined>(undefined);
    const { data: feedDataApi, isLoading, isFetching, refetch } = useGetFeedQuery({
        postType: selectedPostType,
        feedType: selectedFeedType,
        beforeId,
        eventTag: selectedEventTag && selectedEventTag !== 'All Tag' ? selectedEventTag : undefined,
    });



    const { data: ongoingMatches, refetch: refetchOngoing } = useGetAllMatchesQuery({ matchStatus: MatchStatusFilter.ONGOING });

    const [currentMatchIndex, setCurrentMatchIndex] = useState(0);

    const allActiveMatches = useMemo(() => {
        if (ongoingMatches && ongoingMatches.length > 0) {
            return ongoingMatches.map((m: any) => ({ type: 'LIVE', data: m }));
        }
        return [];
    }, [ongoingMatches]);

    useEffect(() => {
        if (allActiveMatches.length <= 1) {
            setCurrentMatchIndex(0);
            return;
        }

        const interval = setInterval(() => {
            setCurrentMatchIndex((prev) => (prev + 1) % allActiveMatches.length);
        }, 7000); // Cycle every 7 seconds

        return () => clearInterval(interval);
    }, [allActiveMatches.length]);

    const activeMatchData = useMemo(() => {
        if (allActiveMatches.length === 0) return null;
        return allActiveMatches[currentMatchIndex % allActiveMatches.length];
    }, [allActiveMatches, currentMatchIndex]);


    const scoreText = useMemo(() => {
        if (!activeMatchData || activeMatchData.type !== 'LIVE') return "";

        const item = activeMatchData.data;
        const homeScore = item.runs?.find((r: any) => r.team_id == item.homeTeam.id);
        const awayScore = item.runs?.find((r: any) => r.team_id == item.awayTeam.id);
        const liveScore = item.liveScore;

        const homeTeamScore = liveScore ? `${liveScore.homeTeam.score}/${liveScore.homeTeam.wickets}` : (homeScore ? `${homeScore.score}/${homeScore.wickets}` : '0/0');
        const awayTeamScore = liveScore ? `${liveScore.awayTeam.score}/${liveScore.awayTeam.wickets}` : (awayScore ? `${awayScore.score}/${awayScore.wickets}` : '0/0');

        return `${item.homeTeam.shortName} ${homeTeamScore} vs ${item.awayTeam.shortName} ${awayTeamScore}`;
    }, [activeMatchData]);


    const handleGameRoomPress = () => {
        if (activeMatchData?.type === 'LIVE') {
            const item = activeMatchData.data;

            // If user already has a participation, navigate directly
            if (item.myParticipation?.supportedTeamId) {
                const team = item.myParticipation.supportedTeamId === item.homeTeam.id ? 'teamA' : 'teamB';
                navigate('LiveChat', {
                    matchId: item.id,
                    team: team,
                    teamA: item.homeTeam,
                    teamB: item.awayTeam,
                    matchTitle: item.leagueName,
                    supportedTeamId: item.myParticipation.supportedTeamId,
                });
                return;
            }

            setShowTeamModal(true);
        }
    };

    const handleTeamSelect = (team: 'teamA' | 'teamB') => {
        if (activeMatchData?.type === 'LIVE') {
            const item = activeMatchData.data;
            setShowTeamModal(false);

            navigate('LiveChat', {
                matchId: item.id,
                team: team,
                teamA: item.homeTeam,
                teamB: item.awayTeam,
                matchTitle: item.leagueName,
                supportedTeamId: team === 'teamA' ? item.homeTeam.id : item.awayTeam.id,
            });
        }
    };

    const mergedFeedData = useMemo(() => {
        let baseData = feedDataApi?.data || [];

        const displayPost = isDeeplink ? fetchedPost : initialPost;

        if (displayPost) {
            // Filter out the display post from the base data to avoid duplicates
            const filteredData = baseData.filter((item: any) => item.id !== displayPost.id);
            return [displayPost, ...filteredData];
        }
        return baseData;
    }, [feedDataApi, initialPost, fetchedPost, isDeeplink]);

    /*
     * Affiliate cards are temporarily disabled. Keep the original insertion
     * logic commented for a low-risk re-enable without changing the API.
     *
     * const AFFILIATE_INTERVAL = 5;
     * const mixedFeedData = useMemo(() => {
     *     const affiliateCards: any[] = feedDataApi?.affiliateCards || [];
     *     if (!affiliateCards.length) return mergedFeedData;
     *
     *     const result: any[] = [];
     *     let affiliateIdx = 0;
     *     mergedFeedData.forEach((post: any, index: number) => {
     *         result.push(post);
     *         if ((index + 1) % AFFILIATE_INTERVAL === 0) {
     *             const card = affiliateCards[affiliateIdx % affiliateCards.length];
     *             result.push({ ...card, _listKey: `affiliate-${affiliateIdx}-${card.id}` });
     *             affiliateIdx++;
     *         }
     *     });
     *     return result;
     * }, [mergedFeedData, feedDataApi?.affiliateCards]);
     */
    const feedListData = mergedFeedData;

    const [isRefreshing, setIsRefreshing] = useState(false);

    const clearActiveVideo = useCallback(() => {
        feedItemLayouts.current.clear();
        feedScrollOffset.current = 0;
        isFeedScrolling.current = false;
        activeVideoIdRef.current = null;
        setActiveVideoId(null);
    }, []);

    const { refetch: refetchUser } = useGetUserQuery(undefined);

    const onRefresh = React.useCallback(async () => {
        setIsRefreshing(true);
        setBeforeId(undefined);
        clearActiveVideo();
        await Promise.all([refetch(), refetchUser()]);
        setIsRefreshing(false);
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }, [clearActiveVideo, refetch, refetchUser]);

    const handlePostTypeFilterChange = (type: PostTypeFilter) => {
        setBeforeId(undefined);
        clearActiveVideo();
        flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
        setSelectedPostTypeFilter(type);

        // Map display label → analytics filter_type string
        const filterTypeMap: Partial<Record<PostTypeFilter, string>> = {
            'All Post': 'all',
            'Memes': 'meme',
            'Polls': 'poll',
            'Trivia': 'trivia',
            'Trending': 'trending',
            'Stats': 'stat',
            'News': 'news',
            'Analysis': 'analysis',
            'Images': 'image',
            'Videos': 'video',
        };
        const filterType = filterTypeMap[type] || type.toLowerCase();
        FirebaseAnalytics.logFeedFilterApplied(filterType);

        // Reset scroll depth so checkpoints can re-fire for the new content set
        scrollDepthFired.current.clear();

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
    };

    const handleEventTagChange = (tag: string) => {
        setBeforeId(undefined);
        clearActiveVideo();
        scrollDepthFired.current.clear();
        flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
        setSelectedEventTag(tag === 'All Tag' ? undefined : tag);
    };

    const loadMore = useCallback(() => {
        if (!isFetching && feedDataApi?.meta?.hasNext) {
            const lastItem = mergedFeedData[mergedFeedData.length - 1];
            if (lastItem?.id) {
                if (__DEV__) {
                    console.debug('[FeedScreen] feed_pagination_request', { beforeId: lastItem.id });
                }
                setBeforeId(lastItem.id);
            }
        }
    }, [feedDataApi?.meta?.hasNext, isFetching, mergedFeedData]);

    const { recordViews } = useFeedActions();

    const flushViewedPosts = useCallback(() => {
        viewBatchTimer.current = null;
        const postIds = Array.from(queuedViewedPostIds.current);
        queuedViewedPostIds.current.clear();
        recordViews(postIds);
    }, [recordViews]);

    const queueViewedPosts = useCallback((postIds: string[]) => {
        if (postIds.length === 0) return;
        postIds.forEach((postId) => queuedViewedPostIds.current.add(postId));
        if (viewBatchTimer.current) return;

        viewBatchTimer.current = setTimeout(flushViewedPosts, 350);
    }, [flushViewedPosts]);

    useEffect(() => () => {
        if (viewBatchTimer.current) clearTimeout(viewBatchTimer.current);
    }, [flushViewedPosts]);

    const updateActiveVideo = useCallback((offsetY: number) => {
        const nextVideoId = getMostVisibleVideoId(feedItemLayouts.current.values(), {
            offsetY,
            height: feedViewportHeight,
        });

        if (activeVideoIdRef.current === nextVideoId) return;

        activeVideoIdRef.current = nextVideoId;
        setActiveVideoId(nextVideoId);
        if (__DEV__) {
            console.debug('[FeedScreen] active_video_changed', {
                hasActiveVideo: Boolean(nextVideoId),
                offsetY: Math.round(offsetY),
            });
        }
    }, [feedViewportHeight]);

    const handleFeedLayout = useCallback((e: LayoutChangeEvent) => {
        setFeedViewportHeight(e.nativeEvent.layout.height);
    }, []);

    const handleFeedItemLayout = useCallback((item: any, e: LayoutChangeEvent) => {
        if (item.mediaType !== 'VIDEO' || (!item.mediaUrl && !item.image)) return;

        const { y, height } = e.nativeEvent.layout;
        feedItemLayouts.current.set(item.id, {
            id: item.id,
            isVideo: true,
            y,
            height,
        });
        if (!isFeedScrolling.current) updateActiveVideo(feedScrollOffset.current);
    }, [updateActiveVideo]);

    useEffect(() => {
        const livePostIds = new Set(feedListData.map((item: any) => item.id));
        feedItemLayouts.current.forEach((_layout, id) => {
            if (!livePostIds.has(id)) feedItemLayouts.current.delete(id);
        });
        if (!isFeedScrolling.current) updateActiveVideo(feedScrollOffset.current);
    }, [feedListData, updateActiveVideo]);

    /**
     * Tracks scroll depth and promotes the video with the largest visible area.
     */
    const handleFeedScroll = useCallback((e: any) => {
        const offsetY = e.nativeEvent.contentOffset.y;
        feedScrollOffset.current = offsetY;

        const maxScroll = scrollableContentHeight.current;
        if (maxScroll <= 0) return;

        const pct = (offsetY / maxScroll) * 100;
        const checkpoints: Array<25 | 50 | 75> = [25, 50, 75];
        checkpoints.forEach((checkpoint) => {
            if (pct >= checkpoint && !scrollDepthFired.current.has(checkpoint)) {
                scrollDepthFired.current.add(checkpoint);
                FirebaseAnalytics.logScrollDepth(checkpoint);
            }
        });
    }, []);

    const settleActiveVideo = useCallback((e: any) => {
        const offsetY = e.nativeEvent.contentOffset.y;
        feedScrollOffset.current = offsetY;
        isFeedScrolling.current = false;
        updateActiveVideo(offsetY);
    }, [updateActiveVideo]);

    const handleFeedScrollBeginDrag = useCallback(() => {
        isFeedScrolling.current = true;
    }, []);

    const handleFeedScrollEndDrag = useCallback((e: any) => {
        const velocityY = e.nativeEvent.velocity?.y ?? 0;
        if (Math.abs(velocityY) < 0.1) settleActiveVideo(e);
    }, [settleActiveVideo]);

    const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
        const newlyViewedPostIds: string[] = [];
        viewableItems.forEach(({ item, isViewable }: any) => {
            if (!isViewable || !item?.id || item.isViewedByUser || viewedPostIds.current.has(item.id)) return;

            viewedPostIds.current.add(item.id);
            newlyViewedPostIds.push(item.id);
        });
        queueViewedPosts(newlyViewedPostIds);
    }, [queueViewedPosts]);

    const viewabilityConfig = React.useRef({
        itemVisiblePercentThreshold: 50,
        minimumViewTime: 250,
    }).current;

    const handleCommentPress = useCallback((postId: string) => {
        setActivePostId(postId);
        setIsCommentSheetOpen(true);
        commentSheetRef.current?.expand();
    }, []);

    const handleCommentSheetClose = useCallback(() => {
        setIsCommentSheetOpen(false);
    }, []);

    const handleGuestAction = useCallback(() => {
        guestAuthSheetRef.current?.expand();
    }, []);

    const renderFeedItem = useCallback(({ item }: { item: any }) => (
        <View onLayout={(e) => handleFeedItemLayout(item, e)}>
            <FeedPostComponent
                item={item}
                onCommentPress={handleCommentPress}
                onGuestAction={handleGuestAction}
                isGuest={isGuest}
                isVisible={activeVideoId === item.id}
            />
        </View>
    ), [activeVideoId, handleCommentPress, handleFeedItemLayout, handleGuestAction, isGuest]);

    // Handle hardware back button
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                if (isCommentSheetOpen) {
                    commentSheetRef.current?.close();
                    setIsCommentSheetOpen(false);
                    return true;
                }
                return false;
            };

            const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

            return () => {
                subscription.remove();
            };
        }, [isCommentSheetOpen])
    );

    useFocusEffect(
        useCallback(() => {
            refetchOngoing();
        }, [refetchOngoing])
    );

    // When returning from FeedUploadScreen, auto-select the filter matching
    // the type of post that was just created.
    const navigation = useNavigation<any>();
    useFocusEffect(
        useCallback(() => {
            const activeFilter = route.params?.activeFilter;
            if (activeFilter) {
                handlePostTypeFilterChange(activeFilter);
                // Clear the param so re-focusing the tab later doesn't re-trigger
                navigation.setParams({ activeFilter: undefined });
            }
        }, [route.params?.activeFilter])
    );


    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <MainHeader
                onSearchPress={() => navigate('SearchScreen')}
                onNotificationPress={() => navigate('NotificationScreen')}
                title="My Fanboard"
                showLeft={false}
            />
            {activeMatchData && (
                <ScoreMarquee
                    scoreText={scoreText}
                    onPressGameRoom={handleGameRoomPress}
                    isLocked={activeMatchData?.type !== 'LIVE'}
                    matchType={activeMatchData?.type as any}
                    matchId={activeMatchData?.data?.id ? String(activeMatchData.data.id) : undefined}
                />
            )}
            <FlashUpdateMarquee />
            <FeedFilterButtons
                selectedPostType={selectedPostTypeFilter}
                selectedEventTag={selectedEventTag}
                onPostTypeChange={handlePostTypeFilterChange}
                onEventTagChange={handleEventTagChange}
                handleGuestAction={handleGuestAction}
            />

            <View style={{ flex: 1 }} onLayout={handleFeedLayout}>
                {isLoading ? (
                    <View style={StyleSheet.absoluteFillObject}>
                        <FeedPostSkeleton />
                        <FeedPostSkeleton showMedia={false} />
                    </View>
                ) : (
                    feedViewportHeight > 0 && (
                        <FlatList
                            ref={flatListRef}
                            data={feedListData}
                            keyExtractor={(item: any) => item._listKey || item.id}
                            renderItem={renderFeedItem}
                            extraData={activeVideoId}
                            contentContainerStyle={styles.feedListContent}
                            onViewableItemsChanged={onViewableItemsChanged}
                            ListEmptyComponent={
                                <View style={[styles.emptyContainer, { height: feedViewportHeight }]}>
                                    <Text style={styles.emptyText}>No posts available</Text>
                                </View>
                            }
                            viewabilityConfig={viewabilityConfig}
                            refreshing={isRefreshing}
                            onRefresh={onRefresh}
                            onEndReached={loadMore}
                            onEndReachedThreshold={0.5}
                            removeClippedSubviews={true}
                            maxToRenderPerBatch={4}
                            updateCellsBatchingPeriod={16}
                            initialNumToRender={6}
                            windowSize={5}
                            showsVerticalScrollIndicator={false}
                            scrollEventThrottle={200}
                            onScroll={handleFeedScroll}
                            onScrollBeginDrag={handleFeedScrollBeginDrag}
                            onScrollEndDrag={handleFeedScrollEndDrag}
                            onMomentumScrollEnd={settleActiveVideo}
                            onContentSizeChange={(_contentW, contentHeight) => {
                                // maxScroll = total content height minus the visible FlatList height
                                scrollableContentHeight.current = Math.max(0, contentHeight - feedViewportHeight);
                            }}
                        />
                    )
                )}
            </View>
            <CommentBottomSheet
                ref={commentSheetRef}
                postId={activePostId || ''}
                onClose={handleCommentSheetClose}
            />
            <GuestAuthBottomSheet
                ref={guestAuthSheetRef}
            />

            {activeMatchData?.type === 'LIVE' && (
                <TeamSelectionModal
                    visible={showTeamModal}
                    onClose={() => setShowTeamModal(false)}
                    teamA={{
                        name: activeMatchData.data.homeTeam.name,
                        shortName: activeMatchData.data.homeTeam.shortName,
                        logo: { uri: activeMatchData.data.homeTeam.logoUrl }
                    }}
                    teamB={{
                        name: activeMatchData.data.awayTeam.name,
                        shortName: activeMatchData.data.awayTeam.shortName,
                        logo: { uri: activeMatchData.data.awayTeam.logoUrl }
                    }}
                    onSelectTeam={handleTeamSelect}
                />
            )}

            {/* Swipe-up hint overlay — first-time only */}
            {showSwipeHint && (
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={dismissSwipeHint}
                    style={StyleSheet.absoluteFillObject}
                >
                    <Animated.View style={[styles.swipeHintOverlay, { opacity: swipeHintOpacity }]}>
                        <View style={styles.swipeHintCard}>
                            <LottieView
                                source={ANIMATION.swipeLeft}
                                autoPlay
                                loop
                                style={[styles.swipeHintLottie, { transform: [{ rotate: '90deg' }] }]}
                            />
                            <Text style={styles.swipeHintText}>Swipe up to browse posts</Text>
                        </View>
                    </Animated.View>
                </TouchableOpacity>
            )}

        </SafeAreaWrapper>
    );
}
export default FeedScreen

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: themeColor.backgroundColor,
            justifyContent: 'center',
            alignItems: 'center',
        },
        text: {
            color: themeColor.white,
            fontSize: ms(20),
        },
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        feedListContent: {
            paddingBottom: 0,
            alignItems: 'stretch',
        },
        emptyText: {
            color: themeColor.text,
            fontSize: fontSizes.FONT20,
            fontWeight: '400',
            textAlign: 'center',
        },
        emptyContainer: {
            justifyContent: 'center',
            width: width,
            alignItems: 'center',
            height: vs(400),
        },
        swipeHintOverlay: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0,0,0,0.55)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        swipeHintCard: {
            backgroundColor: themeColor.primary,
            borderRadius: ms(20),
            paddingVertical: vs(24),
            paddingHorizontal: s(32),
            alignItems: 'center',
            shadowColor: '#000',
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 10,
        },
        swipeHintLottie: {
            width: s(160),
            height: s(160),
        },
        swipeHintText: {
            color: themeColor.text,
            fontSize: ms(14),
            fontWeight: '600',
            marginTop: vs(8),
            textAlign: 'center',
        },
    });

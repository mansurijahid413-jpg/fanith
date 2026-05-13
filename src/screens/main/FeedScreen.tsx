import { FlatList, LayoutChangeEvent, Platform, StyleSheet, Text, View, BackHandler, Animated, TouchableOpacity } from 'react-native';
import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import LottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ANIMATION } from '@/assets/index';
import { useRoute, useFocusEffect, useNavigation } from '@react-navigation/native';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';
import { useFeedActions } from '@/hooks/useFeedActions';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import MainHeader from '@/components/headers/MainHeader';
import FeedHeaderComponent from '@/components/layout/feedComponent/FeedHeaderComponent';
import ScoreMarquee from '@/components/layout/feedComponent/ScoreMarquee';
import { navigate } from '@/utils/navigation.utils';
import FeedPostComponent, { getFeedListProps } from '@/components/layout/feedComponent/FeedPostComponent';
import FlashUpdateMarquee from '@/components/layout/feedComponent/FlashUpdateMarquee';
import { useGetFeedQuery, useGetPostByIdQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { skipToken } from '@reduxjs/toolkit/query/react';
import CommentBottomSheet from '@/components/modals/CommentBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import FeedPostSkeleton from '@/components/skelotens/FeedPostSkeleton';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { MatchStatusFilter, useGetAllMatchesQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';
import TeamSelectionModal from '@/components/modals/TeamSelectionModal';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import { fontSizes, width } from '@/utils/helper.utils';
import FeedFilterButtons from '@/components/layout/feedComponent/FeedFilterButtons';
import { PostTypeFilter } from '@/components/modals/FeedFilterDropdown';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import AffiliateCardComponent from '@/components/layout/feedComponent/AffiliateCardComponent';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';


const FeedScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { isGuest } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const insets = useSafeAreaInsets();
    const [availableHeight, setAvailableHeight] = useState(0);
    const [selectedPostTypeFilter, setSelectedPostTypeFilter] = useState<PostTypeFilter>('All Post');
    const [selectedEventTag, setSelectedEventTag] = useState<string | undefined>(undefined);
    const [selectedPostType, setSelectedPostType] = useState<string | undefined>(undefined);
    const [selectedFeedType, setSelectedFeedType] = useState<string | undefined>(undefined);
    const [activePostId, setActivePostId] = useState<string | null>(null);
    const [activeVisibleId, setActiveVisibleId] = useState<string | null>(null);
    const [isCommentSheetOpen, setIsCommentSheetOpen] = useState(false);
    const commentSheetRef = React.useRef<BottomSheet>(null);
    const [showTeamModal, setShowTeamModal] = useState(false);
    const guestAuthSheetRef = useRef<BottomSheet>(null);
    const flatListRef = useRef<FlatList>(null);

    // ─── Scroll depth tracking ────────────────────────────────────────────────
    // Tracks which checkpoints (25/50/75) have already fired this feed session.
    // Resets on filter change so each new content view gets fresh checkpoints.
    const scrollDepthFired = useRef(new Set<number>());
    const scrollableContentWidth = useRef(0); // total content width - visible width

    // --- Swipe-left hint (first-time only) ---
    const SWIPE_HINT_KEY = 'feed_swipe_hint_seen';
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
        if (isGuest) {
            handleGuestAction();
            return;
        }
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

    /**
     * Build the mixed feed list:
     * Every 5 feed posts, insert one affiliate card (cycling through available cards).
     * Pattern: [post, post, post, post, post, affiliate, post, post, post, post, post, affiliate, ...]
     */
    const AFFILIATE_INTERVAL = 5;

    const mixedFeedData = useMemo(() => {
        const affiliateCards: any[] = feedDataApi?.affiliateCards || [];
        if (!affiliateCards.length) return mergedFeedData;

        const result: any[] = [];
        let affiliateIdx = 0;

        mergedFeedData.forEach((post: any, index: number) => {
            result.push(post);
            // After every 5th post, insert an affiliate card
            if ((index + 1) % AFFILIATE_INTERVAL === 0) {
                const card = affiliateCards[affiliateIdx % affiliateCards.length];
                // Unique key prefix to avoid key collision with real posts
                result.push({ ...card, _listKey: `affiliate-${affiliateIdx}-${card.id}` });
                affiliateIdx++;
            }
        });

        return result;
    }, [mergedFeedData, feedDataApi?.affiliateCards]);

    const [isRefreshing, setIsRefreshing] = useState(false);

    const { refetch: refetchUser } = useGetUserQuery(undefined);

    const onRefresh = React.useCallback(async () => {
        setIsRefreshing(true);
        setBeforeId(undefined);
        await Promise.all([refetch(), refetchUser()]);
        setIsRefreshing(false);
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }, [refetch, refetchUser]);

    const handlePostTypeFilterChange = (type: PostTypeFilter) => {
        setBeforeId(undefined);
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
        flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
        setSelectedEventTag(tag === 'All Tag' ? undefined : tag);
    };

    const loadMore = () => {
        if (!isFetching && feedDataApi?.meta?.hasNext) {
            const lastItem = mergedFeedData[mergedFeedData.length - 1];
            if (lastItem?.id) {
                console.log("Loading more data with beforeId:", lastItem.id);
                setBeforeId(lastItem.id);
            }
        }
    };

    /**
     * Fired on every scroll tick of the horizontal feed FlatList.
     * Calculates what % of the feed has been scrolled and fires
     * scroll_25, scroll_50, or scroll_75 once per filter session.
     */
    const handleFeedScroll = useCallback((e: any) => {
        const offsetX = e.nativeEvent.contentOffset.x;
        const maxScroll = scrollableContentWidth.current;
        if (maxScroll <= 0) return;

        const pct = (offsetX / maxScroll) * 100;
        const checkpoints: Array<25 | 50 | 75> = [25, 50, 75];
        checkpoints.forEach((checkpoint) => {
            if (pct >= checkpoint && !scrollDepthFired.current.has(checkpoint)) {
                scrollDepthFired.current.add(checkpoint);
                FirebaseAnalytics.logScrollDepth(checkpoint);
            }
        });
    }, []);

    const onLayout = (e: LayoutChangeEvent) => {
        setAvailableHeight(e.nativeEvent.layout.height);
    };

    const cardHeight = useMemo(() => {
        if (!availableHeight) return 0;
        return availableHeight
    }, [availableHeight, insets.bottom]);

    const { recordView } = useFeedActions();

    const onViewableItemsChanged = React.useRef(({ viewableItems }: any) => {
        if (viewableItems.length > 0) {
            const firstItem = viewableItems[0].item;
            if (firstItem) {
                setActiveVisibleId(firstItem.id);
                if (!firstItem.isViewedByUser) {
                    recordView(firstItem.id);
                }
            }
        }
    }).current;

    const viewabilityConfig = React.useRef({
        itemVisiblePercentThreshold: 50
    }).current;

    const handleCommentPress = (postId: string) => {
        setActivePostId(postId);
        setIsCommentSheetOpen(true);
        commentSheetRef.current?.expand();
    };

    const handleCommentSheetClose = useCallback(() => {
        setIsCommentSheetOpen(false);
    }, []);

    const handleGuestAction = useCallback(() => {
        guestAuthSheetRef.current?.expand();
    }, []);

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


    console.log("mixfeeeeeddddd", mergedFeedData);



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

            <View style={{ flex: 1 }} onLayout={onLayout}>
                {isLoading ? (
                    <View style={[StyleSheet.absoluteFillObject, { flexDirection: 'row' }]}>
                        <FeedPostSkeleton cardHeight={cardHeight - 60} />
                        <FeedPostSkeleton cardHeight={cardHeight - 60} />
                    </View>
                ) : (
                    availableHeight > 0 && (
                        <FlatList
                            ref={flatListRef}
                            data={mixedFeedData}
                            keyExtractor={(item) => item._listKey || item.id}
                            horizontal
                            renderItem={({ item }) => {
                                if (item.type === 'affiliate') {
                                    return (
                                        <AffiliateCardComponent
                                            item={item}
                                            cardHeight={cardHeight - 60}
                                        />
                                    );
                                }
                                return (
                                    <FeedPostComponent
                                        item={item as any}
                                        cardHeight={cardHeight - 60}
                                        onCommentPress={handleCommentPress}
                                        onGuestAction={handleGuestAction}
                                        isGuest={isGuest}
                                        isVisible={activeVisibleId === (item as any).id}
                                    />
                                );
                            }}
                            contentContainerStyle={styles.feedListContent}
                            {...getFeedListProps()}
                            onViewableItemsChanged={onViewableItemsChanged}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <Text style={styles.emptyText}>No posts available</Text>
                                </View>
                            }
                            viewabilityConfig={viewabilityConfig}
                            refreshing={isRefreshing}
                            onRefresh={onRefresh}
                            onEndReached={loadMore}
                            onEndReachedThreshold={3}
                            // ── Scroll depth tracking ──────────────────────
                            scrollEventThrottle={200}
                            onScroll={handleFeedScroll}
                            onContentSizeChange={(contentW, _contentH) => {
                                // maxScroll = total content width minus the visible FlatList width
                                scrollableContentWidth.current = contentW - (availableHeight > 0 ? availableHeight : contentW);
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

            {/* Swipe-left hint overlay — first-time only */}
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
                                style={styles.swipeHintLottie}
                            />
                            <Text style={styles.swipeHintText}>Swipe left to browse posts</Text>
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
            paddingBottom: vs(20),
            alignItems: 'flex-start',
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

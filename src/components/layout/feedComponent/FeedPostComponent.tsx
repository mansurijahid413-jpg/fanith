import { StyleSheet, Text, View, Image, TouchableOpacity, Pressable, ScrollView } from 'react-native'
import React, { useMemo, useCallback, useEffect, useState, useRef, memo } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import BannerAdView from '@/components/ads/BannerAdView';
import { useSharePost, width } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';
import { useFeedActions } from '@/hooks/useFeedActions';
import { navigate } from '@/utils/navigation.utils';
import CustomBottomSheet from '@/components/modals/CustomBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { FlagReason } from '@Interface/feed.type';
import { useFlagPostMutation, useVotePollMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useToastMessage } from '@/hooks/useToastMessage';
import { CheckIcon } from '@/assets/svg/AuthSvg';
import { TeamIcon } from '@/assets/svg/MainSvg';
import PollOption from '../liveChatComponent/PollOption';

interface PostProps {
    item: {
        id: string;
        postType: 'REGULAR' | 'MEME' | 'POLL';
        mediaType?: 'IMAGE' | 'VIDEO';
        author?: {
            id: string;
            username: string;
            profilePhoto: string;
            fullName: string;
        };
        user?: {
            name: string;
            handle: string;
            avatar: any;
        };
        caption: string;
        mediaUrl?: string;
        poll?: {
            question: string;
            option1: string;
            option2: string;
            option3: string | null;
            option4: string | null;
            option1Votes: number;
            option2Votes: number;
            option3Votes: number;
            option4Votes: number;
            totalVotes: number;
            expiresAt: string;
            isClosed: boolean;
            hasVoted: boolean;
            userVote: number | null;
        };
        likeCount: number;
        commentCount: number;
        shareCount: number;
        viewCount: number;
        isLikedByUser?: boolean;
        stats?: {
            likes: string;
            comments: string;
            views: string;
            shares: string;
        };
        createdAt: string;
    },
    cardHeight?: number;
    onCommentPress?: (postId: string) => void;
}

// Memoized sub-components for better performance
const PostHeader = memo(({
    item,
    user,
    Icon,
    styles,
    themeColor,
    showReportButton,
    setShowReportButton,
    onReportPress
}: any) => {
    const avatarSource = item.author?.profilePhoto ? { uri: item.author.profilePhoto } : (item.user?.avatar || null);
    const name = item.author?.fullName || item.user?.name || 'Unknown User';
    const handle = item.author?.username ? `@${item.author.username}` : (item.user?.handle || '');

    const handleProfilePress = useCallback(() => {
        if (user?.id === item.author?.id) {
            navigate('ProfileDetailScreen');
        } else {
            navigate('OtherUserProfileDetail', { userId: item.author?.id });
        }
    }, [user?.id, item.author?.id]);

    return (
        <View style={styles.header}>
            {avatarSource && (
                <Pressable onPress={handleProfilePress}>
                    <Image source={avatarSource} style={styles.avatar} />
                </Pressable>
            )}
            <Pressable style={styles.userInfo} onPress={handleProfilePress}>
                <Text style={styles.userName}>{name}</Text>
                <Text style={styles.handle}>{handle}</Text>
            </Pressable>
            <View style={styles.headerRight}>
                <View style={styles.typeBadge}>
                    <Icon width={14} height={14} fill={themeColor.text} />
                    <Text style={styles.typeText}>{item.postType || 'POST'}</Text>
                </View>
                {user?.id !== item.author?.id && (
                    <View style={{ position: 'relative' }}>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={() => setShowReportButton(!showReportButton)}
                        >
                            <FEEDICONS.ThreeDotIcon width={24} height={24} fill={themeColor.text} />
                        </TouchableOpacity>
                        {showReportButton && (
                            <TouchableOpacity
                                style={styles.reportButton}
                                onPress={onReportPress}
                            >
                                <Text style={styles.reportText}>Report</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        </View>
    );
});

PostHeader.displayName = 'PostHeader';

const PostContent = memo(({ contentText, styles, isExpanded, setIsExpanded, hasMedia }: any) => {
    if (hasMedia) {
        return (
            <View>
                {isExpanded ? (
                    <View style={{ maxHeight: 40 }}>
                        <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled={true}>
                            <Text style={styles.content}>{contentText}</Text>
                            <TouchableOpacity onPress={() => setIsExpanded(false)}>
                                <Text style={styles.readMoreText}>Read Less</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                ) : (
                    <View>
                        <Text style={styles.content} numberOfLines={1}>
                            {contentText}
                        </Text>
                        {contentText.length > 40 && (
                            <TouchableOpacity onPress={() => setIsExpanded(true)}>
                                <Text style={styles.readMoreText}>Read More</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        );
    }
    return <Text style={styles.content}>{contentText}</Text>;
});

PostContent.displayName = 'PostContent';

const PollView = memo(({ poll, styles, onVote, themeColor }: any) => {
    if (!poll) return null;

    const [timeLeft, setTimeLeft] = useState<number>(0);

    useEffect(() => {
        const calculateTimeLeft = () => {
            if (!poll.expiresAt) return 0;
            const now = new Date().getTime();
            const expires = new Date(poll.expiresAt).getTime();
            const diff = Math.max(0, Math.floor((expires - now) / 1000));
            setTimeLeft(diff);
            return diff;
        };

        const initialDiff = calculateTimeLeft();
        if (initialDiff <= 0) return;

        const timer = setInterval(() => {
            const currentDiff = calculateTimeLeft();
            if (currentDiff <= 0) {
                clearInterval(timer);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [poll.expiresAt]);

    const isExpired = timeLeft <= 0 || poll.isClosed;

    const options = useMemo(() => {
        return [
            { label: poll.option1, votes: poll.option1Votes, number: 1 },
            { label: poll.option2, votes: poll.option2Votes, number: 2 },
            { label: poll.option3, votes: poll.option3Votes, number: 3 },
            { label: poll.option4, votes: poll.option4Votes, number: 4 },
        ].filter(opt => opt.label !== null && opt.label !== '');
    }, [poll]);

    const totalVotes = poll.totalVotes || 0;
    const revealed = poll.hasVoted || isExpired;

    return (
        <View style={styles.pollContainer}>
            <View style={styles.pollOptionsContainer}>
                {options.map((opt) => {
                    const percentage = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
                    return (
                        <PollOption
                            key={opt.number}
                            label={opt.label!}
                            percent={percentage}
                            votes={opt.votes}
                            revealed={revealed}
                            onPress={() => {
                                if (!poll.hasVoted && !isExpired) {
                                    onVote(opt.number);
                                }
                            }}
                        />
                    );
                })}
            </View>

            <View style={styles.pollFooter}>
                <Text style={styles.pollMeta}>
                    {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
                    {timeLeft > 0 && !poll.isClosed ? ` • Ends in: ${timeLeft}s` : ''}
                    {isExpired ? ' • Poll Closed' : ''}
                </Text>
            </View>
        </View>
    );
});

PollView.displayName = 'PollView';

const MediaView = memo(({ item, styles }: any) => {
    if (item.postType === 'POLL' || (!item.mediaUrl && !(item as any).image)) return null;

    return (
        <View style={styles.imageContainer}>
            {item.mediaType === 'VIDEO' ? (
                <Video
                    source={{ uri: item.mediaUrl || (item as any).image }}
                    style={styles.postImage}
                    resizeMode="cover"
                    repeat
                    muted
                    playWhenInactive={false}
                    ignoreSilentSwitch="obey"
                />
            ) : (
                <FastImage
                    source={item.mediaUrl ? { uri: item.mediaUrl, priority: FastImage.priority.normal } : (item as any).image}
                    style={styles.postImage}
                    resizeMode="cover"
                />
            )}
        </View>
    );
});

MediaView.displayName = 'MediaView';

const PostStats = memo(({
    localIsLiked,
    localLikeCount,
    localCommentCount,
    views,
    shares,
    styles,
    themeColor,
    onLike,
    onCommentPress
}: any) => (
    <View style={styles.statsContainer}>
        <TouchableOpacity style={styles.statItem} onPress={onLike}>
            <FEEDICONS.FireIcon
                width={20}
                height={20}
                fill={localIsLiked ? '#C51A1A' : undefined}
                stroke={localIsLiked ? '#C51A1A' : themeColor.text}
            />
            <Text style={[styles.statText, localIsLiked && { color: '#C51A1A' }]}>
                {localLikeCount}
            </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.statItem} onPress={onCommentPress}>
            <FEEDICONS.CommentIcon width={20} height={20} />
            <Text style={styles.statText}>{localCommentCount}</Text>
        </TouchableOpacity>
        <View style={styles.statItem}>
            <FEEDICONS.ViewIcon width={20} height={20} />
            <Text style={styles.statText}>{views}</Text>
        </View>
        <TouchableOpacity style={styles.statItem} onPress={() => {
            // setShareVisible(true)
            useSharePost();
        }}>
            <FEEDICONS.ShareIcon width={20} height={20} />
            <Text style={styles.statText}>{shares}</Text>
        </TouchableOpacity>
    </View>
));

PostStats.displayName = 'PostStats';

const FeedPostComponent: React.FC<PostProps> = memo(({ item, cardHeight, onCommentPress }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { toggleLike } = useFeedActions();
    const { showError, showSuccess } = useToastMessage();

    const Icon = useMemo(() => {
        return item.postType === 'MEME' ? FEEDICONS.MemeIcon :
            item.postType === 'POLL' ? FEEDICONS.PollIcon :
                FEEDICONS.GenralIcon;
    }, [item.postType]);

    const [localLikeCount, setLocalLikeCount] = useState(
        item.likeCount ?? (item.stats?.likes ? parseInt(item.stats.likes) : 0)
    );
    const [localIsLiked, setLocalIsLiked] = useState(!!item.isLikedByUser);
    const [localCommentCount, setLocalCommentCount] = useState(
        item.commentCount ?? (item.stats?.comments ? parseInt(item.stats.comments) : 0)
    );
    const [isExpanded, setIsExpanded] = useState(false);
    const [showReportButton, setShowReportButton] = useState(false);

    const bottomSheetRef = useRef<BottomSheet>(null);
    const [flagPost] = useFlagPostMutation();
    const [votePoll] = useVotePollMutation();

    const hasMedia = item.postType !== 'POLL' && (item.mediaUrl || (item as any).image);
    const contentText = (item.postType === 'POLL' ? item.poll?.question : item.caption) || (item as any).content || '';

    // Computed values
    const stats = useMemo(() => ({
        views: item.viewCount ?? item.stats?.views ?? 0,
        shares: item.shareCount ?? item.stats?.shares ?? 0,
    }), [item.viewCount, item.shareCount, item.stats]);

    useEffect(() => {
        setLocalLikeCount(item.likeCount ?? (item.stats?.likes ? parseInt(item.stats.likes) : 0));
        setLocalIsLiked(!!item.isLikedByUser);
        setLocalCommentCount(item.commentCount ?? (item.stats?.comments ? parseInt(item.stats.comments) : 0));
        setIsExpanded(false);
    }, [item.likeCount, item.stats?.likes, item.stats?.comments, item.commentCount, item.isLikedByUser, item.id]);

    const handleLike = useCallback(() => {
        const newIsLiked = !localIsLiked;
        setLocalIsLiked(newIsLiked);
        setLocalLikeCount(prev => newIsLiked ? Number(prev) + 1 : Math.max(0, Number(prev) - 1));
        toggleLike(item.id, localIsLiked);
    }, [localIsLiked, item.id, toggleLike]);

    const handleReportPress = useCallback(() => {
        setShowReportButton(false);
        bottomSheetRef.current?.expand();
    }, []);

    const handleCommentPress = useCallback(() => {
        onCommentPress?.(item.id);
    }, [item.id, onCommentPress]);

    const handleVotePoll = useCallback(async (optionNumber: 1 | 2 | 3 | 4) => {
        try {
            await votePoll({ postId: item.id, optionNumber }).unwrap();
            showSuccess('Vote recorded successfully');
        } catch (error: any) {
            console.error('Error voting in poll:', error);
            showError(error?.data?.message || 'Failed to record vote');
        }
    }, [item.id, votePoll, showSuccess, showError]);

    const handleFlagPost = useCallback(async (reason: FlagReason) => {
        try {
            const res = await flagPost({ postId: item.id, reason, details: '' }).unwrap();
            bottomSheetRef.current?.close();
            showSuccess(res?.message || 'Post reported successfully');
        } catch (error: any) {
            console.error('Error flagging post:', error);
            showError(error?.data?.message || 'Failed to report post');
        }
    }, [item.id, flagPost, showSuccess, showError]);

    const reportReasons = useMemo(() => Object.values(FlagReason), []);

    return (
        <View style={[styles.container, cardHeight ? { height: cardHeight } : {}]}>
            <View>
                <PostHeader
                    item={item}
                    user={user}
                    Icon={Icon}
                    styles={styles}
                    themeColor={themeColor}
                    showReportButton={showReportButton}
                    setShowReportButton={setShowReportButton}
                    onReportPress={handleReportPress}
                />
                <PostContent
                    contentText={contentText}
                    styles={styles}
                    isExpanded={isExpanded}
                    setIsExpanded={setIsExpanded}
                    hasMedia={hasMedia}
                />
            </View>

            <PollView
                poll={item.poll}
                styles={styles}
                onVote={handleVotePoll}
                themeColor={themeColor}
            />
            <MediaView item={item} styles={styles} />

            {((item.postType !== 'POLL' && !item.mediaUrl && !(item as any).image) || item.postType === 'POLL') && (
                <BannerAdView style={{ flex: 1, height: 'auto' }} />
            )}

            <View style={{ marginTop: 'auto' }}>
                <PostStats
                    localIsLiked={localIsLiked}
                    localLikeCount={localLikeCount}
                    localCommentCount={localCommentCount}
                    views={stats.views}
                    shares={stats.shares}
                    styles={styles}
                    themeColor={themeColor}
                    onLike={handleLike}
                    onCommentPress={handleCommentPress}
                />
            </View>

            <CustomBottomSheet
                ref={bottomSheetRef}
                title="Report Post"
                snapPoints={['100%']}
            >
                <View style={styles.reportContainer}>
                    <Text style={styles.reportTitle}>Why are you reporting this post?</Text>
                    <Text style={styles.reportSubtitle}>
                        Your report is anonymous. If someone is in immediate danger, call local emergency services.
                    </Text>
                    <View style={styles.reasonsContainer}>
                        {reportReasons.map((reason) => (
                            <TouchableOpacity
                                key={reason}
                                style={styles.reasonItem}
                                onPress={() => handleFlagPost(reason)}
                                activeOpacity={0.7}
                            >
                                <View style={styles.reasonContent}>
                                    <FEEDICONS.DotIcon width={20} height={20} fill={themeColor.text} />
                                    <Text style={styles.reasonText}>
                                        {reason.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                                    </Text>
                                </View>
                                <FEEDICONS.RightIcon width={20} height={20} fill={themeColor.lightBlack} />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </CustomBottomSheet>
        </View>
    );
});

FeedPostComponent.displayName = 'FeedPostComponent';

export default FeedPostComponent;

// Constants for snap scroll
const CARD_WIDTH = width;
const CARD_MARGIN = 0;
const SNAP_INTERVAL = CARD_WIDTH;

// Optimized FlatList configuration
export const getFeedListProps = () => ({
    snapToInterval: SNAP_INTERVAL,
    snapToAlignment: 'start' as const,
    decelerationRate: 'fast' as const,
    removeClippedSubviews: true,
    maxToRenderPerBatch: 5,
    updateCellsBatchingPeriod: 50,
    initialNumToRender: 3,
    windowSize: 5,
    showsHorizontalScrollIndicator: false,
    pagingEnabled: false,
    getItemLayout: (data: any, index: number) => ({
        length: SNAP_INTERVAL,
        offset: SNAP_INTERVAL * index,
        index,
    }),
});

const createStyle = (themeColor: themeType) => StyleSheet.create({
    container: {
        width: CARD_WIDTH,
        borderRadius: 16,
        padding: 12,
        marginRight: CARD_MARGIN,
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
        backgroundColor: themeColor.gray,
    },
    userInfo: {
        flex: 1,
        marginLeft: 10,
    },
    userName: {
        color: themeColor.text,
        fontSize: 14,
        fontFamily: fontFamily.semifont,
    },
    handle: {
        color: themeColor.lightBlack,
        fontSize: 12,
    },
    headerRight: {
        alignItems: 'flex-end',
        flexDirection: 'row',
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: themeColor.cardBg,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    typeText: {
        color: themeColor.text,
        fontSize: 10,
        fontFamily: fontFamily.semifont,
    },
    content: {
        color: themeColor.text,
        fontSize: 14,
        lineHeight: 20,
        fontFamily: fontFamily.normalfont,
    },
    readMoreText: {
        color: themeColor.secondery,
        fontSize: 10,
        fontFamily: fontFamily.semifont,
    },
    imageContainer: {
        width: '100%',
        height: '70%',
        overflow: 'hidden',
        marginVertical: 12,
        position: 'relative',
        borderRadius: 10
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    pollContainer: {
        marginBottom: 12,
    },
    pollOptionsContainer: {
        width: '100%',
    },
    pollFooter: {
        marginTop: 8,
    },
    pollMeta: {
        color: themeColor.lightBlack,
        fontSize: 11,
        fontFamily: fontFamily.normalfont,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        color: themeColor.lightBlack,
        fontSize: 12,
    },
    reportButton: {
        position: 'absolute',
        top: 30,
        right: 1,
        width: 100,
        backgroundColor: themeColor.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: themeColor.text,
        zIndex: 1000,
    },
    reportText: {
        color: themeColor.text,
        fontSize: 14,
        fontFamily: fontFamily.normalfont,
    },
    reportContainer: {
        padding: 20,
    },
    reportTitle: {
        fontSize: 18,
        fontFamily: fontFamily.semifont,
        color: themeColor.text,
        marginBottom: 8,
    },
    reportSubtitle: {
        fontSize: 13,
        fontFamily: fontFamily.normalfont,
        color: themeColor.lightBlack,
        marginBottom: 24,
        lineHeight: 18,
    },
    reasonsContainer: {
        gap: 2,
    },
    reasonItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        paddingHorizontal: 12,
        backgroundColor: themeColor.cardBg,
        borderRadius: 12,
        marginBottom: 8,
    },
    reasonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    reasonText: {
        fontSize: 15,
        fontFamily: fontFamily.normalfont,
        color: themeColor.text,
    },
});
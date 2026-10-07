import { StyleSheet, Text, View, Image, TouchableOpacity, Pressable, ScrollView, Alert } from 'react-native'
import React, { useMemo, useCallback, useEffect, useState, useRef, memo } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
// import BannerAdView from '@/components/ads/BannerAdView';
import { fontSizes, useSharePost, width, formatDuration } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';
import { useFeedActions } from '@/hooks/useFeedActions';
import { navigate } from '@/utils/navigation.utils';
import CustomBottomSheet from '@/components/modals/CustomBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { FlagReason } from '@Interface/feed.type';
import { useDeletePostMutation, useUpdatePostMutation, useFlagPostMutation, useVotePollMutation, useVoteTriviaMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useToastMessage } from '@/hooks/useToastMessage';
import { TextInput, Modal, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { CheckIcon } from '@/assets/svg/AuthSvg';
import { TeamIcon } from '@/assets/svg/MainSvg';
import PollOption, { PollOptionsGrid } from '../liveChatComponent/PollOption';
import TriviaOption from '../liveChatComponent/TriviaOption';
import moment from 'moment';
import { IMAGES } from '@/assets';
// import { BannerAdSize } from 'react-native-google-mobile-ads';
import ImageViewing from 'react-native-image-viewing';
import LikesBottomSheet from '../../modals/LikesBottomSheet';

interface PostProps {
    item: {
        id: string;
        postType: 'REGULAR' | 'MEME' | 'POLL' | 'TRIVIA' | 'STATS' | 'NEWS' | 'ANALYSIS';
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
            expiresAt: string | null;
            isClosed: boolean;
            hasVoted: boolean;
            userVote: number | null;
        };
        trivia?: {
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
            correctOption: number;
            expiresAt: string | null;
            isClosed: boolean;
            hasVoted: boolean;
            userVote: number | null;
            isCorrect?: boolean;
            correctAnswerPoints?: number;
        };
        likeCount: number;
        commentCount: number;
        shareCount: number;
        viewCount: number;
        isLikedByUser?: boolean;
        stats?: {
            likes?: string;
            comments?: string;
            views?: string;
            shares?: string;
            statValue?: string;
            formattedValue?: string;
        };
        createdAt: string;
    },
    onCommentPress?: (postId: string) => void;
    onGuestAction?: () => void;
    isGuest?: boolean;
    isDetailView?: boolean;
    onLikesCountPress?: (postId: string) => void;
    isVisible?: boolean;
    onMediaLayout?: (frame: MediaFrame) => void;
    mediaOpacity?: number;
}

type MediaFrame = { x: number; y: number; width: number; height: number };

// Memoized sub-components for better performance
const PostHeader = memo(({
    item,
    user,
    Icon,
    styles,
    themeColor,
    showReportButton,
    setShowReportButton,
    onReportPress,
    onDeletePress,
    onEditPress,
    isGuest,
    onGuestAction,
}: any) => {
    const isOwner = user?.id === item.author?.id;
    const avatarSource = item.author?.profilePhoto ? { uri: item.author.profilePhoto } : (item.user?.avatar || IMAGES.normalUser);
    const name = item.author?.fullName || item.user?.name || 'Unknown User';
    const handle = item.author?.username ? `@${item.author.username}` : (item.user?.handle || '');
    const createdAt = item.createdAt;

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
                {/* <Text style={styles.handle}>{handle}</Text> */}
                <Text style={styles.handle}>{moment(createdAt).fromNow()}</Text>
            </Pressable>
            <View style={styles.headerRight}>
                {(item.postType !== 'REGULAR' || (item.postType === 'REGULAR' && item.mediaType && item.mediaType !== 'GIF')) && (
                    <View style={styles.typeBadge}>
                        <Icon width={14} height={14} fill={themeColor.text} />
                        <Text style={styles.typeText}>{item.postType === 'REGULAR' ? item.mediaType : (item.postType || 'POST')}</Text>
                    </View>
                )}
                <View style={{ position: 'relative' }}>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => {
                            if (isGuest) {
                                onGuestAction?.()
                                return
                            }
                            setShowReportButton(!showReportButton)
                        }}
                    >
                        <FEEDICONS.ThreeDotIcon width={24} height={24} fill={themeColor.text} />
                    </TouchableOpacity>
                    {showReportButton && (
                        <View style={styles.reportButton}>
                            {isOwner ? (
                                <>
                                    <TouchableOpacity
                                        onPress={onEditPress}
                                        style={{ paddingVertical: 4 }}
                                    >
                                        <Text style={styles.reportText}>Edit</Text>
                                    </TouchableOpacity>
                                    <View style={{ height: 1, backgroundColor: themeColor.lightBlack + '33', marginVertical: 4 }} />
                                    <TouchableOpacity
                                        onPress={onDeletePress}
                                        style={{ paddingVertical: 4 }}
                                    >
                                        <Text style={styles.deleteText}>Delete</Text>
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <TouchableOpacity
                                    onPress={onReportPress}
                                >
                                    <Text style={styles.reportText}>Report</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
});

PostHeader.displayName = 'PostHeader';

const PostContent = memo(({ contentText, styles, isExpanded, setIsExpanded, hasMedia, isDetailView, onReadMore, postType }: any) => {
    if (postType === 'TRIVIA') return null;

    if (isDetailView) {
        return <Text style={[styles.content, { marginBottom: 10 }]}>{contentText}</Text>;
    }
    if (hasMedia) {
        return (
            <View>
                <View>
                    <Text style={styles.content} numberOfLines={isExpanded ? undefined : 2}>
                        {contentText}
                    </Text>
                    {contentText.length > 40 && !isExpanded && (
                        <TouchableOpacity onPress={onReadMore}>
                            <Text style={styles.readMoreText}>Read More</Text>
                        </TouchableOpacity>
                    )}
                    {isExpanded && (
                        <TouchableOpacity onPress={() => setIsExpanded(false)}>
                            <Text style={styles.readMoreText}>Read Less</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        );
    }
    return <Text style={[styles.content, { marginBottom: 10 }]}>{contentText}</Text>;
});

PostContent.displayName = 'PostContent';

const PollView = memo(({ poll, styles, onVote, themeColor, author }: any) => {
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


    const formattedTime = formatDuration(timeLeft);


    const isExpired = poll.expiresAt ? timeLeft <= 0 || poll.isClosed : poll.isClosed;

    const options = useMemo(() => {
        return [
            { label: poll.option1, votes: Number(poll.option1Votes || 0), number: 1 },
            { label: poll.option2, votes: Number(poll.option2Votes || 0), number: 2 },
            { label: poll.option3, votes: Number(poll.option3Votes || 0), number: 3 },
            { label: poll.option4, votes: Number(poll.option4Votes || 0), number: 4 },
        ].filter(opt => opt.label !== null && opt.label !== '');
    }, [poll]);

    const totalVotes = useMemo(() => {
        const calculatedTotal = options.reduce((acc, opt) => acc + opt.votes, 0);
        return calculatedTotal > 0 ? calculatedTotal : Number(poll.totalVotes || 0);
    }, [options, poll.totalVotes]);

    const revealed = !!poll.hasVoted || isExpired;

    const creatorName = poll.creator?.username || author?.username || 'Admin';

    return (
        <View style={styles.pollContainer}>
            <PollOptionsGrid>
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
            </PollOptionsGrid>

            <View style={styles.pollFooter}>
                <Text style={styles.pollMeta}>
                    {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
                    {` • Created by: ${creatorName}`}

                    {poll.expiresAt && timeLeft > 0 && !poll.isClosed && (
                        <Text style={styles.pollTime}>
                            {' • Ends in: '}{formattedTime}
                        </Text>
                    )}

                    {isExpired && (
                        <Text style={styles.pollClosed}>
                            {' • Poll Closed'}
                        </Text>
                    )}
                </Text>
            </View>

        </View>
    );
});

PollView.displayName = 'PollView';

const TriviaView = memo(({ trivia, styles, onVote, themeColor, author, isCreator }: any) => {
    if (!trivia) return null;

    const [timeLeft, setTimeLeft] = useState<number>(0);

    useEffect(() => {
        const calculateTimeLeft = () => {
            if (!trivia.expiresAt) return 0;
            const now = new Date().getTime();
            const expires = new Date(trivia.expiresAt).getTime();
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
    }, [trivia.expiresAt]);

    const isExpired = trivia.expiresAt ? timeLeft <= 0 || trivia.isClosed : trivia.isClosed;

    const options = useMemo(() => {
        return [
            { label: trivia.option1, votes: trivia.option1Votes, number: 1 },
            { label: trivia.option2, votes: trivia.option2Votes, number: 2 },
            { label: trivia.option3, votes: trivia.option3Votes, number: 3 },
            { label: trivia.option4, votes: trivia.option4Votes, number: 4 },
        ].filter(opt => opt.label !== null && opt.label !== '');
    }, [trivia]);

    const totalVotes = trivia.totalVotes || 0;
    const hasVoted = trivia.hasVoted || isExpired;

    const creatorName = trivia.creator?.username || author?.username || 'Admin';

    return (
        <View style={styles.triviaContainer}>
            <View style={styles.triviaHeader}>
                <Text style={styles.triviaTitle}>🔥 Trivia Time!   <Text style={styles.triviaSubtitle}>Answer to earn coins</Text></Text>
            </View>
            <Text style={styles.triviaQuestion}>{trivia.question}</Text>

            <View style={styles.triviaOptionsContainer}>
                {options.map((opt) => {
                    const percentage = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
                    const isCorrect = opt.number === trivia.correctOption;
                    const isUserAnswer = opt.number === trivia.userVote;

                    return (
                        <TriviaOption
                            key={opt.number}
                            label={opt.label!}
                            percent={percentage}
                            votes={opt.votes}
                            revealed={hasVoted}
                            onPress={() => {
                                if (!trivia.hasVoted && !isExpired && !isCreator) {
                                    onVote(opt.number);
                                }
                            }}
                            isCorrect={isCorrect}
                            isUserAnswer={isUserAnswer}
                            correctAnswerPoints={trivia.correctAnswerPoints}
                        />
                    );
                })}
            </View>

            <View style={styles.triviaFooter}>
                <Text style={styles.triviaMeta}>
                    {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
                    {trivia?.correctAnswerPoints ? ` • Get ${trivia.correctAnswerPoints} points for your insight!` : ''}
                    {` • Created by: ${creatorName}`}
                    {trivia.expiresAt && timeLeft > 0 && !trivia.isClosed ? (
                        <Text style={styles.pollTime}>
                            {` • Ends in: ${formatDuration(timeLeft)}`}
                        </Text>
                    ) : ''}
                    {isExpired ? (
                        <Text style={styles.pollClosed}>
                            {' • Trivia Closed'}
                        </Text>
                    ) : ''}
                </Text>
                {hasVoted && trivia.userVote !== undefined && (
                    <Text style={[styles.triviaResult, trivia.userVote === trivia.correctOption ? styles.triviaCorrect : styles.triviaIncorrect]}>
                        {trivia.userVote === trivia.correctOption ? 'Correct!' : 'Wrong answer'}
                    </Text>
                )}
            </View>
        </View>
    );
});

TriviaView.displayName = 'TriviaView';

const MediaView = memo(({ item, styles, isDetailView, onImagePress, isVisible, onMediaLayout, mediaOpacity = 1 }: any) => {
    const mediaRef = useRef<View>(null);
    const [isPausedByUser, setIsPausedByUser] = useState(false);
    const [playbackFeedback, setPlaybackFeedback] = useState<'pause' | 'play' | null>(null);
    const playbackFeedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const shouldAutoPlay = Boolean(isDetailView || isVisible);

    const reportFrame = useCallback((callback?: (frame: MediaFrame) => void) => {
        mediaRef.current?.measureInWindow((x, y, width, height) => {
            if (width > 0 && height > 0) callback?.({ x, y, width, height });
        });
    }, []);

    useEffect(() => {
        if (!shouldAutoPlay) {
            setIsPausedByUser(false);
            setPlaybackFeedback(null);
        }
    }, [shouldAutoPlay]);

    useEffect(() => () => {
        if (playbackFeedbackTimer.current) clearTimeout(playbackFeedbackTimer.current);
    }, []);

    const showPlaybackFeedback = useCallback((isPaused: boolean) => {
        if (playbackFeedbackTimer.current) clearTimeout(playbackFeedbackTimer.current);

        setPlaybackFeedback(isPaused ? 'pause' : 'play');
        playbackFeedbackTimer.current = setTimeout(() => {
            playbackFeedbackTimer.current = null;
            setPlaybackFeedback(null);
        }, 650);
    }, []);

    const handleVideoPress = useCallback((event: any) => {
        event.stopPropagation();
        setIsPausedByUser((wasPaused) => {
            const isNowPaused = !wasPaused;
            showPlaybackFeedback(isNowPaused);
            if (__DEV__) {
                console.debug('[FeedPost] video_playback_toggled', { isPaused: isNowPaused });
            }
            return isNowPaused;
        });
    }, [showPlaybackFeedback]);

    if (item.postType === 'POLL' || item.postType === 'TRIVIA' || (!item.mediaUrl && !(item as any).image)) return null;

    return (
        <View
            ref={mediaRef}
            onLayout={() => requestAnimationFrame(() => reportFrame(onMediaLayout))}
            style={[
                styles.imageContainer,
                isDetailView ? styles.imageContainerDetail : styles.imageContainerFeed,
                { opacity: mediaOpacity },
            ]}
        >
            {item.mediaType === 'VIDEO' ? (
                <View style={styles.videoTouchTarget}>
                    <Video
                        source={{ uri: item.mediaUrl || (item as any).image }}
                        style={styles.postImage}
                        resizeMode="cover"
                        repeat
                        paused={!shouldAutoPlay || isPausedByUser}
                        muted
                        controls={false}
                        playWhenInactive={false}
                        ignoreSilentSwitch="obey"
                    />
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={isPausedByUser ? 'Play video' : 'Pause video'}
                        onPress={handleVideoPress}
                        style={styles.videoPressTarget}
                    />
                    {shouldAutoPlay && (playbackFeedback || isPausedByUser) && (
                        <View pointerEvents="none" style={styles.videoPlaybackIndicator}>
                            <Text style={styles.videoPlaybackIcon}>
                                {playbackFeedback === 'pause' ? 'Ⅱ' : '▶'}
                            </Text>
                        </View>
                    )}
                </View>
            ) : (
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={(event) => {
                        event.stopPropagation();
                        reportFrame(onImagePress);
                    }}
                    style={{ width: '100%', height: '100%' }}
                >
                    <FastImage
                        source={item.mediaUrl ? { uri: item.mediaUrl, priority: FastImage.priority.normal } : (item as any).image}
                        style={styles.postImage}
                        resizeMode='contain'
                    />
                </TouchableOpacity>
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
    onCommentPress,
    onShare,
    onLikesCountPress
}: any) => (
    <View style={styles.statsContainer}>
        <View style={styles.statItem}>
            <TouchableOpacity onPress={onLike}>
                <FEEDICONS.FireIcon
                    width={20}
                    height={20}
                    fill={localIsLiked ? '#C51A1A' : undefined}
                    stroke={localIsLiked ? '#C51A1A' : themeColor.text}
                />
            </TouchableOpacity>
            <TouchableOpacity onPress={onLikesCountPress}>
                <Text style={[styles.statText, localIsLiked && { color: '#C51A1A' }]}>
                    {localLikeCount}
                </Text>
            </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.statItem} onPress={onCommentPress}>
            <FEEDICONS.CommentIcon width={20} height={20} fill={themeColor.text} />
            <Text style={styles.statText}>{localCommentCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.statItem} onPress={onShare}>
            <FEEDICONS.ShareIcon width={20} height={20} stroke={themeColor.text} />
            <Text style={styles.statText}>{shares}</Text>
        </TouchableOpacity>
        <View style={[styles.statItem, { opacity: 0.5 }]}>
            <FEEDICONS.ViewIcon width={20} height={20} stroke={themeColor.text} />
            <Text style={styles.statText}>{views}</Text>
        </View>
    </View>
));

PostStats.displayName = 'PostStats';

const FeedPostComponent = memo(({ item, onCommentPress, onGuestAction, isGuest, isDetailView, onLikesCountPress, isVisible, onMediaLayout, mediaOpacity }: PostProps) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { toggleLike } = useFeedActions();
    const { showError, showSuccess } = useToastMessage();
    const { sharePost } = useSharePost();

    const Icon = useMemo(() => {
        if (item.postType === 'MEME') return FEEDICONS.MemeIcon;
        if (item.postType === 'POLL') return FEEDICONS.PollIcon;
        if (item.postType === 'TRIVIA') return FEEDICONS.TriviaIcon;
        if (item.postType === 'STATS') return FEEDICONS.StatsIcon;
        if (item.postType === 'NEWS') return FEEDICONS.NewsIcon;
        if (item.postType === 'ANALYSIS') return FEEDICONS.Analysis;
        if (item.postType === 'REGULAR') {
            if (item.mediaType === 'IMAGE') return FEEDICONS.GenralIcon;
            if (item.mediaType === 'VIDEO') return FEEDICONS.ViewIcon;
        }
        return FEEDICONS.GenralIcon;
    }, [item.postType, item.mediaType]);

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
    const likesBottomSheetRef = useRef<BottomSheet>(null);
    const [flagPost] = useFlagPostMutation();
    const [votePoll] = useVotePollMutation();
    const [voteTrivia] = useVoteTriviaMutation();
    const [deletePost] = useDeletePostMutation();
    const [updatePost, { isLoading: isUpdating }] = useUpdatePostMutation();

    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [editCaption, setEditCaption] = useState('');
    const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);

    const hasMedia = (item.postType !== 'POLL' && item.postType !== 'TRIVIA') && (item.mediaUrl || (item as any).image);
    const contentText = (item.postType === 'POLL' ? item.poll?.question : item.postType === 'TRIVIA' ? item.trivia?.question : item.caption) || (item as any).content || '';

    // Computed values
    const stats = useMemo(() => ({
        views: item.viewCount ?? item.stats?.views ?? 0,
        shares: item.shareCount ?? item.stats?.shares ?? 0,
    }), [item.viewCount, item.shareCount, item.stats]);

    /*
     * Feed ads are temporarily disabled. Keep the original sizing logic
     * commented for a low-risk re-enable.
     *
     * const adSize = useMemo(() => {
     *     if (item.postType === 'POLL' || item.postType === 'TRIVIA') {
     *         return BannerAdSize.BANNER;
     *     } else if (!item.mediaUrl && !(item as any).image) {
     *         return BannerAdSize.MEDIUM_RECTANGLE;
     *     } else if (item.mediaUrl || (item as any).image) {
     *         return BannerAdSize.BANNER;
     *     }
     *     return null;
     * }, [item.mediaUrl, (item as any).image, item.postType]);
     */

    useEffect(() => {
        setLocalLikeCount(item.likeCount ?? (item.stats?.likes ? parseInt(item.stats.likes) : 0));
        setLocalIsLiked(!!item.isLikedByUser);
        setLocalCommentCount(item.commentCount ?? (item.stats?.comments ? parseInt(item.stats.comments) : 0));
        setIsExpanded(false);
    }, [item.likeCount, item.stats?.likes, item.stats?.comments, item.commentCount, item.isLikedByUser, item.id]);

    useEffect(() => {
        if (!isVisible && showReportButton) {
            setShowReportButton(false);
        }
    }, [isVisible, showReportButton]);

    const handleLike = useCallback(async () => {
        const newIsLiked = !localIsLiked;
        setLocalIsLiked(newIsLiked);
        setLocalLikeCount(prev => newIsLiked ? Number(prev) + 1 : Math.max(0, Number(prev) - 1));
        toggleLike(item.id, localIsLiked);
    }, [localIsLiked, item.id, toggleLike, isGuest, onGuestAction]);

    const handleReportPress = useCallback(() => {
        setShowReportButton(false);
        bottomSheetRef.current?.expand();
    }, []);
    const handleDeletePress = useCallback(() => {
        setShowReportButton(false);
        Alert.alert(
            'Delete Post',
            'Are you sure you want to delete this post?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deletePost(item.id).unwrap();
                            showSuccess('Post deleted successfully');
                        } catch (error: any) {
                            console.error('Error deleting post:', error);
                            showError(error?.data?.message || 'Failed to delete post');
                        }
                    }
                }
            ]
        );
    }, [item.id, deletePost, showSuccess, showError]);

    const handleEditPress = useCallback(() => {
        setShowReportButton(false);
        setEditCaption(item.caption || '');
        setIsEditModalVisible(true);
    }, [item.caption]);

    const handleUpdatePost = async () => {
        try {
            await updatePost({ postId: item.id, caption: editCaption }).unwrap();
            setIsEditModalVisible(false);
            showSuccess('Post updated successfully');
        } catch (error: any) {
            console.error('Error updating post:', error);
            showError(error?.data?.message || 'Failed to update post');
        }
    };

    const handleCommentPress = useCallback(() => {
        onCommentPress?.(item.id);
    }, [item.id, onCommentPress, isGuest, onGuestAction]);

    const handleShare = useCallback(async () => {
        sharePost(item.id, item.caption || item.poll?.question || item.trivia?.question || '');
    }, [item.id, item.caption, item.poll?.question, item.trivia?.question, sharePost, isGuest, onGuestAction]);

    const handleVotePoll = useCallback(async (optionNumber: 1 | 2 | 3 | 4) => {
        try {
            await votePoll({ postId: item.id, optionNumber }).unwrap();
            showSuccess('Vote recorded successfully');
        } catch (error: any) {
            console.error('Error voting in poll:', error);
            showError(error?.data?.message || 'Failed to record vote');
        }
    }, [item.id, votePoll, showSuccess, showError, isGuest, onGuestAction]);

    const handleVoteTrivia = useCallback(async (optionNumber: 1 | 2 | 3 | 4) => {
        if (user?.id && item.author?.id && user.id === item.author.id) {
            showError('You cannot answer your own trivia question');
            return;
        }
        try {
            await voteTrivia({ postId: item.id, optionNumber }).unwrap();
            showSuccess('Answer submitted successfully');
        } catch (error: any) {
            console.error('Error voting in trivia:', error);
            showError(error?.data?.message || 'Failed to submit answer');
        }
    }, [item.id, item.author?.id, user?.id, voteTrivia, showSuccess, showError, isGuest, onGuestAction]);

    const handlePostPress = useCallback((sourceFrame?: MediaFrame) => {
        if (!isDetailView) {
            setShowReportButton(false);
            const heroImageUri = item.mediaUrl || (typeof (item as any).image === 'string' ? (item as any).image : undefined);
            if (sourceFrame && heroImageUri) {
                navigate('PostDetailScreen', {
                    postId: item.id,
                    initialPost: item,
                    heroImageUri,
                    heroSourceFrame: sourceFrame,
                });
                return;
            }
            navigate('PostDetailScreen', { postId: item.id });
        }
    }, [isDetailView, item, item.id]);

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

    const PostWrapper = isDetailView ? View : TouchableOpacity;
    const postWrapperProps = isDetailView ? {} : { activeOpacity: 0.9, onPress: handlePostPress };

    return (
        <View style={[styles.container, isDetailView && styles.detailContainer]}>
            <PostWrapper
                {...(postWrapperProps as any)}
            >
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
                        onDeletePress={handleDeletePress}
                        onEditPress={handleEditPress}
                        isGuest={isGuest}
                        onGuestAction={onGuestAction}
                    />
                    {item.postType === 'STATS' && (item.stats?.statValue != null || item.stats?.formattedValue != null) && (
                        <View style={styles.statValueContainer}>
                            <Text style={[styles.statValueText, { color: themeColor.text }]}>
                                {item.stats?.formattedValue ?? item.stats?.statValue}
                            </Text>
                        </View>
                    )}
                    <PostContent
                        contentText={contentText}
                        styles={styles}
                        isExpanded={isExpanded}
                        setIsExpanded={setIsExpanded}
                        hasMedia={hasMedia}
                        isDetailView={isDetailView}
                        onReadMore={handlePostPress}
                        postType={item.postType}
                    />
                </View>

                <PollView
                    poll={item.poll}
                    styles={styles}
                    onVote={handleVotePoll}
                    themeColor={themeColor}
                    author={item.author}
                />
                <TriviaView
                    trivia={item.trivia}
                    styles={styles}
                    onVote={handleVoteTrivia}
                    themeColor={themeColor}
                    author={item.author}
                    isCreator={!!(user?.id && item.author?.id && user.id === item.author.id)}
                />
                <MediaView
                    item={item}
                    styles={styles}
                    isDetailView={isDetailView}
                    onImagePress={(sourceFrame: MediaFrame) => {
                        isDetailView ? setIsImageViewerVisible(true) : handlePostPress(sourceFrame)
                    }}
                    isVisible={isVisible}
                    onMediaLayout={onMediaLayout}
                    mediaOpacity={mediaOpacity}
                />
            </PostWrapper>

            <ImageViewing
                images={item.mediaUrl ? [{ uri: item.mediaUrl }] : [(item as any).image]}
                imageIndex={0}
                visible={isImageViewerVisible}
                onRequestClose={() => setIsImageViewerVisible(false)}
            />

            {/* Removed ad from here to show below PostStats */}

            <View style={{ marginTop: 10 }}>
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
                    onShare={handleShare}
                    onLikesCountPress={onLikesCountPress ? () => onLikesCountPress(item.id) : () => likesBottomSheetRef.current?.expand()}
                    isDetailView={isDetailView}
                />
            </View>

            {/* Feed banner ads are temporarily disabled. */}

            {!onLikesCountPress && (
                <LikesBottomSheet
                    ref={likesBottomSheetRef}
                    postId={item.id}
                />
            )}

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

            <Modal
                visible={isEditModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setIsEditModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Edit Caption</Text>
                            <TouchableOpacity onPress={() => setIsEditModalVisible(false)}>
                                <FEEDICONS.CrossIcon width={24} height={24} fill={themeColor.text} />
                            </TouchableOpacity>
                        </View>
                        <TextInput
                            style={styles.captionInput}
                            multiline
                            value={editCaption}
                            onChangeText={setEditCaption}
                            placeholder="Write a caption..."
                            placeholderTextColor={themeColor.lightBlack}
                            maxLength={2000}
                        />
                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setIsEditModalVisible(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.saveButton]}
                                onPress={handleUpdatePost}
                                disabled={isUpdating}
                            >
                                {isUpdating ? (
                                    <ActivityIndicator size="small" color="#FFF" />
                                ) : (
                                    <Text style={styles.saveButtonText}>Save</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View >
    );
});

FeedPostComponent.displayName = 'FeedPostComponent';

export default FeedPostComponent;

const CARD_WIDTH = width;

const createStyle = (themeColor: themeType) => StyleSheet.create({
    container: {
        width: CARD_WIDTH,
        padding: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: `${themeColor.lightBlack}26`,
    },
    detailContainer: {
        borderBottomWidth: 0,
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
    statValueContainer: {
        marginBottom: 8,
    },
    statValueText: {
        fontSize: 16,
        fontFamily: fontFamily.mediumfont,
    },
    imageContainer: {
        width: '100%',
        overflow: 'hidden',
        marginVertical: 12,
        position: 'relative',
        borderRadius: 10
    },
    imageContainerDetail: {
        height: 300,
    },
    imageContainerFeed: {
        aspectRatio: 16 / 9,
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    videoTouchTarget: {
        width: '100%',
        height: '100%',
        position: 'relative',
    },
    videoPressTarget: {
        ...StyleSheet.absoluteFillObject,
    },
    videoPlaybackIndicator: {
        position: 'absolute',
        alignSelf: 'center',
        top: '42%',
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: 'rgba(0,0,0,0.56)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    videoPlaybackIcon: {
        color: '#FFFFFF',
        fontSize: 20,
        marginLeft: 3,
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
    triviaContainer: {
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(218, 218, 218, 0.5)',
        backgroundColor: themeColor.primaryLight,
        borderRadius: 16,
    },
    triviaHeader: {
        // borderBottomWidth: 1,
        // borderColor: themeColor.secondery,
        // backgroundColor: 'rgba(158, 29, 29, 0.2)',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    triviaTitle: {
        color: themeColor.text,
        fontSize: fontSizes.FONT18,
        fontFamily: fontFamily.semifont,
    },
    triviaSubtitle: {
        color: themeColor.lightBlack,
        fontSize: fontSizes.FONT14,
        fontFamily: fontFamily.normalfont,
    },
    triviaQuestion: {
        color: themeColor.text,
        fontSize: fontSizes.FONT14,
        fontFamily: fontFamily.mediumfont,
        marginVertical: 12,
        paddingHorizontal: 15,
    },
    triviaOptionsContainer: {
        width: '100%',
        paddingHorizontal: 15,
    },
    triviaFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 12,
        paddingHorizontal: 15,
    },
    triviaMeta: {
        color: themeColor.lightBlack,
        fontSize: 11,
        fontFamily: fontFamily.normalfont,
    },
    triviaResult: {
        fontSize: 11,
        fontFamily: fontFamily.semifont,
    },
    triviaCorrect: {
        color: '#4CAF50',
    },
    triviaIncorrect: {
        color: '#F44336',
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
    deleteText: {
        color: '#F44336',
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        backgroundColor: themeColor.cardBg,
        borderRadius: 16,
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    modalTitle: {
        fontSize: 18,
        fontFamily: fontFamily.semifont,
        color: themeColor.text,
    },
    captionInput: {
        backgroundColor: themeColor.primary,
        borderRadius: 12,
        padding: 12,
        color: themeColor.text,
        fontSize: 14,
        fontFamily: fontFamily.normalfont,
        minHeight: 120,
        textAlignVertical: 'top',
    },
    modalFooter: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 20,
        gap: 12,
    },
    modalButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
        minWidth: 80,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: 'transparent',
    },
    saveButton: {
        backgroundColor: themeColor.secondery,
    },
    cancelButtonText: {
        color: themeColor.text,
        fontFamily: fontFamily.mediumfont,
    },
    saveButtonText: {
        color: '#FFF',
        fontFamily: fontFamily.mediumfont,
    },

    pollTime: {
        color: themeColor.secondery, // 👈 secondary color
    },

    pollClosed: {
        color: themeColor.red, // optional (red / muted)
    },
    verticalStatsContainer: {
        position: 'absolute',
        right: 12,
        top: '40%',
        alignItems: 'center',
        gap: 20,
        backgroundColor: 'rgba(0,0,0,0.1)',
        paddingVertical: 15,
        paddingHorizontal: 8,
        borderRadius: 30,
    },
    verticalStatItem: {
        alignItems: 'center',
        gap: 4,
    },
    verticalStatText: {
        color: themeColor.text,
        fontSize: 10,
        fontFamily: fontFamily.mediumfont,
    },
});

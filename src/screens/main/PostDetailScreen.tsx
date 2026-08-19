import { StyleSheet, Text, View, Image, TouchableOpacity, ActivityIndicator, FlatList, TextInput, Platform, Alert, BackHandler } from 'react-native';
import React, { useMemo, useState, useCallback, memo, useRef } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import MainHeader from '@/components/headers/MainHeader';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { GalleryIcon, GifIcon, CloseIcon } from '@/assets/svg/UploadSvg';
import ImagePicker from 'react-native-image-crop-picker';
import { uploadFileToS3 } from '@/utils/s3Upload.utils';
import { useGetCommentPresignedUrlMutation, useUploadCommentMediaMutation, useUpdateCommentMutation, useDeleteCommentMutation, useCommentPostMutation, useGetPostByIdQuery, useGetCommentsQuery, useLazyGetCommentRepliesQuery, useLikeCommentMutation, useUnlikeCommentMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useToastMessage } from '@/hooks/useToastMessage';
import FeedPostComponent from '@/components/layout/feedComponent/FeedPostComponent';
import { IMAGES } from '@/assets';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { fontFamily } from '@/utils/fontIcon.utils';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import LikesBottomSheet from '@/components/modals/LikesBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { height } from '@/utils/helper.utils';
import StackHeader from '@/components/headers/StackHeader';
import FastImage from '@d11/react-native-fast-image';
import { navigate } from '@/utils/navigation.utils';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

dayjs.extend(relativeTime);

// Memoized Comment Item Component with optimizations
const CommentItem = memo(({
    item,
    postId,
    isReply = false,
    onReply,
    onEdit,
    onDelete,
    onDeleteSuccess,
    onProfilePress,
    level = 0,
    themeColor,
    styles,
    userId,
    onLikesCountPress
}: {
    item: any;
    postId: string;
    isReply?: boolean;
    onReply: (comment: any, onSuccess?: (newComment: any) => void) => void;
    onEdit: (comment: any) => void;
    onDelete: (commentId: string, onSuccess?: () => void) => void;
    onDeleteSuccess?: (commentId: string) => void;
    onProfilePress?: (userId: string) => void;
    level?: number;
    themeColor: themeType;
    styles: any;
    userId?: string;
    onLikesCountPress: (id: string) => void;
}) => {
    const [extraReplies, setExtraReplies] = useState<any[]>([]);
    const [deletedReplyIds, setDeletedReplyIds] = useState<Set<string>>(new Set());
    const [getReplies, { isLoading: isFetchingReplies }] = useLazyGetCommentRepliesQuery();
    const [hasLoadedExtra, setHasLoadedExtra] = useState(false);
    const [showReplies, setShowReplies] = useState(false);
    const [likeComment] = useLikeCommentMutation();
    const [unlikeComment] = useUnlikeCommentMutation();

    const allReplies = useMemo(() => {
        if (!showReplies) return [];

        // Filter out locally deleted IDs from both lists
        const baseReplies = (item.replies || []).filter((r: any) => !deletedReplyIds.has(r.id));
        const manualReplies = extraReplies.filter((r: any) => !deletedReplyIds.has(r.id));

        const combined = [...manualReplies, ...baseReplies]; // Show manual/new replies first

        // Ensure uniqueness by ID
        const uniqueMap = new Map();
        combined.forEach(reply => {
            if (!uniqueMap.has(reply.id)) {
                uniqueMap.set(reply.id, reply);
            }
        });

        return Array.from(uniqueMap.values());
    }, [showReplies, item.replies, extraReplies, deletedReplyIds]);

    const showViewReplies = !showReplies && item.replyCount > 0;
    const showLoadMore = showReplies && allReplies.length < item.replyCount && !hasLoadedExtra;
    const showHideReplies = showReplies && allReplies.length > 0;

    const handleLoadMore = useCallback(async () => {
        if (isFetchingReplies) return;

        try {
            const lastReplyId = allReplies[allReplies.length - 1]?.id;
            const res = await getReplies({
                commentId: item.id,
                beforeId: lastReplyId
            }).unwrap();

            if (res && Array.isArray(res)) {
                if (res.length > 0) {
                    setExtraReplies(prev => [...prev, ...res]);
                } else {
                    setHasLoadedExtra(true);
                }
            }
        } catch (error) {
            console.error('Failed to load more replies:', error);
        }
    }, [allReplies, getReplies, item.id, isFetchingReplies]);

    const handleDeleteReply = useCallback((commentId: string) => {
        setDeletedReplyIds(prev => {
            const next = new Set(prev);
            next.add(commentId);
            return next;
        });
        setExtraReplies(prev => prev.filter(reply => reply.id !== commentId));
    }, []);

    const handleDeleteClick = useCallback((commentId: string) => {
        onDelete(commentId, () => {
            onDeleteSuccess?.(commentId);
        });
    }, [onDelete, onDeleteSuccess]);

    const toggleReplies = useCallback(() => {
        setShowReplies(prev => !prev);
    }, []);

    const handleReplyPress = useCallback(() => {
        onReply(item, (newComment: any) => {
            setExtraReplies(prev => [newComment, ...prev]);
            setShowReplies(true);
        });
    }, [item, onReply]);

    const handleLike = async () => {
        try {
            if (item.isLikedByUser) {
                await unlikeComment({ commentId: item.id, postId }).unwrap();
            } else {
                await likeComment({ commentId: item.id, postId }).unwrap();
            }
        } catch (error) {
            console.error('Failed to like/unlike comment:', error);
        }
    };

    return (
        <View style={[styles.commentItem, isReply && styles.replyCommentItem]}>
            <TouchableOpacity activeOpacity={0.8} onPress={() => onProfilePress?.(item.author?.id)}>
                <FastImage
                    source={item.author?.profilePhoto ? { uri: item.author.profilePhoto, priority: FastImage.priority.high } : IMAGES.normalUser}
                    style={isReply ? styles.replyAvatar : styles.commentAvatar}
                />
            </TouchableOpacity>
            <View style={styles.commentContentContainer}>
                <View style={styles.commentHeader}>
                    <Text style={styles.commentfullName} numberOfLines={1}>
                        {item.author?.fullName || 'User'}
                    </Text>
                    <Text style={styles.commentTime}>{dayjs(item.createdAt).fromNow()}</Text>
                </View>
                <Text style={styles.commentText}>{item.content}</Text>
                {item.mediaUrl && (
                    <FastImage
                        source={{ uri: item.mediaUrl, priority: FastImage.priority.high }}
                        style={styles.commentImage}
                        resizeMode="contain"
                    />
                )}

                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={styles.likeContainer}
                        onPress={handleLike}
                    >
                        <FEEDICONS.FireIcon
                            width={16}
                            height={16}
                            fill={item.isLikedByUser ? "#C51A1A" : "none"}
                            stroke={item.isLikedByUser ? "#C51A1A" : themeColor.gray}
                        />
                        {item.likeCount > 0 && (
                            <Text style={[styles.likeText, item.isLikedByUser && { color: "#C51A1A" }]}>{item.likeCount}</Text>
                        )}
                    </TouchableOpacity>
                    {level <= 2 && (
                        <TouchableOpacity
                            style={styles.replyButton}
                            onPress={handleReplyPress}
                            hitSlop={{ top: vs(10), bottom: vs(10), left: s(10), right: s(10) }}
                        >
                            <Text style={styles.replyText}>Reply</Text>
                        </TouchableOpacity>
                    )}
                    {item.author?.id === userId && (
                        <>
                            <TouchableOpacity
                                style={styles.replyButton}
                                onPress={() => onEdit(item)}
                            >
                                <Text style={styles.replyText}>Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.replyButton}
                                onPress={() => handleDeleteClick(item.id)}
                            >
                                <Text style={[styles.replyText, { color: '#C51A1A' }]}>Delete</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>

                {/* Replies List */}
                {allReplies.length > 0 && (
                    <View style={styles.repliesList}>
                        {allReplies.map((reply: any) => (
                            <CommentItem
                                key={reply.id}
                                item={reply}
                                postId={postId}
                                isReply={true}
                                onReply={level === 1 ? (replyItem: any) => {
                                    onReply({ ...replyItem, id: item.id }, (newComment: any) => {
                                        setExtraReplies(prev => [newComment, ...prev]);
                                        setShowReplies(true);
                                    });
                                } : onReply}
                                level={level + 1}
                                themeColor={themeColor}
                                styles={styles}
                                userId={userId}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onDeleteSuccess={handleDeleteReply}
                                onProfilePress={onProfilePress}
                                onLikesCountPress={onLikesCountPress}
                            />
                        ))}
                    </View>
                )}

                {/* View Initial Replies Button */}
                {showViewReplies && (
                    <TouchableOpacity
                        style={styles.loadMoreButton}
                        onPress={toggleReplies}
                        hitSlop={{ top: vs(10), bottom: vs(10), left: s(10), right: s(10) }}
                    >
                        <View style={styles.loadMoreLine} />
                        <Text style={styles.loadMoreText}>
                            View {item.replyCount} {item.replyCount === 1 ? 'reply' : 'replies'}
                        </Text>
                    </TouchableOpacity>
                )}

                {/* Load More Replies Button */}
                {showLoadMore && (
                    <TouchableOpacity
                        style={styles.loadMoreButton}
                        onPress={handleLoadMore}
                        disabled={isFetchingReplies}
                        hitSlop={{ top: vs(10), bottom: vs(10), left: s(10), right: s(10) }}
                    >
                        <View style={styles.loadMoreLine} />
                        <Text style={styles.loadMoreText}>
                            {isFetchingReplies ? 'Loading...' : `View ${item.replyCount - allReplies.length} more ${item.replyCount - allReplies.length === 1 ? 'reply' : 'replies'}`}
                        </Text>
                    </TouchableOpacity>
                )}

                {/* Hide Replies Button */}
                {showHideReplies && (
                    <TouchableOpacity
                        style={styles.loadMoreButton}
                        onPress={toggleReplies}
                        hitSlop={{ top: vs(10), bottom: vs(10), left: s(10), right: s(10) }}
                    >
                        <View style={styles.loadMoreLine} />
                        <Text style={styles.loadMoreText}>Hide replies</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
});

CommentItem.displayName = 'CommentItem';

// Memoized Header Component
const PostHeader = memo(({
    isLoading,
    error,
    postData,
    onGuestAction,
    isGuest,
    commentsCount,
    themeColor,
    styles,
    onLikesCountPress,
    onMediaLayout,
    mediaOpacity,
}: any) => {
    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={themeColor.secondery} />
                <Text style={styles.loadingText}>Loading post...</Text>
            </View>
        );
    }

    if (error || !postData) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Failed to load post</Text>
            </View>
        );
    }

    // Check if post has media
    const hasMedia = postData?.mediaUrl || (postData as any)?.image;

    return (
        <View style={hasMedia ? styles.postWithMediaContainer : undefined}>
            <FeedPostComponent
                item={postData}
                onGuestAction={onGuestAction}
                isGuest={isGuest}
                isDetailView={true}
                onLikesCountPress={onLikesCountPress}
                onMediaLayout={onMediaLayout}
                mediaOpacity={mediaOpacity}
            />
            <View style={styles.commentsSectionHeader}>
                <Text style={styles.commentsSectionTitle}>
                    Comments ({commentsCount || 0})
                </Text>
            </View>
        </View>
    );
}, (prevProps, nextProps) => {
    return (
        prevProps.isLoading === nextProps.isLoading &&
        prevProps.error === nextProps.error &&
        prevProps.postData?.id === nextProps.postData?.id &&
        prevProps.isGuest === nextProps.isGuest &&
        prevProps.commentsCount === nextProps.commentsCount &&
        prevProps.onLikesCountPress === nextProps.onLikesCountPress &&
        prevProps.onMediaLayout === nextProps.onMediaLayout &&
        prevProps.mediaOpacity === nextProps.mediaOpacity
    );
});

PostHeader.displayName = 'PostHeader';

// Memoized Empty Component
const EmptyCommentsComponent = memo(({ styles }: any) => (
    <Text style={styles.emptyText}>No comments yet. Be the first to comment!</Text>
));

EmptyCommentsComponent.displayName = 'EmptyCommentsComponent';

// Memoized Comment Input Component
const CommentInput = memo(({
    user,
    commentText,
    onChangeText,
    replyingTo,
    isEditing,
    onCancelReply,
    onCancelEdit,
    onSendComment,
    onPickMedia,
    selectedMedia,
    onRemoveMedia,
    isSending,
    bottom,
    themeColor,
    styles
}: any) => {
    return (
        <View style={[styles.inputContainer, { paddingBottom: bottom + 10 }]}>
            {selectedMedia && (
                <View style={styles.mediaPreviewContainer}>
                    <Image source={{ uri: selectedMedia.uri }} style={styles.mediaPreview} />
                    <TouchableOpacity
                        style={styles.removeMediaButton}
                        onPress={onRemoveMedia}
                    >
                        <CloseIcon color="white" />
                    </TouchableOpacity>
                </View>
            )}
            {replyingTo && (
                <View style={styles.replyBar}>
                    <Text style={styles.replyBarText}>
                        Replying to <Text style={styles.replyBarUser}>@{replyingTo.author?.fullName || 'User'}</Text>
                    </Text>
                    <TouchableOpacity onPress={onCancelReply} hitSlop={{ top: vs(10), bottom: vs(10), left: s(10), right: s(10) }}>
                        <Text style={styles.cancelReplyText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            )}
            {isEditing && (
                <View style={styles.replyBar}>
                    <Text style={styles.replyBarText}>
                        Editing comment
                    </Text>
                    <TouchableOpacity onPress={onCancelEdit}>
                        <Text style={styles.cancelReplyText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            )}
            <View style={styles.inputRow}>
                <Image
                    source={user?.profilePhoto ? { uri: user.profilePhoto } : IMAGES.normalUser}
                    style={styles.inputAvatar}
                />

                <TextInput
                    style={styles.input}
                    placeholder={replyingTo ? "Add your reply" : isEditing ? "Edit your comment" : "Add your comment"}
                    placeholderTextColor={themeColor.gray}
                    value={commentText}
                    onChangeText={onChangeText}
                    multiline
                    maxLength={150}
                />

                <View style={styles.mediaButtons}>
                    <TouchableOpacity onPress={() => onPickMedia(false)} style={styles.mediaIconButton}>
                        <GalleryIcon fill={themeColor.text} width={20} height={20} />
                    </TouchableOpacity>
                    {/* <TouchableOpacity onPress={() => onPickMedia(true)} style={styles.mediaIconButton}>
                        <GifIcon fill={themeColor.text} width={20} height={20} />
                    </TouchableOpacity> */}
                </View>

                <TouchableOpacity
                    style={[
                        styles.sendButton,
                        !commentText.trim() && !selectedMedia && styles.sendButtonDisabled,
                    ]}
                    onPress={onSendComment}
                    disabled={(!commentText.trim() && !selectedMedia) || isSending}
                    hitSlop={{ top: vs(10), bottom: vs(10), left: s(10), right: s(10) }}
                >
                    {isSending ? (
                        <ActivityIndicator size="small" color={themeColor.secondery} />
                    ) : (
                        <FEEDICONS.SendIcon fill={themeColor.text} />
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
});

CommentInput.displayName = 'CommentInput';

const PostDetailScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { user, isGuest } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { bottom } = useSafeAreaInsets();
    const route = useRoute<any>();
    const { postId, isHome, initialPost, heroImageUri, heroSourceFrame } = route.params || {};
    const hasHeroTransition = !!(heroImageUri && heroSourceFrame);
    const [heroPhase, setHeroPhase] = useState<'entering' | 'ready' | 'leaving'>(
        hasHeroTransition ? 'entering' : 'ready'
    );
    const [heroDestinationFrame, setHeroDestinationFrame] = useState<any>(null);
    const heroX = useSharedValue(heroSourceFrame?.x || 0);
    const heroY = useSharedValue(heroSourceFrame?.y || 0);
    const heroWidth = useSharedValue(heroSourceFrame?.width || 0);
    const heroHeight = useSharedValue(heroSourceFrame?.height || 0);
    const guestAuthSheetRef = useRef<BottomSheet>(null);
    const likesBottomSheetRef = useRef<BottomSheet>(null);
    const flatListRef = useRef<FlatList>(null);
    const navigation = useNavigation()
    const [commentText, setCommentText] = useState('');
    const [replyingTo, setReplyingTo] = useState<any>(null);
    const [selectedMedia, setSelectedMedia] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editingComment, setEditingComment] = useState<any>(null);
    const [selectedPostIdForLikes, setSelectedPostIdForLikes] = useState<string | null>(null);

    const { showSuccess, showError } = useToastMessage();

    const handleLikesCountPress = useCallback((id: string) => {
        setSelectedPostIdForLikes(id);
        likesBottomSheetRef.current?.expand();
    }, []);
    const { data: postData, isLoading: isLoadingPost, error: postError } = useGetPostByIdQuery(postId, {
        skip: !postId
    });
    // The feed snapshot lets the destination image mount immediately, while the
    // query still refreshes the post in the background.
    const displayedPost = postData || initialPost;

    // Fetch comments
    const { data: commentsData, isLoading: isLoadingComments } = useGetCommentsQuery(
        { postId },
        { skip: !postId }
    );

    console.log("commentsData-dd----->", commentsData);

    const [sendComment, { isLoading: isSendingComment }] = useCommentPostMutation();
    const [getPresignedUrl] = useGetCommentPresignedUrlMutation();
    const [uploadCommentMedia, { isLoading: isUploadingMedia }] = useUploadCommentMediaMutation();
    const [updateComment, { isLoading: isUpdatingComment }] = useUpdateCommentMutation();
    const [deleteComment] = useDeleteCommentMutation();
    const [isS3Uploading, setIsS3Uploading] = useState(false);

    const isSending = isSendingComment || isUploadingMedia || isUpdatingComment || isS3Uploading;

    const finishHeroEntry = useCallback(() => setHeroPhase('ready'), []);
    const finishHeroExit = useCallback(() => navigation.goBack(), [navigation]);

    React.useEffect(() => {
        if (!hasHeroTransition || !heroDestinationFrame || heroPhase !== 'entering') return;

        heroX.value = heroSourceFrame.x;
        heroY.value = heroSourceFrame.y;
        heroWidth.value = heroSourceFrame.width;
        heroHeight.value = heroSourceFrame.height;
        const config = { duration: 320, easing: Easing.out(Easing.cubic) };
        heroX.value = withTiming(heroDestinationFrame.x, config);
        heroY.value = withTiming(heroDestinationFrame.y, config);
        heroWidth.value = withTiming(heroDestinationFrame.width, config);
        heroHeight.value = withTiming(heroDestinationFrame.height, config, finished => {
            if (finished) runOnJS(finishHeroEntry)();
        });
    }, [finishHeroEntry, hasHeroTransition, heroDestinationFrame, heroHeight, heroPhase, heroSourceFrame, heroWidth, heroX, heroY]);

    const handleBackPress = useCallback(() => {
        if (hasHeroTransition && heroPhase === 'ready') {
            setHeroPhase('leaving');
            const config = { duration: 280, easing: Easing.inOut(Easing.cubic) };
            heroX.value = withTiming(heroSourceFrame.x, config);
            heroY.value = withTiming(heroSourceFrame.y, config);
            heroWidth.value = withTiming(heroSourceFrame.width, config);
            heroHeight.value = withTiming(heroSourceFrame.height, config, finished => {
                if (finished) runOnJS(finishHeroExit)();
            });
            return;
        }

        if (isHome) {
            (navigation as any).navigate('DrawerStack', {
                screen: 'TabStack',
                params: { screen: 'FeedScreen' }
            } as any);
            return;
        }
        navigation.goBack();
    }, [finishHeroExit, hasHeroTransition, heroHeight, heroPhase, heroSourceFrame, heroWidth, heroX, heroY, isHome, navigation]);

    // Hardware back handler
    React.useEffect(() => {
        const backAction = () => {
            if (hasHeroTransition || isHome) {
                handleBackPress();
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => backHandler.remove();
    }, [handleBackPress, hasHeroTransition, isHome]);

    const heroImageStyle = useAnimatedStyle(() => ({
        left: heroX.value,
        top: heroY.value,
        width: heroWidth.value,
        height: heroHeight.value,
    }));

    const handlePickMedia = useCallback(async (isGif: boolean = false) => {
        try {
            if (isGuest) {
                guestAuthSheetRef.current?.expand();
                return;
            }
            const image = await ImagePicker.openPicker({
                mediaType: 'photo',
                compressImageQuality: 0.8,
                ...(isGif ? { mime: 'image/gif' } : {})
            });

            setSelectedMedia({
                uri: image.path,
                type: image.mime,
                size: image.size,
                name: image.path.split('/').pop(),
            });
        } catch (error) {
            console.log('Image picker error:', error);
        }
    }, [isGuest]);

    const handleSendComment = useCallback(async () => {
        const trimmedText = commentText?.trim() || '';
        if ((!trimmedText && !selectedMedia) || isSending) return;

        if (isGuest) {
            guestAuthSheetRef.current?.expand();
            return;
        }

        try {
            let result;
            if (isEditing) {
                result = await updateComment({
                    commentId: editingComment.id,
                    content: trimmedText,
                    postId
                }).unwrap();
                showSuccess('Comment updated');
                setIsEditing(false);
                setEditingComment(null);
                setCommentText('');
                return;
            }

            if (selectedMedia) {
                setIsS3Uploading(true);
                try {
                    const s3Result = await uploadFileToS3({
                        file: selectedMedia,
                        getPresignedUrl: (data) => getPresignedUrl({ postId, ...data }).unwrap()
                    });

                    result = await uploadCommentMedia({
                        postId,
                        uploadKey: s3Result.uploadKey,
                        contentType: selectedMedia.type,
                        content: trimmedText || undefined,
                        parentCommentId: replyingTo?.id
                    }).unwrap();
                } finally {
                    setIsS3Uploading(false);
                }
            } else {
                result = await sendComment({
                    postId,
                    content: trimmedText,
                    parentCommentId: replyingTo?.id
                }).unwrap();
            }

            // If it's a reply, call the success callback for instant display
            if (replyingTo?.onSuccess && result) {
                replyingTo.onSuccess(result);
            }

            setCommentText('');
            setSelectedMedia(null);
            setReplyingTo(null);
        } catch (error: any) {
            console.error('Failed to send comment:', error);
            showError(error?.data?.message || 'Failed to send comment');
        }
    }, [commentText, isSending, isGuest, postId, replyingTo, selectedMedia, isEditing, editingComment, updateComment, uploadCommentMedia, sendComment, getPresignedUrl, showSuccess, showError]);

    const handleEdit = useCallback((comment: any) => {
        setIsEditing(true);
        setEditingComment(comment);
        setCommentText(comment.content || '');
        setReplyingTo(null);
        setSelectedMedia(null);
    }, []);

    const cancelEdit = useCallback(() => {
        setIsEditing(false);
        setEditingComment(null);
        setCommentText('');
    }, []);

    const handleDelete = useCallback((commentId: string, onSuccess?: () => void) => {
        Alert.alert(
            'Delete Comment',
            'Are you sure you want to delete this comment?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteComment({ commentId, postId }).unwrap();
                            showSuccess('Comment deleted');
                            // Call the onSuccess callback if provided
                            onSuccess?.();
                        } catch (error) {
                            showError('Failed to delete comment');
                        }
                    }
                }
            ]
        );
    }, [deleteComment, postId, showSuccess, showError]);

    const handleReply = useCallback((comment: any, onSuccess?: (newComment: any) => void) => {
        if (isGuest) {
            guestAuthSheetRef.current?.expand();
            return;
        }
        setReplyingTo({ ...comment, onSuccess });
    }, [isGuest]);

    const cancelReply = useCallback(() => {
        setReplyingTo(null);
    }, []);

    const handleGuestAction = useCallback(() => {
        guestAuthSheetRef.current?.expand();
    }, []);

    const handleProfilePress = useCallback((userId: string) => {
        if (user?.id === userId) {
            navigate('ProfileDetailScreen');
        } else {
            navigate('OtherUserProfileDetail', { userId: userId });
        }
    }, [user?.id]);

    const renderComment = useCallback(({ item }: { item: any }) => (
        <CommentItem
            item={item}
            postId={postId}
            onReply={handleReply}
            onEdit={handleEdit}
            onDelete={handleDelete}
            themeColor={themeColor}
            styles={styles}
            userId={user?.id}
            onProfilePress={handleProfilePress}
            onLikesCountPress={handleLikesCountPress}
        />
    ), [handleReply, handleEdit, handleDelete, themeColor, styles, user?.id, handleProfilePress, postId, handleLikesCountPress]);

    const renderHeader = useCallback(() => (
        <PostHeader
            isLoading={isLoadingPost && !displayedPost}
            error={postError && !displayedPost}
            postData={displayedPost}
            onGuestAction={handleGuestAction}
            isGuest={isGuest}
            commentsCount={commentsData?.length || 0}
            themeColor={themeColor}
            styles={styles}
            onLikesCountPress={handleLikesCountPress}
            onMediaLayout={setHeroDestinationFrame}
            mediaOpacity={hasHeroTransition && heroPhase !== 'ready' ? 0 : 1}
        />
    ), [isLoadingPost, postError, displayedPost, handleGuestAction, isGuest, commentsData, themeColor, styles, handleLikesCountPress, hasHeroTransition, heroPhase]);

    const renderEmpty = useCallback(() => {
        if (isLoadingPost || isLoadingComments) return null;
        return <EmptyCommentsComponent styles={styles} />;
    }, [isLoadingPost, isLoadingComments, styles]);

    const keyExtractor = useCallback((item: any) => item.id, []);

    const getItemLayout = useCallback((data: any, index: number) => ({
        length: 100, // Approximate height, adjust based on your design
        offset: 100 * index,
        index,
    }), []);

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader
                title='Post'
                titleColor={themeColor.text}
                onBackPress={handleBackPress}
            />
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 1}
            >
                <FlatList
                    ref={flatListRef}
                    data={commentsData || []}
                    keyExtractor={keyExtractor}
                    renderItem={renderComment}
                    ListHeaderComponent={renderHeader}
                    ListEmptyComponent={renderEmpty}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    removeClippedSubviews={true}
                    maxToRenderPerBatch={5}
                    windowSize={10}
                    initialNumToRender={8}
                    updateCellsBatchingPeriod={50}
                // getItemLayout={getItemLayout} // Uncomment if all items have fixed height
                />

                <CommentInput
                    user={user}
                    commentText={commentText}
                    onChangeText={setCommentText}
                    replyingTo={replyingTo}
                    isEditing={isEditing}
                    onCancelReply={cancelReply}
                    onCancelEdit={cancelEdit}
                    onSendComment={handleSendComment}
                    onPickMedia={handlePickMedia}
                    selectedMedia={selectedMedia}
                    onRemoveMedia={() => setSelectedMedia(null)}
                    isSending={isSending}
                    bottom={bottom}
                    themeColor={themeColor}
                    styles={styles}
                />
            </KeyboardAvoidingView>

            <GuestAuthBottomSheet ref={guestAuthSheetRef} />
            <LikesBottomSheet
                ref={likesBottomSheetRef}
                postId={selectedPostIdForLikes || ''}
            />
            {hasHeroTransition && heroPhase !== 'ready' && (
                <Animated.Image
                    source={{ uri: heroImageUri }}
                    resizeMode="contain"
                    style={[styles.heroImage, heroImageStyle]}
                />
            )}
        </SafeAreaWrapper>
    );
};

export default PostDetailScreen;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        keyboardView: {
            flex: 1,
        },
        postWithMediaContainer: {
            marginBottom: vs(20),
        },
        loadingContainer: {
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: vs(100),
        },
        loadingText: {
            marginTop: vs(12),
            color: themeColor.text,
            fontSize: ms(14),
            fontFamily: fontFamily.normalfont,
        },
        errorContainer: {
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: vs(100),
        },
        errorText: {
            color: themeColor.text,
            fontSize: ms(16),
            fontFamily: fontFamily.normalfont,
        },
        commentsSectionHeader: {
            marginTop: vs(16),
            paddingHorizontal: s(16),
            paddingVertical: vs(16),
            borderTopWidth: 1,
            borderTopColor: themeColor.borderColor,
            backgroundColor: themeColor.primary,
        },
        commentsSectionTitle: {
            fontSize: ms(18),
            fontWeight: '600',
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
        },
        listContent: {
            paddingBottom: '65%',
        },
        heroImage: {
            position: 'absolute',
            zIndex: 100,
            elevation: 100,
            borderRadius: 10,
            overflow: 'hidden',
        },
        emptyText: {
            textAlign: 'center',
            color: themeColor.gray,
            marginTop: vs(20),
            paddingHorizontal: s(20),
            fontSize: ms(14),
            fontFamily: fontFamily.normalfont,
        },
        commentItem: {
            flexDirection: 'row',
            marginBottom: vs(20),
            paddingHorizontal: s(16),
        },
        replyCommentItem: {
            marginTop: vs(12),
            marginLeft: vs(0),
        },
        repliesList: {
            marginTop: vs(8),
        },
        commentAvatar: {
            width: s(36),
            height: vs(36),
            borderRadius: s(18),
            marginRight: 12,
        },
        replyAvatar: {
            width: s(28),
            height: vs(28),
            borderRadius: s(14),
            marginRight: 10,
        },
        commentContentContainer: {
            flex: 1,
        },
        commentHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: vs(4),
        },
        commentfullName: {
            fontSize: ms(14),
            fontWeight: '600',
            color: themeColor.text,
            marginRight: 8,
            fontFamily: fontFamily.semifont,
            flex: 1,
        },
        commentTime: {
            fontSize: ms(12),
            color: themeColor.gray,
            fontFamily: fontFamily.normalfont,
        },
        commentText: {
            fontSize: ms(14),
            color: themeColor.text,
            lineHeight: ms(18),
            fontFamily: fontFamily.normalfont,
        },
        replyButton: {
            marginTop: vs(4),
        },
        replyText: {
            fontSize: ms(12),
            color: themeColor.gray,
            fontWeight: '500',
            fontFamily: fontFamily.normalfont,
        },
        loadMoreButton: {
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: vs(8),
            gap: 8,
        },
        loadMoreLine: {
            width: s(20),
            height: vs(1),
            backgroundColor: themeColor.gray,
            opacity: 0.5,
        },
        loadMoreText: {
            fontSize: ms(12),
            color: themeColor.gray,
            fontWeight: '600',
            fontFamily: fontFamily.normalfont,
        },
        inputContainer: {
            paddingHorizontal: s(16),
            paddingVertical: vs(12),
            borderTopWidth: 1,
            borderTopColor: themeColor.borderColor,
            backgroundColor: themeColor.primary,
        },
        replyBar: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            paddingHorizontal: s(12),
            paddingVertical: vs(8),
            borderRadius: s(8),
            marginBottom: vs(8),
        },
        replyBarText: {
            fontSize: ms(12),
            color: themeColor.gray,
            fontFamily: fontFamily.normalfont,
        },
        replyBarUser: {
            fontWeight: '600',
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
        },
        cancelReplyText: {
            fontSize: ms(12),
            color: '#C51A1A',
            fontWeight: '600',
            fontFamily: fontFamily.semifont,
        },
        inputRow: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            borderRadius: s(16),
            paddingHorizontal: s(8),
        },
        inputAvatar: {
            width: s(32),
            height: vs(32),
            borderRadius: s(16),
            marginRight: 12,
        },
        input: {
            flex: 1,
            color: themeColor.text,
            fontSize: ms(14),
            maxHeight: 100,
            paddingTop: vs(8),
            fontFamily: fontFamily.normalfont,
        },
        sendButton: {
            marginLeft: 12,
            paddingHorizontal: s(12),
            paddingVertical: vs(6),
            borderRadius: s(16),
        },
        sendButtonDisabled: {
            opacity: 0.5,
        },
        actionRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
            marginTop: vs(4),
        },
        likeContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
        },
        likeText: {
            fontSize: ms(12),
            color: themeColor.gray,
            fontWeight: '600',
            fontFamily: fontFamily.normalfont,
        },
        commentImage: {
            width: '50%',
            height: vs(100),
            borderRadius: s(12),
            marginTop: vs(8),
            backgroundColor: themeColor.primary,
        },
        mediaButtons: {
            flexDirection: 'row',
            gap: 8,
            marginHorizontal: s(8),
        },
        mediaIconButton: {
            padding: s(4),
        },
        mediaPreviewContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: s(8),
            backgroundColor: themeColor.primaryLight,
            borderRadius: s(8),
            marginBottom: vs(8),
            position: 'relative',
        },
        mediaPreview: {
            width: s(60),
            height: vs(60),
            borderRadius: s(8),
        },
        removeMediaButton: {
            position: 'absolute',
            top: vs(0),
            right: s(0),
            backgroundColor: 'rgba(0,0,0,0.5)',
            borderRadius: s(10),
            padding: s(2),
        },
    });

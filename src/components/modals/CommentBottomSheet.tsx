import React, { forwardRef, useMemo, useState, useCallback, memo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, Platform, ActivityIndicator, Alert } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { useGetCommentsQuery, useCommentPostMutation, useLazyGetCommentRepliesQuery, useGetCommentPresignedUrlMutation, useUploadCommentMediaMutation, useUpdateCommentMutation, useDeleteCommentMutation, useLikeCommentMutation, useUnlikeCommentMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useToastMessage } from '@/hooks/useToastMessage';
import { IMAGES } from '@/assets';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setTabBarVisible } from '@/store/UISlice';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { GalleryIcon, GifIcon, CloseIcon } from '@/assets/svg/UploadSvg';
import ImagePicker from 'react-native-image-crop-picker';
import { uploadFileToS3 } from '@/utils/s3Upload.utils';
import FastImage from '@d11/react-native-fast-image';
import { navigate } from '@/utils/navigation.utils';

dayjs.extend(relativeTime);

interface CommentBottomSheetProps {
    postId: string;
    onClose?: () => void;
}

const CommentItem = memo(({
    item,
    postId,
    isReply = false,
    onReply,
    onEdit,
    onDelete,
    onDeleteSuccess,
    level = 0,
    userId,
    themeColor,
    styles,
    onProfilePress
}: {
    item: any;
    postId: string;
    isReply?: boolean;
    onReply: (comment: any, onSuccess?: (newComment: any) => void) => void;
    onEdit: (comment: any) => void;
    onDelete: (commentId: string, onSuccess?: () => void) => void;
    onDeleteSuccess?: (commentId: string) => void;
    level?: number;
    userId?: string;
    themeColor: themeType;
    styles: any;
    onProfilePress?: (userId: string) => void;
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

    const handleLoadMore = async () => {
        try {
            const lastReplyId = allReplies[allReplies.length - 1]?.id;
            const res = await (getReplies as any)({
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
    };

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
        <View style={[styles.commentItem, isReply && styles.replyCommentItem]} >
            <TouchableOpacity activeOpacity={0.8} onPress={() => onProfilePress?.(item.author?.id)}>
                <FastImage
                    source={item.author?.profilePhoto ? { uri: item.author.profilePhoto } : IMAGES.normalUser}
                    style={isReply ? styles.replyAvatar : styles.commentAvatar}
                />
            </TouchableOpacity>
            <View style={styles.commentContentContainer}>
                <View style={styles.commentHeader}>
                    <Text style={styles.commentfullName} numberOfLines={1}>{item.author?.fullName || 'User'}</Text>
                    <Text style={styles.commentTime}>{dayjs(item.createdAt).fromNow()}</Text>
                </View>
                <Text style={styles.commentText}>{item.content}</Text>
                {item.mediaUrl && (
                    <FastImage
                        source={{ uri: item.mediaUrl }}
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
                            <Text style={[styles.likeText, item.isLikedByUser && { color: themeColor.lightBlack }]}>{item.likeCount}</Text>
                        )}
                    </TouchableOpacity>

                    {level <= 2 && (
                        <TouchableOpacity
                            style={styles.replyButton}
                            onPress={() => onReply(item, (newComment: any) => {
                                setExtraReplies(prev => [newComment, ...prev]);
                                setShowReplies(true);
                            })}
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
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onDeleteSuccess={handleDeleteReply}
                                level={level + 1}
                                themeColor={themeColor}
                                styles={styles}
                                userId={userId}
                                onProfilePress={onProfilePress}
                            />
                        ))}
                    </View>
                )}

                {showViewReplies && (
                    <TouchableOpacity
                        style={styles.loadMoreButton}
                        onPress={() => setShowReplies(true)}
                    >
                        <View style={styles.loadMoreLine} />
                        <Text style={styles.loadMoreText}>
                            View {item.replyCount} {item.replyCount === 1 ? 'reply' : 'replies'}
                        </Text>
                    </TouchableOpacity>
                )}

                {showLoadMore && (
                    <TouchableOpacity
                        style={styles.loadMoreButton}
                        onPress={handleLoadMore}
                        disabled={isFetchingReplies}
                    >
                        <View style={styles.loadMoreLine} />
                        <Text style={styles.loadMoreText}>
                            {isFetchingReplies ? 'Loading...' : `View ${item.replyCount - allReplies.length} more replies`}
                        </Text>
                    </TouchableOpacity>
                )}

                {showHideReplies && (
                    <TouchableOpacity
                        style={styles.loadMoreButton}
                        onPress={() => setShowReplies(false)}
                    >
                        <View style={styles.loadMoreLine} />
                        <Text style={styles.loadMoreText}>Hide replies</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
});

const CommentBottomSheet = forwardRef<BottomSheet, CommentBottomSheetProps>(({ postId, onClose }, ref) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyles(themeColor), [themeColor]);
    const [commentText, setCommentText] = useState('');
    const [replyingTo, setReplyingTo] = useState<any>(null);
    const { bottom } = useSafeAreaInsets();
    const { data: commentsData, isLoading } = useGetCommentsQuery({ postId }, { skip: !postId });
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const dispatch = useDispatch();
    const [isS3Uploading, setIsS3Uploading] = useState(false);

    const [sendComment, { isLoading: isSending }] = useCommentPostMutation();
    const [getPresignedUrl] = useGetCommentPresignedUrlMutation();
    const [uploadCommentMedia, { isLoading: isUploadingMedia }] = useUploadCommentMediaMutation();
    const [updateComment, { isLoading: isUpdating }] = useUpdateCommentMutation();
    const [deleteComment] = useDeleteCommentMutation();
    const { showSuccess, showError } = useToastMessage();

    const [selectedMedia, setSelectedMedia] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editingComment, setEditingComment] = useState<any>(null);

    const isProcessing = isSending || isUploadingMedia || isUpdating || isS3Uploading;

    const handleSheetChange = useCallback((index: number) => {
        if (index >= 0) {
            dispatch(setTabBarVisible(false));
        } else {
            dispatch(setTabBarVisible(true));
            onClose?.();
        }
    }, [dispatch, onClose]);

    const handlePickMedia = async (isGif: boolean = false) => {
        try {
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
    };

    const handleSendComment = async () => {
        const trimmedText = commentText?.trim() || '';
        if ((!trimmedText && !selectedMedia) || isProcessing) return;

        try {
            if (isEditing) {
                await updateComment({
                    commentId: editingComment.id,
                    content: trimmedText,
                    postId
                }).unwrap();
                showSuccess('Comment updated');
                cancelEdit();
                return;
            }

            let result;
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
    };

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
        setReplyingTo({ ...comment, onSuccess });
    }, []);

    const cancelReply = useCallback(() => {
        setReplyingTo(null);
    }, []);

    const handleProfilePress = useCallback((userId: string) => {
        if (user?.id === userId) {
            navigate('ProfileDetailScreen');
        } else {
            navigate('OtherUserProfileDetail', { userId: userId });
        }
    }, [user?.id]);

    const renderBackdrop = useCallback(
        (props: any) => (
            <BottomSheetBackdrop
                {...props}
                disappearsOnIndex={-1}
                appearsOnIndex={0}
                opacity={0.5}
                pressBehavior="close"
            />
        ),
        []
    );

    console.log("commentsData------>", commentsData);


    const renderComment = useCallback(({ item }: { item: any }) => (
        <CommentItem
            level={0}
            item={item}
            postId={postId}
            onReply={handleReply}
            onEdit={handleEdit}
            onDelete={handleDelete}
            userId={user?.id}
            themeColor={themeColor}
            styles={styles}
            onProfilePress={handleProfilePress}
        />
    ), [handleReply, handleEdit, handleDelete, user, themeColor, styles, handleProfilePress]);

    return (
        <BottomSheet
            ref={ref}
            index={-1}
            snapPoints={['80%']}
            enablePanDownToClose={true}
            backdropComponent={renderBackdrop}
            backgroundStyle={styles.background}
            handleIndicatorStyle={styles.indicator}
            style={{ zIndex: 99 }}
            keyboardBehavior="interactive"
            keyboardBlurBehavior="restore"
            android_keyboardInputMode="adjustResize"
            onChange={handleSheetChange}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Comments</Text>
                </View>

                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={themeColor.secondery} />
                        <Text style={styles.loadingText}>Loading comments...</Text>
                    </View>
                ) : (
                    <BottomSheetFlatList
                        data={commentsData || []}
                        style={{ flex: 1 }}
                        keyExtractor={(item: any) => item.id}
                        renderItem={renderComment}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No comments yet.</Text>
                        }
                    />
                )}

                <KeyboardAvoidingView
                    style={styles.keyboardAvoidingView}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 180}
                >
                    <View style={[styles.inputContainer, { paddingBottom: bottom }]}>
                        {selectedMedia && (
                            <View style={styles.mediaPreviewContainer}>
                                <FastImage source={{ uri: selectedMedia.uri }} style={styles.mediaPreview} />
                                <TouchableOpacity
                                    style={styles.removeMediaButton}
                                    onPress={() => setSelectedMedia(null)}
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
                                <TouchableOpacity onPress={cancelReply}>
                                    <Text style={styles.cancelReplyText}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                        {isEditing && (
                            <View style={styles.replyBar}>
                                <Text style={styles.replyBarText}>Editing comment</Text>
                                <TouchableOpacity onPress={cancelEdit}>
                                    <Text style={styles.cancelReplyText}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                        <View style={styles.inputRow}>
                            <Image source={user?.profilePhoto ? { uri: user.profilePhoto } : IMAGES.normalUser} style={styles.inputAvatar} />

                            <BottomSheetTextInput
                                style={styles.input}
                                placeholder={replyingTo ? "Add your reply" : isEditing ? "Edit your comment" : "Add your comment"}
                                placeholderTextColor={themeColor.gray}
                                onChangeText={setCommentText}
                                value={commentText}
                                multiline
                                maxLength={150}
                            />

                            <View style={styles.mediaButtons}>
                                <TouchableOpacity onPress={() => handlePickMedia(false)} style={styles.mediaIconButton}>
                                    <GalleryIcon fill={themeColor.text} width={20} height={20} />
                                </TouchableOpacity>
                                {/* <TouchableOpacity onPress={() => handlePickMedia(true)} style={styles.mediaIconButton}>
                                    <GifIcon fill={themeColor.text} width={20} height={20} />
                                </TouchableOpacity> */}
                            </View>

                            <TouchableOpacity
                                style={[
                                    styles.sendButton,
                                    (!commentText.trim() && !selectedMedia) && styles.sendButtonDisabled,
                                ]}
                                onPress={handleSendComment}
                                disabled={(!commentText.trim() && !selectedMedia) || isProcessing}
                            >
                                {isProcessing ? (
                                    <ActivityIndicator size="small" color={themeColor.secondery} />
                                ) : (
                                    <FEEDICONS.SendIcon fill={themeColor.text} />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </BottomSheet>
    );
});

const createStyles = (theme: themeType) =>
    StyleSheet.create({
        background: {
            backgroundColor: theme.primaryLight,
            borderRadius: 24,
        },
        indicator: {
            backgroundColor: theme.text,
            width: 40,
            height: 4,
        },
        container: {
            flex: 1,
        },
        header: {
            alignItems: 'center',
            paddingTop: 4,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: theme.borderColor,
        },
        title: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        loadingText: {
            textAlign: 'center',
            color: theme.text,
            marginTop: 8,
        },
        emptyText: {
            textAlign: 'center',
            color: theme.gray,
            marginTop: 20,
        },
        listContent: {
            paddingHorizontal: 20,
            paddingTop: 10,
        },
        commentItem: {
            flexDirection: 'row',
            marginBottom: 20,
        },
        replyCommentItem: {
            marginTop: 12,
            marginLeft: 0,
        },
        repliesList: {
            marginTop: 8,
        },
        commentAvatar: {
            width: 36,
            height: 36,
            borderRadius: 18,
            marginRight: 12,
        },
        replyAvatar: {
            width: 28,
            height: 28,
            borderRadius: 14,
            marginRight: 10,
        },
        commentContentContainer: {
            flex: 1,
        },
        commentHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 4,
        },
        commentfullName: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
            marginRight: 8,
        },
        commentTime: {
            fontSize: 12,
            color: theme.gray,
        },
        commentText: {
            fontSize: 14,
            color: theme.text,
            lineHeight: 18,
        },
        replyButton: {
            marginTop: 4,
        },
        replyText: {
            fontSize: 12,
            color: theme.gray,
            fontWeight: '500',
        },
        loadMoreButton: {
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 8,
            gap: 8,
        },
        loadMoreLine: {
            width: 20,
            height: 1,
            backgroundColor: theme.gray,
            opacity: 0.5,
        },
        loadMoreText: {
            fontSize: 12,
            color: theme.gray,
            fontWeight: '600',
        },
        inputContainer: {
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderTopWidth: 1,
            borderTopColor: theme.borderColor,
            backgroundColor: theme.primary,
        },
        replyBar: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: theme.primaryLight,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 8,
            marginBottom: 8,
        },
        replyBarText: {
            fontSize: 12,
            color: theme.gray,
        },
        replyBarUser: {
            fontWeight: '600',
            color: theme.text,
        },
        cancelReplyText: {
            fontSize: 12,
            color: '#C51A1A',
            fontWeight: '600',
        },
        inputRow: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        inputAvatar: {
            width: 32,
            height: 32,
            borderRadius: 16,
            marginRight: 12,
        },
        input: {
            flex: 1,
            color: theme.text,
            fontSize: 14,
            maxHeight: 100,
            paddingTop: 8,
        },
        sendButton: {
            marginLeft: 12,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16,
        },
        sendButtonDisabled: {
            opacity: 0.5,
        },
        keyboardAvoidingView: {
        },
        actionRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
            marginTop: 4,
        },
        likeContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            columnGap: 4,
            marginTop: 4,
        },
        likeText: {
            fontSize: 12,
            color: theme.gray,
            fontWeight: '600',
        },
        commentImage: {
            width: '50%',
            height: 100,
            borderRadius: 10,
            marginTop: 8,
            alignSelf: 'flex-start',
            // backgroundColor: theme.primary,
        },
        mediaButtons: {
            flexDirection: 'row',
            gap: 8,
            marginHorizontal: 8,
        },
        mediaIconButton: {
            padding: 4,
        },
        mediaPreviewContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 8,
            backgroundColor: theme.primaryLight,
            borderRadius: 8,
            marginBottom: 8,
            position: 'relative',
        },
        mediaPreview: {
            width: 60,
            height: 60,
            borderRadius: 8,
        },
        removeMediaButton: {
            position: 'absolute',
            top: 0,
            right: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            borderRadius: 10,
            padding: 2,
        },
    });


export default CommentBottomSheet;
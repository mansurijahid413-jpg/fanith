import React, { forwardRef, useMemo, useState, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, Platform, StatusBar } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { useGetCommentsQuery, useCommentPostMutation, useLazyGetCommentRepliesQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { IMAGES } from '@/assets';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setTabBarVisible } from '@/store/UISlice';
import { TextInput } from 'react-native-gesture-handler';

dayjs.extend(relativeTime);

interface CommentBottomSheetProps {
    postId: string;
    onClose?: () => void;
}

const CommentBottomSheet = forwardRef<BottomSheet, CommentBottomSheetProps>(({ postId, onClose }, ref) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyles(themeColor), [themeColor]);
    const [commentText, setCommentText] = useState('');
    const [replyingTo, setReplyingTo] = useState<any>(null);
    const { bottom } = useSafeAreaInsets();
    const { data: commentsData, isLoading } = useGetCommentsQuery({ postId }, { skip: !postId });
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const dispatch = useDispatch();

    const [sendComment, { isLoading: isSending }] = useCommentPostMutation();

    const handleSheetChange = useCallback((index: number) => {
        if (index >= 0) {
            dispatch(setTabBarVisible(false));
        } else {
            dispatch(setTabBarVisible(true));
            onClose?.();
        }
    }, [dispatch, onClose]);

    const handleSendComment = async () => {
        if (!commentText.trim() || isSending) return;

        try {
            await sendComment({
                postId,
                content: commentText.trim(),
                parentCommentId: replyingTo?.id
            }).unwrap();
            setCommentText('');
            setReplyingTo(null);
        } catch (error) {
            console.error('Failed to send comment:', error);
        }
    };

    const handleReply = (comment: any) => {
        setReplyingTo(comment);
    };

    const cancelReply = () => {
        setReplyingTo(null);
    };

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

    const CommentItem = ({ item, isReply = false, onReply, level = 0 }: { item: any; isReply?: boolean; onReply: (comment: any) => void, level?: number }) => {
        const [extraReplies, setExtraReplies] = useState<any[]>([]);
        const [getReplies, { isLoading: isFetchingReplies }] = useLazyGetCommentRepliesQuery();
        const [hasLoadedExtra, setHasLoadedExtra] = useState(false);
        const [showReplies, setShowReplies] = useState(false);

        const allReplies = useMemo(() => {
            if (!showReplies) return [];
            return [...(item.replies || []), ...extraReplies];
        }, [showReplies, item.replies, extraReplies]);

        const showViewReplies = !showReplies && item.replyCount > 0;
        const showLoadMore = showReplies && allReplies.length < item.replyCount && !hasLoadedExtra;
        const showHideReplies = showReplies && allReplies.length > 0;

        const handleLoadMore = async () => {
            try {
                const lastReplyId = allReplies[allReplies.length - 1]?.id;
                console.log("allReplies--->", allReplies);
                console.log("lastReplyId--->", lastReplyId);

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

        return (
            <View style={[styles.commentItem, isReply && styles.replyCommentItem]}>
                <Image
                    source={item.author?.profilePhoto ? { uri: item.author.profilePhoto } : IMAGES.normalUser}
                    style={isReply ? styles.replyAvatar : styles.commentAvatar}
                />
                <View style={styles.commentContentContainer}>
                    <View style={styles.commentHeader}>
                        <Text style={styles.commentUserName}>{item.author?.username || 'User'}</Text>
                        <Text style={styles.commentTime}>{dayjs(item.createdAt).fromNow()}</Text>
                    </View>
                    <Text style={styles.commentText}>{item.content}</Text>
                    {level < 2 && (
                        <TouchableOpacity
                            style={styles.replyButton}
                            onPress={() => onReply(item)}
                        >
                            <Text style={styles.replyText}>Reply</Text>
                        </TouchableOpacity>
                    )}

                    {/* Main Replies List */}
                    {allReplies.length > 0 && (
                        <View style={styles.repliesList}>
                            {allReplies.map((reply: any) => (
                                <CommentItem key={reply.id} item={reply} isReply={true} onReply={onReply} level={level + 1} />
                            ))}
                        </View>
                    )}

                    {/* View Initial Replies Button */}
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

                    {/* Load More Replies Button (Pagination) */}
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

                    {/* Hide Replies Button */}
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
    };

    const renderComment = ({ item }: { item: any }) => (
        <CommentItem item={item} onReply={handleReply} />
    );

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
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>Comments</Text>
                </View>

                {/* Comments List */}
                {isLoading ? (
                    <View style={styles.loadingContainer}>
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

                {/* Fixed Input Container */}
                {/* <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    keyboardVerticalOffset={0}
                    style={styles.keyboardAvoidingView}
                > */}
                <KeyboardAvoidingView
                    style={styles.keyboardAvoidingView}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
                    keyboardVerticalOffset={
                        Platform.OS === 'ios'
                            ? 180 // safe for most iPhones (navigation header)
                            : 180
                    }
                >
                    <View style={[styles.inputContainer, { paddingBottom: bottom + 20 }]}>
                        {replyingTo && (
                            <View style={styles.replyBar}>
                                <Text style={styles.replyBarText}>
                                    Replying to <Text style={styles.replyBarUser}>@{replyingTo.author?.username || 'User'}</Text>
                                </Text>
                                <TouchableOpacity onPress={cancelReply}>
                                    <Text style={styles.cancelReplyText}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                        <View style={styles.inputRow}>
                            <Image source={user?.profilePhoto ? { uri: user.profilePhoto } : IMAGES.normalUser} style={styles.inputAvatar} />

                            <TextInput
                                style={styles.input}
                                placeholder={replyingTo ? "Add your reply" : "Add your comment"}
                                placeholderTextColor={themeColor.gray}
                                onChangeText={setCommentText}
                                multiline
                            >
                                <Text style={{ color: themeColor.text }}>
                                    {commentText.split(/(\s+)/).map((part, index) => {
                                        const trimmedPart = part.trim();
                                        // Simple highlight for the first hashtag found
                                        const isFirstTag = trimmedPart.startsWith('#') && trimmedPart.length > 1;
                                        if (isFirstTag && !commentText.split(/(\s+)/).slice(0, index).some(p => p.trim().startsWith('#') && p.trim().length > 1)) {
                                            return (
                                                <Text key={index} style={{ color: themeColor.secondery }}>
                                                    {part}
                                                </Text>
                                            );
                                        }
                                        return part;
                                    })}
                                </Text>
                            </TextInput>

                            <TouchableOpacity
                                style={[
                                    styles.sendButton,
                                    !commentText.trim() && styles.sendButtonDisabled,
                                ]}
                                onPress={handleSendComment}
                                disabled={!commentText.trim() || isSending}
                            >
                                <Text style={styles.sendButtonText}>
                                    {isSending ? '...' : 'Post'}
                                </Text>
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
        },
        emptyText: {
            textAlign: 'center',
            color: theme.gray,
            marginTop: 20,
        },
        listContent: {
            paddingHorizontal: 20,
            paddingTop: 10,
            // paddingBottom: 90,
        },
        commentItem: {
            flexDirection: 'row',
            marginBottom: 20,
        },
        replyCommentItem: {
            marginTop: 12,
            marginLeft: 32,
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
        commentUserName: {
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
            backgroundColor: '#C51A1A',
            borderRadius: 16,
        },
        sendButtonDisabled: {
            opacity: 0.5,
        },
        sendButtonText: {
            color: 'white',
            fontWeight: '600',
            fontSize: 12,
        },
        keyboardAvoidingView: {
            // width: '100%',
        },
    });

export default CommentBottomSheet;
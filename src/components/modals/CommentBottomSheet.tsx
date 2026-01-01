import React, { forwardRef, useMemo, useState, useCallback } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, Image, KeyboardAvoidingView, Platform } from 'react-native';
import BottomSheet, { BottomSheetScrollView, BottomSheetView, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import CustomBottomSheet from './CustomBottomSheet';
import { useGetCommentsQuery, useCommentPostMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { IMAGES } from '@/assets';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { FEEDICONS } from '@/assets/svg/FeedSvg';

dayjs.extend(relativeTime);

interface CommentBottomSheetProps {
    postId: string;
}

const CommentBottomSheet = forwardRef<BottomSheet, CommentBottomSheetProps>(({ postId }, ref) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyles(themeColor), [themeColor]);
    const [commentText, setCommentText] = useState('');

    const { data: commentsData, isLoading } = useGetCommentsQuery({ postId }, { skip: !postId });

    console.log("commentsData", commentsData);

    const [sendComment, { isLoading: isSending }] = useCommentPostMutation();

    const handleSendComment = async () => {
        if (!commentText.trim() || isSending) return;
        try {
            await sendComment({ postId, content: commentText.trim() }).unwrap();
            setCommentText('');
        } catch (error) {
            console.error('Failed to send comment:', error);
        }
    };

    const renderComment = ({ item }: { item: any }) => (
        <View style={styles.commentItem}>
            <Image source={item.user?.profilePhoto ? { uri: item.user.profilePhoto } : IMAGES.normalUser} style={styles.commentAvatar} />
            <View style={styles.commentContentContainer}>
                <View style={styles.commentHeader}>
                    <Text style={styles.commentUserName}>{item.user?.fullName || 'User'}</Text>
                    <Text style={styles.commentTime}>{dayjs(item.createdAt).fromNow()}</Text>
                </View>
                <Text style={styles.commentText}>{item.content}</Text>
                <TouchableOpacity style={styles.replyButton}>
                    <Text style={styles.replyText}>Reply</Text>
                </TouchableOpacity>
            </View>
            {/* <TouchableOpacity style={styles.commentLikeButton}>
                <FEEDICONS.FireIcon width={16} height={16} fill={item.isLiked ? '#C51A1A' : themeColor.lightBlack} />
            </TouchableOpacity> */}
        </View>
    );

    return (
        <CustomBottomSheet
            ref={ref}
            snapPoints={['70%', '90%']}
            title="Comments"
        >
            <View style={styles.container}>

                {isLoading ? (
                    <Text style={styles.loadingText}>Loading comments...</Text>
                ) : (
                    <FlatList
                        data={commentsData || []}
                        keyExtractor={(item) => item.id}
                        renderItem={renderComment}
                        contentContainerStyle={{
                            paddingHorizontal: 20,
                            paddingBottom: '100%',
                        }}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No comments yet.</Text>
                        }
                        keyboardDismissMode="on-drag"
                    />
                )}

                {/* FIXED INPUT AT BOTTOM */}
                <View
                    style={[
                        styles.inputContainer,
                        { paddingBottom: Platform.OS === 'ios' ? 40 : 20 },
                    ]}
                >
                    <Image source={IMAGES.normalUser} style={styles.inputAvatar} />

                    <BottomSheetTextInput
                        style={styles.input}
                        placeholder="Add your Comment"
                        placeholderTextColor={themeColor.gray}
                        value={commentText}
                        onChangeText={setCommentText}
                        multiline
                    />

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
        </CustomBottomSheet>

    );
});

const createStyles = (theme: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        scrollContent: {
            paddingHorizontal: 20,
            flexGrow: 1,
        },
        loadingText: {
            textAlign: 'center',
            color: theme.text,
            marginTop: 20,
        },
        emptyText: {
            textAlign: 'center',
            color: theme.gray,
            marginTop: 20,
        },
        commentItem: {
            flexDirection: 'row',
            marginBottom: 20,
        },
        commentAvatar: {
            width: 36,
            height: 36,
            borderRadius: 18,
            marginRight: 12,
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
        commentLikeButton: {
            padding: 4,
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 12,
            borderTopWidth: 1,
            borderTopColor: theme.borderColor,
            backgroundColor: theme.primaryLight,
            // position: 'absolute',
            // bottom: 100,
            // left: 0,
            // right: 0,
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
    });

export default CommentBottomSheet;

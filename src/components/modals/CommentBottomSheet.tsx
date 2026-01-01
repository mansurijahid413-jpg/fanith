import React, { forwardRef, useMemo, useState, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { useGetCommentsQuery, useCommentPostMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { IMAGES } from '@/assets';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setTabBarVisible } from '@/store/UISlice';

dayjs.extend(relativeTime);

interface CommentBottomSheetProps {
    postId: string;
}

const CommentBottomSheet = forwardRef<BottomSheet, CommentBottomSheetProps>(({ postId }, ref) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyles(themeColor), [themeColor]);
    const [commentText, setCommentText] = useState('');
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
        }
    }, [dispatch]);

    const handleSendComment = async () => {
        if (!commentText.trim() || isSending) return;
        try {
            await sendComment({ postId, content: commentText.trim() }).unwrap();
            setCommentText('');
        } catch (error) {
            console.error('Failed to send comment:', error);
        }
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

    const renderComment = ({ item }: { item: any }) => (
        <View style={styles.commentItem}>
            <Image source={item.author?.profilePhoto ? { uri: item.author.profilePhoto } : IMAGES.normalUser} style={styles.commentAvatar} />
            <View style={styles.commentContentContainer}>
                <View style={styles.commentHeader}>
                    <Text style={styles.commentUserName}>{item.author?.username || 'User'}</Text>
                    <Text style={styles.commentTime}>{dayjs(item.createdAt).fromNow()}</Text>
                </View>
                <Text style={styles.commentText}>{item.content}</Text>
                <TouchableOpacity style={styles.replyButton}>
                    <Text style={styles.replyText}>Reply</Text>
                </TouchableOpacity>
            </View>
        </View>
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
                        keyExtractor={(item) => item.id}
                        renderItem={renderComment}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No comments yet.</Text>
                        }
                    />
                )}

                {/* Fixed Input Container */}
                <View style={[styles.inputContainer, { paddingBottom: bottom + 20 }]}>
                    <Image source={user?.profilePhoto ? { uri: user.profilePhoto } : IMAGES.normalUser} style={styles.inputAvatar} />

                    <BottomSheetTextInput
                        style={styles.input}
                        placeholder="Add your comment"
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
        inputContainer: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,

            borderTopWidth: 1,
            borderTopColor: theme.borderColor,
            backgroundColor: theme.primary,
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
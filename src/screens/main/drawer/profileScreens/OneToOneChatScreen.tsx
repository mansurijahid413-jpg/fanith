import { FlatList, Image, Platform, Pressable, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { navigate, navigateBack } from '@/utils/navigation.utils';
import { BackArrow } from '@/assets/svg/AuthSvg';
import ChatBubble from '@/components/layout/chatComponent/ChatBubble';
import { IMAGES } from '@/assets';
import MessageInlineActions from '@/components/layout/chatComponent/MessageInlineActions';
import { useGetConversationByIdQuery, useGetDMMessagesQuery, useLazyGetDMMessagesQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import { connectDMSocket, joinDMRoom, leaveDMRoom, onDMMessage, sendDMMessage, startTyping, stopTyping, readAllMessages, onDMTyping, offDMEvent, onDMJoined, onReadConfirmed, onReadReceipt, reactToDM, unreactToDM, onDMReactionUpdated, onDMMessageDeleted, deleteDMMessage as deleteDMMessageSocket } from '@/service/socket/dmSocketService';
import moment from 'moment';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { CloseIcon } from '@/assets/svg/UploadSvg';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import FastImage from '@d11/react-native-fast-image';
import { BackIcon, HeaderNavBackIcon } from '@/assets/svg/MainSvg';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { MetaEvents } from '@/utils/metaEvents';

const OneToOneChatScreen = () => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const { user: currentUser, isGuest } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const route = useRoute<any>();
    const { user } = route.params || {};

    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
    const [isTyping, setIsTyping] = useState(false);
    const [replyingTo, setReplyingTo] = useState<any>(null);
    const flatListRef = useRef<FlatList>(null);
    const typingTimeoutRef = useRef<any>(null);
    const guestAuthSheetRef = useRef<BottomSheet>(null);

    const [isDeletingMessage, setIsDeletingMessage] = useState(false);

    const handleGuestAction = useCallback(() => {
        guestAuthSheetRef.current?.expand();
    }, []);

    const [beforeId, setBeforeId] = useState<string | undefined>(undefined);
    const [hasNext, setHasNext] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // Get conversation details to get roomId
    const { data: chatDetails } = useGetConversationByIdQuery(user?.id || '', {
        skip: !user?.id
    });

    // Priority: roomId from navigation params, then from conversation API
    const roomId = useMemo(() =>
        user?.roomId || chatDetails?.data?.roomId || '',
        [user?.roomId, chatDetails?.data?.roomId]
    );

    // Get old messages
    const { data: oldMessagesData, isFetching: isInitialLoading } = useGetDMMessagesQuery({ roomId, limit: 20 }, {
        skip: !roomId
    });
    const [triggerFetchMore] = useLazyGetDMMessagesQuery();

    // Initialize messages from API
    useEffect(() => {
        if (oldMessagesData?.data?.messages) {
            const msgs = [...oldMessagesData.data.messages].reverse();
            setMessages(msgs);
            setHasNext(oldMessagesData.data.hasMore);
            if (oldMessagesData.data.oldestMessageId) {
                setBeforeId(oldMessagesData.data.oldestMessageId);
            } else if (msgs.length > 0) {
                setBeforeId(msgs[msgs.length - 1].id || msgs[msgs.length - 1]._id);
            }
        }
    }, [oldMessagesData]);

    const handleLoadMore = async () => {

        console.log("dwtghjklsfdegdhjklfqdsfghjkd");

        if (!hasNext || isLoadingMore || isInitialLoading || !roomId) return;
        console.log("----->", beforeId);


        setIsLoadingMore(true);
        try {
            const res = await triggerFetchMore({ roomId, beforeId, limit: 20 }).unwrap();
            console.log("oldMessagesData----->", res);

            if (res?.data?.messages) {
                const newMsgs = [...res.data.messages].reverse();
                setMessages(prev => [...prev, ...newMsgs]);
                setHasNext(res.data.hasMore);
                if (res.data.oldestMessageId) {
                    setBeforeId(res.data.oldestMessageId);
                } else if (newMsgs.length > 0) {
                    setBeforeId(newMsgs[newMsgs.length - 1].id || newMsgs[newMsgs.length - 1]._id);
                }
            }
        } catch (error) {
            console.error('Error loading more messages:', error);
        } finally {
            setIsLoadingMore(false);
        }
    };

    // Socket Setup
    useEffect(() => {
        if (!roomId) return;

        let cleanupFunctions: (() => void)[] = [];

        const setupSocket = async () => {
            try {
                await connectDMSocket();
                joinDMRoom(roomId);
                readAllMessages(roomId);

                const handleMessage = (newMessage: any) => {
                    if (newMessage.roomId === roomId) {
                        setMessages((prev) => {
                            const existsIndex = prev.findIndex(m =>
                                (m.id === newMessage.id || m._id === newMessage.id) ||
                                (m.id?.startsWith('temp-') && m.content === newMessage.content)
                            );

                            // Enrich with reply context if available
                            let enrichedMessage = newMessage;
                            if (enrichedMessage.replyToId && !enrichedMessage.replyTo) {
                                const repliedMsg = prev.find((m) => (m.id === enrichedMessage.replyToId || m._id === enrichedMessage.replyToId));
                                if (repliedMsg) {
                                    enrichedMessage = { ...enrichedMessage, replyTo: repliedMsg };
                                }
                            }

                            if (existsIndex !== -1) {
                                const newMsgs = [...prev];
                                newMsgs[existsIndex] = enrichedMessage;
                                return newMsgs;
                            }
                            return [enrichedMessage, ...prev];
                        });

                        // If message is from other user, mark as read
                        // console.log("newMessage.senderId !== currentUser?.id && newMessage.sender?.id !== currentUser?.id------>", newMessage.senderId !== currentUser?.id && newMessage.sender?.id !== currentUser?.id);
                        if (newMessage.senderId !== currentUser?.id && newMessage.sender?.id !== currentUser?.id) {
                            readAllMessages(roomId);
                        }
                    }
                };

                const handleTyping = (data: any) => {
                    if (data.userId !== currentUser?.id) {
                        setIsTyping(data.isTyping ?? (data.state === 'start' || !!data.userId));
                    }
                };

                const handleReadConfirmed = (data: any) => {
                    console.log("readConfirmed--------->", data);
                    if (data.roomId === roomId) {
                        setMessages((prev) =>
                            prev.map((msg) => ({ ...msg, isRead: true }))
                        );
                    }
                };

                const handleReadReceipt = (data: any) => {
                    if (data.roomId === roomId) {
                        setMessages((prev) =>
                            prev.map((msg) =>
                                (msg.id === data.messageId || msg._id === data.messageId)
                                    ? { ...msg, isRead: true }
                                    : msg
                            )
                        );
                    }
                };

                const handleReactionUpdated = (data: any) => {
                    setMessages((prev) =>
                        prev.map((msg) =>
                            (msg.id === data.messageId || msg._id === data.messageId)
                                ? { ...msg, reactions: data.reactions }
                                : msg
                        )
                    );
                };

                const handleMessageDeleted = (data: any) => {
                    setActiveMessageId(prev => (prev === data.messageId ? null : prev));
                    setIsDeletingMessage(false);
                    setMessages((prev) =>
                        prev.map((msg) =>
                            (msg.id === data.messageId || msg._id === data.messageId)
                                ? { ...msg, isDeleted: true, deletedBy: data.deletedBy, deletedAt: data.deletedAt }
                                : msg
                        )
                    );
                };

                onDMJoined((data) => console.log('Joined DM Room:', data));
                onDMMessage(handleMessage);
                onDMTyping(handleTyping);
                onReadConfirmed(handleReadConfirmed);
                onReadReceipt(handleReadReceipt);
                onDMReactionUpdated(handleReactionUpdated);
                onDMMessageDeleted(handleMessageDeleted);

                cleanupFunctions = [
                    () => offDMEvent('dm:message', handleMessage),
                    () => offDMEvent('dm:typing', handleTyping),
                    () => offDMEvent('dm:read:all:confirmed', handleReadConfirmed),
                    () => offDMEvent('dm:read:receipt', handleReadReceipt),
                    () => offDMEvent('dm:reaction:updated', handleReactionUpdated),
                    () => offDMEvent('dm:message:deleted', handleMessageDeleted),
                ];
            } catch (error) {
                console.error('Socket connection error:', error);
            }
        };

        setupSocket();

        return () => {
            leaveDMRoom(roomId);
            cleanupFunctions.forEach(fn => fn());
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, [roomId, currentUser?.id]);

    const handleSendMessage = useCallback(() => {
        if (isGuest) {
            handleGuestAction();
            return;
        }
        if (!message.trim()) return;

        const receiverId = user?.id || user?.otherUser?.id;
        const replyToId = replyingTo?.id || replyingTo?._id;
        const tempId = `temp-${Date.now()}`;

        // Optimistic message object
        const optimisticMessage = {
            id: tempId,
            roomId: roomId,
            sender: {
                id: currentUser?.id,
                username: currentUser?.username,
                profilePhoto: currentUser?.profilePhoto
            },
            content: message,
            messageType: 'text',
            isRead: false,
            createdAt: new Date().toISOString(),
            replyToId: replyToId,
            replyTo: replyingTo || undefined,
        };

        // Push locally for instant feedback
        setMessages((prev) => [optimisticMessage, ...prev]);
        MetaEvents.logSendMessage();


        sendDMMessage({
            receiverId: receiverId,
            content: message,
            messageType: 'text',
            replyToId: replyToId,
            tempId: tempId
        }, (response) => {
            if (response) {
                setMessages((prev) => {
                    const idx = prev.findIndex((m) => m.id === tempId);
                    if (idx !== -1) {
                        const newMessages = [...prev];
                        // Preserve reply context if it was optimistic
                        const updatedMessage = {
                            ...response,
                            replyTo: response.replyTo || optimisticMessage.replyTo
                        };
                        newMessages[idx] = updatedMessage;
                        return newMessages;
                    }
                    return prev;
                });
            }
        });

        setMessage('');
        setReplyingTo(null);
        stopTyping(roomId);

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
    }, [message, user, roomId, currentUser, isGuest, handleGuestAction, replyingTo]);

    const handleReply = useCallback((item: any) => {
        setReplyingTo(item);
    }, []);

    const handleCancelReply = useCallback(() => {
        setReplyingTo(null);
    }, []);

    const handleTextChange = useCallback((text: string) => {
        setMessage(text);

        if (text.length > 0) {
            startTyping(roomId);

            // Clear existing timeout
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }

            // Stop typing after 3 seconds of no typing
            typingTimeoutRef.current = setTimeout(() => {
                stopTyping(roomId);
            }, 3000);
        } else {
            stopTyping(roomId);
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        }
    }, [roomId]);

    const handleReaction = useCallback((item: any, emoji: string) => {
        if (isGuest) {
            handleGuestAction();
            return;
        }
        const myReaction = item.reactions?.find((r: any) =>
            (r.userId || r.senderId) === currentUser?.id
        );

        if (myReaction && myReaction.emoji === emoji) {
            unreactToDM({ messageId: item.id || item._id });
        } else {
            reactToDM({ messageId: item.id || item._id, emoji });
        }
        setActiveMessageId(null);
    }, [currentUser?.id, isGuest, handleGuestAction]);

    const handleDeleteMessage = useCallback((messageId: string) => {
        setIsDeletingMessage(true);
        deleteDMMessageSocket({ messageId });
        // Set a timeout to clear loading in case socket fails
        setTimeout(() => setIsDeletingMessage(false), 5000);
    }, []);

    const getMessageId = useCallback((item: any) => item.id || item._id, []);

    const renderItem = useCallback(({ item, index }: { item: any, index: number }) => {
        const isMyMessage = (item.sender?.id || item.senderId || item.userId) === currentUser?.id;
        const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;
        const showDate = !nextMessage ||
            moment(item.createdAt).format('YYYY-MM-DD') !== moment(nextMessage.createdAt).format('YYYY-MM-DD');

        const messageId = getMessageId(item);

        return (
            <View>
                {showDate && (
                    <Text style={styles.dateSeparator}>
                        {moment(item.createdAt).fromNow()}
                    </Text>
                )}
                <ChatBubble
                    message={item.content || item.message}
                    time={moment(item.createdAt).format('hh:mm A')}
                    isMyMessage={isMyMessage}
                    isRead={item.isRead}
                    reactions={item.reactions}
                    onReactionPress={(r) => {
                        const reactionUserId = r.userId || r.senderId || r.sender?.id;
                        if (reactionUserId === currentUser?.id) {
                            unreactToDM({ messageId });
                        }
                    }}
                    onLongPress={() => !item.isDeleted && setActiveMessageId(messageId)}
                    onReply={() => !item.isDeleted && handleReply(item)}
                    replyTo={item.replyTo}
                    isDeleted={item.isDeleted}
                />
                {activeMessageId === messageId && (
                    <MessageInlineActions
                        isMyMessage={isMyMessage}
                        themeColor={themeColor}
                        onReact={(emoji) => handleReaction(item, emoji)}
                        onReply={() => {
                            handleReply(item);
                            setActiveMessageId(null);
                        }}
                        onDelete={() => handleDeleteMessage(messageId)}
                        isDeleting={isDeletingMessage}
                    />
                )}
            </View>
        );
    }, [messages, currentUser?.id, activeMessageId, themeColor, handleReaction, getMessageId, styles.dateSeparator, isDeletingMessage]);

    const keyExtractor = useCallback((item: any, index: number) =>
        getMessageId(item) || index.toString(),
        [getMessageId]
    );

    const displayName = useMemo(() =>
        user?.fullName || user?.name || user?.username || 'User',
        [user]
    );

    return (
        <SafeAreaWrapper
            StatusBarStyle='light-content'
            style={styles.mainContainer}
            statusBarColor={themeColor.secondery}
        >
            <GuestAuthBottomSheet
                ref={guestAuthSheetRef}
            />
            {/* Header */}
            <Pressable onPress={() => setActiveMessageId(null)}>
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <TouchableOpacity onPress={navigateBack} style={styles.backButton}>
                            <HeaderNavBackIcon fill={themeColor.text} height={20} width={20} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {
                            if (currentUser?.id === user?.id) {
                                navigate('ProfileDetailScreen');
                            } else {
                                navigate('OtherUserProfileDetail', { userId: user?.id });
                            }
                        }}>
                            <FastImage
                                source={user?.profilePhoto ? { uri: user.profilePhoto } : IMAGES.normalUser}
                                style={styles.avatar}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {
                            if (currentUser?.id === user?.id) {
                                navigate('ProfileDetailScreen');
                            } else {
                                navigate('OtherUserProfileDetail', { userId: user?.id });
                            }
                        }}>
                            <Text style={styles.headerTitle}>{displayName}</Text>
                            {isTyping && <Text style={styles.typingText}>typing...</Text>}
                        </TouchableOpacity>
                    </View>
                </View>
            </Pressable>

            {/* Chat Area */}
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
                keyboardVerticalOffset={
                    Platform.OS === 'ios'
                        ? 0
                        : 0
                }
            >
                <FlatList
                    ref={flatListRef}
                    inverted
                    data={messages}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    contentContainerStyle={styles.chatContent}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.2}
                    scrollEventThrottle={16}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    onScrollBeginDrag={() => setActiveMessageId(null)}
                />

                {/* Input Area */}
                <View style={styles.inputContainerMain}>
                    {replyingTo && (
                        <View style={styles.replyPreviewContainer}>
                            <View style={styles.replyContent}>
                                <Text style={styles.replyingToText}>
                                    Replying to {replyingTo.sender?.username || replyingTo.sender?.name || 'User'}
                                </Text>
                                <Text style={styles.replyMessageText} numberOfLines={1}>
                                    {replyingTo.content}
                                </Text>
                            </View>
                            <TouchableOpacity
                                style={styles.cancelReplyButton}
                                onPress={handleCancelReply}
                            >
                                <CloseIcon color={themeColor.text} />
                            </TouchableOpacity>
                        </View>
                    )}
                    <View style={styles.inputContainer}>
                        <TouchableOpacity style={styles.iconButton} />
                        <TextInput
                            style={styles.input}
                            placeholder="Type your message"
                            placeholderTextColor={themeColor.lightBlack}
                            value={message}
                            onChangeText={handleTextChange}
                            multiline
                            onSubmitEditing={handleSendMessage}
                            blurOnSubmit={false}
                            editable={!isGuest}
                            onPressIn={() => {
                                if (isGuest) handleGuestAction();
                            }}
                        />
                        <TouchableOpacity onPress={handleSendMessage} style={styles.iconButton}>
                            <Text style={styles.sendButtonText}>Send</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaWrapper>
    )
}

export default OneToOneChatScreen

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        header: {
            backgroundColor: themeColor.primary,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: s(16),
            paddingVertical: vs(12),
            height: vs(60),
        },
        headerLeft: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        backButton: {
            padding: s(5),
            marginRight: 10,
            borderWidth: 1,
            borderColor: themeColor.secondery,
            borderRadius: s(49),
        },
        avatar: {
            width: s(40),
            height: vs(40),
            borderRadius: s(20),
            marginRight: 10,
            backgroundColor: '#ccc',
        },
        headerTitle: {
            color: themeColor.text,
            fontSize: ms(18),
            fontWeight: 'bold',
        },
        typingText: {
            color: themeColor.text,
            fontSize: ms(10),
            opacity: 0.8,
        },
        keyboardAvoidingView: {
            flex: 1,
        },
        chatContent: {
            flexGrow: 1,
            paddingBottom: vs(20),
        },
        dateSeparator: {
            textAlign: 'center',
            color: themeColor.text,
            fontSize: ms(12),
            marginVertical: vs(15),
            opacity: 0.7,
        },
        sendButtonText: {
            color: themeColor.secondery,
            fontWeight: 'bold',
        },
        inputContainerMain: {
            backgroundColor: themeColor.primary,
            margin: s(16),
            borderRadius: s(25),
            marginBottom: vs(20),
            borderWidth: 1,
            borderColor: themeColor.text,
            overflow: 'hidden'
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: s(10),
            paddingVertical: vs(10),
        },
        replyPreviewContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.05)',
            padding: s(10),
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(0,0,0,0.1)',
        },
        replyContent: {
            flex: 1,
        },
        replyingToText: {
            fontSize: ms(12),
            color: themeColor.secondery,
            fontWeight: 'bold',
        },
        replyMessageText: {
            fontSize: ms(14),
            color: themeColor.text,
            marginTop: vs(2),
        },
        cancelReplyButton: {
            padding: s(4),
        },
        iconButton: {
            padding: s(8),
        },
        input: {
            flex: 1,
            color: themeColor.text,
            fontSize: ms(16),
            paddingHorizontal: s(10),
            maxHeight: 100,
        },
    })
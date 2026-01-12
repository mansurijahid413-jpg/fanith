import { FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { navigateBack } from '@/utils/navigation.utils';
import { BackArrow } from '@/assets/svg/AuthSvg';
import ChatBubble from '@/components/layout/chatComponent/ChatBubble';
import { IMAGES } from '@/assets';
import MessageInlineActions from '@/components/layout/chatComponent/MessageInlineActions';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { useGetConversationByIdQuery, useGetDMMessagesQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import { connectDMSocket, joinDMRoom, leaveDMRoom, onDMMessage, sendDMMessage, startTyping, stopTyping, readAllMessages, onDMTyping, offDMEvent, onDMJoined, onReadConfirmed, onReadReceipt, reactToDM, unreactToDM, onDMReactionUpdated } from '@/service/socket/dmSocketService';
import moment from 'moment';

const OneToOneChatScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { user: currentUser } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { user } = route.params || {};
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [activeMessageId, setActiveMessageId] = useState<string | null>(null)
    const [isTyping, setIsTyping] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    // Get conversation details to get roomId
    const { data: chatDetails } = useGetConversationByIdQuery(user?.id || '', {
        skip: !user?.id
    });
    console.log("user---->", user);


    // Priority: roomId from navigation params, then from conversation API
    const roomId = user?.roomId || chatDetails?.data?.roomId || '';

    // Get old messages
    const { data: oldMessagesData, isLoading: isMessagesLoading } = useGetDMMessagesQuery(roomId, {
        skip: !roomId
    });

    // Initialize messages from API
    useEffect(() => {
        if (oldMessagesData?.data?.messages) {
            setMessages(oldMessagesData.data.messages);
        }
    }, [oldMessagesData]);

    // Socket Setup
    useEffect(() => {
        if (!roomId) return;

        const setupSocket = async () => {
            try {
                await connectDMSocket();
                joinDMRoom(roomId);
                readAllMessages(roomId);

                onDMJoined((data) => {
                    console.log('Joined DM Room:', data);
                });

                const handleMessage = (newMessage: any) => {
                    console.log('New DM Message received:', newMessage);

                    if (newMessage.roomId === roomId) {
                        setMessages((prev) => {
                            const existsIndex = prev.findIndex(m =>
                                (m.id === newMessage.id || m._id === newMessage.id) ||
                                (m.id?.startsWith('temp-') && m.content === newMessage.content)
                            );

                            if (existsIndex !== -1) {
                                const newMsgs = [...prev];
                                newMsgs[existsIndex] = newMessage;
                                return newMsgs;
                            }
                            return [...prev, newMessage];
                        });

                        // If message is from other user, mark as read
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
                    console.log('Read confirmed (all):', data);
                    if (data.roomId === roomId) {
                        setMessages((prev) =>
                            prev.map((msg) => ({ ...msg, isRead: true }))
                        );
                    }
                };

                const handleReadReceipt = (data: any) => {
                    console.log('Read receipt (individual):', data);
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
                    console.log('Reaction updated:', data);
                    setMessages((prev) =>
                        prev.map((msg) =>
                            (msg.id === data.messageId || msg._id === data.messageId)
                                ? { ...msg, reactions: data.reactions }
                                : msg
                        )
                    );
                };

                onDMMessage(handleMessage);
                onDMTyping(handleTyping);
                onReadConfirmed(handleReadConfirmed);
                onReadReceipt(handleReadReceipt);
                onDMReactionUpdated(handleReactionUpdated);

                return () => {
                    offDMEvent('dm:message', handleMessage);
                    offDMEvent('dm:typing', handleTyping);
                    offDMEvent('dm:read:all:confirmed', handleReadConfirmed);
                    offDMEvent('dm:read:receipt', handleReadReceipt);
                    offDMEvent('dm:reaction:updated', handleReactionUpdated);
                };
            } catch (error) {
                console.error('Socket connection error:', error);
            }
        };

        const cleanup = setupSocket();

        return () => {
            leaveDMRoom(roomId);
            cleanup.then(cleanFn => cleanFn && cleanFn());
        };
    }, [roomId, currentUser?.id]);

    const handleSendMessage = () => {
        if (!message.trim()) return;

        const receiverId = user?.id || user?.otherUser?.id;

        // Optimistic message object
        const optimisticMessage = {
            id: `temp-${Date.now()}`,
            roomId: roomId,
            sender: {
                id: currentUser?.id,
                username: currentUser?.username,
                profilePhoto: currentUser?.profilePhoto
            },
            content: message,
            messageType: 'text',
            isRead: false,
            createdAt: new Date().toISOString()
        };

        // Push locally for instant feedback
        setMessages((prev) => [...prev, optimisticMessage]);

        sendDMMessage({
            receiverId: receiverId,
            content: message,
            messageType: 'text'
        });

        setMessage('');
        stopTyping(roomId);
    };

    const handleTextChange = (text: string) => {
        setMessage(text);
        if (text.length > 0) {
            startTyping(roomId);
        } else {
            stopTyping(roomId);
        }
    };

    const renderItem = ({ item, index }: { item: any, index: number }) => {
        const isMyMessage = (item.sender?.id || item.senderId || item.userId) === currentUser?.id;
        const prevMessage = index > 0 ? messages[index - 1] : null;
        const showDate = !prevMessage || moment(item.createdAt).format('YYYY-MM-DD') !== moment(prevMessage.createdAt).format('YYYY-MM-DD');

        return (
            <View>
                {showDate && (
                    <Text style={styles.dateSeparator}>{moment(item.createdAt).format('MMMM DD, YYYY')}</Text>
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
                            unreactToDM({ messageId: item.id || item._id });
                        }
                    }}
                    onLongPress={() => {
                        setActiveMessageId(item.id || item._id)
                    }}
                />
                {activeMessageId === (item.id || item._id) && (
                    <MessageInlineActions
                        isMyMessage={isMyMessage}
                        themeColor={themeColor}
                        onReact={(emoji) => {
                            console.log('React:', emoji, item)
                            const myReaction = item.reactions?.find((r: any) => (r.userId || r.senderId) === currentUser?.id);

                            if (myReaction && myReaction.emoji === emoji) {
                                unreactToDM({ messageId: item.id || item._id });
                            } else {
                                reactToDM({ messageId: item.id || item._id, emoji });
                            }
                            setActiveMessageId(null)
                        }}
                        onReply={() => {
                            console.log('Reply:', item)
                            setActiveMessageId(null)
                        }}
                        onDelete={() => {
                            console.log('Delete:', item)
                            setActiveMessageId(null)
                        }}
                    />
                )}
            </View>
        );
    };

    console.log("messages", messages);


    return (
        <SafeAreaWrapper
            StatusBarStyle='light-content'
            style={styles.mainContainer}
            statusBarColor={themeColor.secondery}
        >
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => navigateBack()} style={styles.backButton}>
                        <BackArrow fill="#FFF" />
                    </TouchableOpacity>
                    <Image source={user?.profilePhoto ? { uri: user?.profilePhoto } : IMAGES.normalUser} style={styles.avatar} />
                    <View>
                        <Text style={styles.headerTitle}>{user?.fullName || user?.name || user?.username || 'User'}</Text>
                        {isTyping && <Text style={styles.typingText}>typing...</Text>}
                    </View>
                </View>
                {/* <TouchableOpacity style={styles.menuButton}>
                    <FEEDICONS.ThreeDotIcon />
                </TouchableOpacity> */}
            </View>

            {/* Chat Area */}
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                // keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 30}

                style={styles.keyboardAvoidingView}
            >
                <Pressable
                    style={{ flex: 1 }}
                    onPress={() => setActiveMessageId(null)}
                >
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        keyExtractor={(item, index) => item.id || item._id || index.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.chatContent}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                        onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    />
                </Pressable>

                {/* Input Area */}
                <View style={styles.inputContainer}>
                    <TouchableOpacity style={styles.iconButton}>
                    </TouchableOpacity>
                    <TextInput
                        style={styles.input}
                        placeholder="Type your message"
                        placeholderTextColor={themeColor.lightBlack}
                        value={message}
                        onChangeText={handleTextChange}
                        multiline
                        onSubmitEditing={handleSendMessage}
                    />
                    <TouchableOpacity onPress={handleSendMessage} style={styles.iconButton}>
                        <Text style={styles.sendButtonText}>Send</Text>
                    </TouchableOpacity>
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
            backgroundColor: themeColor.secondery,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingVertical: 12,
            height: 60,
        },
        headerLeft: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        backButton: {
            padding: 5,
            marginRight: 10,
        },
        avatar: {
            width: 40,
            height: 40,
            borderRadius: 20,
            marginRight: 10,
            backgroundColor: '#ccc',
        },
        headerTitle: {
            color: '#FFF',
            fontSize: 18,
            fontWeight: 'bold',
        },
        typingText: {
            color: '#FFF',
            fontSize: 10,
            opacity: 0.8,
        },
        menuButton: {
            padding: 5,
        },
        keyboardAvoidingView: {
            flex: 1,
        },
        chatContent: {
            flexGrow: 1,
            justifyContent: 'flex-end',
            paddingBottom: 20,
        },
        dateSeparator: {
            textAlign: 'center',
            color: '#FFF',
            fontSize: 12,
            marginVertical: 15,
            opacity: 0.7,
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#1E1E1E',
            paddingHorizontal: 10,
            paddingVertical: 10,
            margin: 16,
            borderRadius: 25,
        },
        iconButton: {
            padding: 8,
        },
        input: {
            flex: 1,
            color: '#FFF',
            fontSize: 16,
            paddingHorizontal: 10,
            height: 40,
        },
        sendButtonText: {
            color: themeColor.secondery,
            fontWeight: 'bold',
        }
    })
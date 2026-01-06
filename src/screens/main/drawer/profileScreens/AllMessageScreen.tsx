import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';

import { IMAGES } from '@/assets';
import { SearchIcon } from '@/assets/svg/MainSvg';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import MessageItem from '@/components/layout/chatComponent/MessageItem';
import { themeType } from '@/interface/theme.type';
import { useGetAllConversationsQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import { RootState } from '@/store';
import { onDMNew, connectDMSocket, offDMEvent, onReadConfirmed } from '@/service/socket/dmSocketService';

const AllMessageScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { user: currentUser } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation<any>();
    const { data: conversationsData, isLoading } = useGetAllConversationsQuery();
    const [localConversations, setLocalConversations] = React.useState<any[]>([]);

    useEffect(() => {
        if (conversationsData?.data?.conversations) {
            setLocalConversations(conversationsData.data.conversations);
        }
    }, [conversationsData]);

    const handlePress = (item: any) => {
        // Clear unread count locally
        setLocalConversations(prev => prev.map(c =>
            c.roomId === item.roomId ? { ...c, unreadCount: 0 } : c
        ));

        // Pass the otherUser details and roomId to OneToOneChatScreen
        navigation.navigate('OneToOneChatScreen', {
            user: {
                ...item.otherUser,
                roomId: item.roomId
            }
        });
    };

    useEffect(() => {
        connectDMSocket();

        const handleNewDM = (data: any) => {
            console.log('newmessage-------', data);
            const { message, senderId } = data;

            setLocalConversations((prev) => {
                const existingIndex = prev.findIndex(c => c.roomId === message.roomId);

                if (existingIndex !== -1) {
                    const updated = [...prev];
                    const conversation = { ...updated[existingIndex] };

                    conversation.lastMessage = {
                        ...conversation.lastMessage,
                        content: message.content,
                        createdAt: message.createdAt
                    };

                    // Only increment if message is from others
                    if (senderId !== currentUser?.id) {
                        conversation.unreadCount = (conversation.unreadCount || 0) + 1;
                    }

                    // Remove from old position and add to top
                    updated.splice(existingIndex, 1);
                    return [conversation, ...updated];
                } else {
                    // New conversation
                    const newConversation = {
                        id: message.id,
                        roomId: message.roomId,
                        otherUser: message.sender,
                        lastMessage: {
                            content: message.content,
                            createdAt: message.createdAt
                        },
                        unreadCount: senderId !== currentUser?.id ? 1 : 0
                    };
                    return [newConversation, ...prev];
                }
            });
        };

        onDMNew(handleNewDM);

        const handleReadConfirmed = (data: any) => {
            console.log('Read confirmed in AllMessageScreen:', data);
            setLocalConversations((prev) =>
                prev.map((c) =>
                    c.roomId === data.roomId ? { ...c, unreadCount: 0 } : c
                )
            );
        };

        onReadConfirmed(handleReadConfirmed);

        return () => {
            offDMEvent('dm:new', handleNewDM);
            offDMEvent('dm:read:all:confirmed', handleReadConfirmed);
        };
    }, [currentUser?.id]);

    const renderEmpty = () => {
        if (isLoading) return null;
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No conversations found</Text>
            </View>
        );
    };

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title='Message' titleColor={themeColor.text} RightIcon={<SearchIcon />} />
            {isLoading && localConversations.length === 0 ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color={themeColor.secondery} />
                </View>
            ) : (
                <FlatList
                    data={localConversations}
                    keyExtractor={(item) => item.id || item.roomId}
                    ListEmptyComponent={renderEmpty}
                    renderItem={({ item }) => {
                        const otherUser = item.otherUser || {};
                        const lastMsg = item.lastMessage || {};

                        return (
                            <MessageItem
                                item={{
                                    id: item.id,
                                    name: otherUser.fullName || otherUser.username || 'User',
                                    message: lastMsg.content || 'No messages yet',
                                    time: lastMsg.createdAt ? moment(lastMsg.createdAt).fromNow() : '',
                                    avatar: otherUser.profilePhoto ? { uri: otherUser.profilePhoto } : IMAGES.normalUser,
                                    unreadCount: item.unreadCount,
                                }}
                                onPress={() => handlePress(item)}
                            />
                        )
                    }}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </SafeAreaWrapper>
    )
}

export default AllMessageScreen

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        listContent: {
            paddingBottom: 20,
            flexGrow: 1,
        },
        loaderContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 100,
        },
        emptyText: {
            color: themeColor.text,
            fontSize: 16,
            opacity: 0.6,
        }
    })
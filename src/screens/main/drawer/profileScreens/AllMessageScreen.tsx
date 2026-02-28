import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';

import { IMAGES } from '@/assets';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import MessageItem from '@/components/layout/chatComponent/MessageItem';
import { CloseIcon, SearchIcon } from '@/assets/svg/UploadSvg';
import { themeType } from '@/interface/theme.type';
import { useGetAllConversationsQuery, useLazyGetAllConversationsQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import { RootState } from '@/store';
import { onDMNew, connectDMSocket, offDMEvent, onReadConfirmed } from '@/service/socket/dmSocketService';
import BannerAdView from '@/components/ads/BannerAdView';
import { BannerAdSize } from 'react-native-google-mobile-ads';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const AllMessageScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { user: currentUser } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [page, setPage] = React.useState<number>(1);
    const [search, setSearch] = React.useState<string>('');
    const navigation = useNavigation<any>();
    const [searchQuery, setSearchQuery] = React.useState<string>('');
    const [isSearchVisible, setIsSearchVisible] = React.useState<boolean>(false);

    // RTK fetch + lazy fetch for refetching
    const { data: conversationsData, isLoading, refetch } = useGetAllConversationsQuery({ search });
    const [triggerGetAllConversations] = useLazyGetAllConversationsQuery();

    console.log("conversationsDatapppp---->", conversationsData);


    const [localConversations, setLocalConversations] = React.useState<any[]>([]);
    const [refreshing, setRefreshing] = React.useState<boolean>(false);

    // Debounce search
    useEffect(() => {
        const handler = setTimeout(() => {
            setSearch(searchQuery);
        }, 500);

        return () => clearTimeout(handler);
    }, [searchQuery]);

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

    // Pull to refresh logic
    const onRefresh = async () => {
        setRefreshing(true);
        try {
            // Use RTK lazy query to fetch latest data
            const result = await triggerGetAllConversations({ search }, true);
            if (result?.data?.data?.conversations) {
                setLocalConversations(result.data.data.conversations);
            }
        } catch (e) {
            // Optionally handle error
        }
        setRefreshing(false);
    }

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <BannerAdView size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
            <StackHeader
                title='Message'
                titleColor={themeColor.text}
                RightIcon={
                    <TouchableOpacity onPress={() => {
                        setIsSearchVisible(!isSearchVisible);
                        if (isSearchVisible) {
                            setSearchQuery('');
                        }
                    }}>
                        {isSearchVisible ? <CloseIcon color={themeColor.text} /> : <SearchIcon color={themeColor.text} />}
                    </TouchableOpacity>
                }
            />
            {isSearchVisible && (
                <View style={styles.searchContainer}>
                    <View style={styles.searchInputWrapper}>
                        <SearchIcon color={themeColor.text} size={18} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search messages..."
                            placeholderTextColor={themeColor.lightBlack}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoFocus
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <CloseIcon color={themeColor.text} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            )}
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
                                    badgeUrl: item.otherUser.overallBadgeImageUrl,
                                    unreadCount: item.unreadCount,
                                }}
                                onPress={() => handlePress(item)}
                            />
                        )
                    }}
                    contentContainerStyle={styles.listContent}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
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
            paddingBottom: vs(20),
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
            marginTop: vs(100),
        },
        emptyText: {
            color: themeColor.text,
            fontSize: ms(16),
            opacity: 0.6,
        },
        searchContainer: {
            paddingHorizontal: s(16),
            paddingVertical: vs(10),
            backgroundColor: themeColor.primary,
        },
        searchInputWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            borderRadius: s(10),
            paddingHorizontal: s(12),
            height: vs(45),
            borderWidth: 1,
            borderColor: themeColor.gray,
        },
        searchInput: {
            flex: 1,
            marginLeft: 10,
            color: themeColor.text,
            fontSize: ms(15),
            paddingVertical: vs(0),
        }
    })
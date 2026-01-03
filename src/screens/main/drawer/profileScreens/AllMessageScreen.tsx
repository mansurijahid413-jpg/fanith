import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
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

const AllMessageScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation<any>();
    const { data: conversationsData, isLoading } = useGetAllConversationsQuery();

    const conversations = conversationsData?.data?.conversations || [];

    const handlePress = (item: any) => {
        // Pass the otherUser details and roomId to OneToOneChatScreen
        navigation.navigate('OneToOneChatScreen', {
            user: {
                ...item.otherUser,
                roomId: item.roomId
            }
        });
    };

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
            {isLoading ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color={themeColor.secondery} />
                </View>
            ) : (
                <FlatList
                    data={conversations}
                    keyExtractor={(item) => item.id}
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
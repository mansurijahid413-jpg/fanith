import { FlatList, StyleSheet, View } from 'react-native'
import React, { useMemo } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { SearchIcon } from '@/assets/svg/MainSvg';
import MessageItem from '@/components/layout/chatComponent/MessageItem';
import { useNavigation } from '@react-navigation/native';
import { IMAGES } from '@/assets';
import { useGetAllConversationsQuery } from '@/service/rtkQuery/endpoints/userEndpoints';

// Static Data based on Screenshot
const MESSAGES_DATA = [
    {
        id: '1',
        name: 'Jacob Jones',
        message: 'Get ready to rock and roll with us! We...',
        time: '2:30 PM',
        avatar: IMAGES.normalUser,
        unreadCount: 1,
    },
    {
        id: '2',
        name: 'Robert Fox',
        message: 'About what we spoke the other time ...',
        time: '2:30 PM',
        avatar: IMAGES.normalUser,
        unreadCount: 1,
    },
    {
        id: '3',
        name: 'Guy Hawkins',
        message: 'Just checking up on you',
        time: '2:30 PM',
        avatar: IMAGES.normalUser,
        unreadCount: 3,
    },
    {
        id: '4',
        name: 'Leslie Alexander',
        message: 'How are okay in doing this morning?',
        time: '2:30 PM',
        avatar: IMAGES.normalUser,
        unreadCount: 1,
    },
    {
        id: '5',
        name: 'Jacob Jones',
        message: 'Are you okay in this difficult times',
        time: '2:30 PM',
        avatar: IMAGES.normalUser,
        isRead: true,
    },
    {
        id: '6',
        name: 'Albert Flores',
        message: 'Hi',
        time: '2:30 PM',
        avatar: IMAGES.normalUser,
        isRead: true,
    },
    {
        id: '7',
        name: 'Ronald Richards',
        message: 'The Event was wonderful!',
        time: 'Sat',
        avatar: IMAGES.normalUser,
    },
    {
        id: '8',
        name: 'Darlene Robertson',
        message: 'I just got employed into my dream job',
        time: 'Sat',
        avatar: IMAGES.normalUser,
    },
    {
        id: '9',
        name: 'Theresa Webb',
        message: 'I am sad',
        time: 'Sat',
        avatar: IMAGES.normalUser,
    },
    {
        id: '10',
        name: 'Dianne Russell',
        message: 'Reminder of our meeting has been sent to...',
        time: 'Sat',
        avatar: IMAGES.normalUser,
    },
];

const AllMessageScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation<any>();
    const { data: conversations } = useGetAllConversationsQuery();

    console.log('conversations', conversations);


    const handlePress = (item: any) => {
        navigation.navigate('OneToOneChatScreen', { user: item });
    };

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title='Message' titleColor={themeColor.text} RightIcon={<SearchIcon />} />
            <FlatList
                data={MESSAGES_DATA}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    // Logic to handle "require" being resolved or use uri if provided in future
                    // For now using the static require which might fail if file doesn't exist
                    // Will swap to a safe object or vector icon in MessageItem if image fails to load?
                    // actually let's pass a placeholder uri if local asset missing
                    <MessageItem
                        item={{ ...item, avatar: { uri: 'https://i.pravatar.cc/150?u=' + item.id } }}
                        onPress={() => handlePress(item)}
                    />
                )}
                contentContainerStyle={styles.listContent}
            />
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
        }
    })
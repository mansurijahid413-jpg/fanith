import { FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useMemo, useState } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { navigateBack } from '@/utils/navigation.utils';
import { BackArrow } from '@/assets/svg/AuthSvg';
import ChatBubble from '@/components/layout/chatComponent/ChatBubble';
import { IMAGES } from '@/assets';
import MessageActionOverlay from '@/components/layout/chatComponent/MessageInlineActions';
import MessageInlineActions from '@/components/layout/chatComponent/MessageInlineActions';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { useGetConversationByIdQuery } from '@/service/rtkQuery/endpoints/userEndpoints';

// Static Data
const CHAT_DATA = [
    {
        id: '1',
        message: 'Good morning, thank you for having me. My name is Sarah and I have a background in marketing with a focus on digital strategies.',
        time: '5:45 PM',
        isMyMessage: false,
    },
    {
        id: '2',
        message: 'Good morning, thank you for having me. My name is Sarah and I have a background in marketing with a focus on digital strategies.',
        time: '5:45 PM',
        isMyMessage: true,
        isRead: true,
    },
];

const OneToOneChatScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { user } = route.params || {};
    const [message, setMessage] = useState('');
    console.log("OneToOneChatScreen", user);
    const [selectedMessage, setSelectedMessage] = useState<any>(null)
    const [showActions, setShowActions] = useState(false)
    const [activeMessageId, setActiveMessageId] = useState<string | null>(null)
    const { data: chatData, isLoading: chatLoading } = useGetConversationByIdQuery(
        user?.id || '',
    )
    console.log(
        "chatData--->", chatData
    );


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
                    <Text style={styles.headerTitle}>{user?.fullName || 'Jacob Jones'}</Text>
                </View>
                <TouchableOpacity style={styles.menuButton}>
                    <FEEDICONS.ThreeDotIcon />
                </TouchableOpacity>
            </View>

            {/* Chat Area */}
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardAvoidingView}
            >
                <Pressable
                    style={{ flex: 1 }}
                    onPress={() => setActiveMessageId(null)}
                >
                    <FlatList
                        data={CHAT_DATA}
                        keyExtractor={(item) => item.id}
                        style={{}}
                        renderItem={({ item }) => (
                            // Date separator logic can be added here (e.g. check if date changed from prev msg)
                            // For now hardcoding "November 11" wrapper if it's the first message?
                            // Ideally we want a separate component for date separator or handle it in renderItem
                            <View>
                                {item.id === '1' && (
                                    <Text style={styles.dateSeparator}>November 11</Text>
                                )}
                                <ChatBubble
                                    message={item.message}
                                    time={item.time}
                                    isMyMessage={item.isMyMessage}
                                    isRead={item.isRead}
                                    onLongPress={() => {
                                        setActiveMessageId(item.id)
                                    }}
                                />
                                {activeMessageId === item.id && (
                                    <MessageInlineActions
                                        isMyMessage={item.isMyMessage}
                                        themeColor={themeColor}
                                        onReact={(emoji) => {
                                            console.log('React:', emoji, item)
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
                        )}
                        contentContainerStyle={styles.chatContent}
                    />
                </Pressable>

                {/* Input Area */}
                <View style={styles.inputContainer}>
                    <TouchableOpacity style={styles.iconButton}>
                        {/* Smiley Icon Placeholder */}
                        {/* <View style={styles.smileyPlaceholder}>
                            <Text style={styles.smileyText}>☺</Text>
                        </View> */}
                    </TouchableOpacity>
                    <TextInput
                        style={styles.input}
                        placeholder="Type your message"
                        placeholderTextColor={themeColor.lightBlack}
                        value={message}
                        onChangeText={setMessage}
                    />
                    {/* <TouchableOpacity style={styles.iconButton}>
                        <Text style={styles.attachText}>📎</Text>
                    </TouchableOpacity> */}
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
            backgroundColor: themeColor.primary, // Black background as per screenshot
        },
        header: {
            backgroundColor: themeColor.secondery, // Red header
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
        menuButton: {
            padding: 5,
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: 18,
        },
        dot: {
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: '#FFF',
        },
        keyboardAvoidingView: {
            flex: 1,
        },
        chatContent: {
            flexGrow: 1,
            justifyContent: 'flex-end'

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
        smileyPlaceholder: {
            // Placeholder styles
        },
        smileyText: {
            color: '#FFF',
            fontSize: 20,
        },
        input: {
            flex: 1,
            color: '#FFF',
            fontSize: 16,
            paddingHorizontal: 10,
            height: 40,
        },
        attachText: {
            color: '#FFF',
            fontSize: 20,
            transform: [{ rotate: '45deg' }]
        }
    })
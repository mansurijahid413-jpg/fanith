import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { Message } from '@/service/socket/socketService';
import PollOption from './PollOption';
import moment from 'moment';

interface ChatBubbleProps {
    message: Message;
    isOwnTeam: boolean;
    onVotePoll?: (messageId: string, optionId: string) => void;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message, isOwnTeam, onVotePoll }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor, isOwnTeam), [themeColor, isOwnTeam]);

    const renderPoll = () => {
        if (!message.pollData) return null;

        return (
            <View style={styles.pollContainer}>
                <Text style={styles.pollQuestion}>
                    🚨 {message.pollData.question}
                </Text>
                {message.pollData.options.map((option) => (
                    <PollOption
                        key={option.id}
                        label={option.text}
                        percent={option.percentage}
                        votes={option.votes}
                        revealed={true}
                        onPress={() => onVotePoll?.(message.pollData!.messageId, option.id)}
                    />
                ))}
                <Text style={styles.pollFooter}>
                    {message.pollData.totalVotes} votes • Get 50 points for your insight!
                </Text>
                <Text style={styles.pollCreator}>Created by: {message.pollData.createdBy}</Text>
            </View>
        );
    };

    return (
        <View style={[styles.container, isOwnTeam ? styles.ownTeam : styles.otherTeam]}>
            {!isOwnTeam && message.userAvatar && (
                <Image source={{ uri: message.userAvatar }} style={styles.avatar} />
            )}

            <View style={styles.bubbleWrapper}>
                <View style={[styles.bubble, isOwnTeam ? styles.ownBubble : styles.otherBubble]}>
                    {!isOwnTeam && (
                        <Text style={styles.userName}>{message.userName}</Text>
                    )}

                    {message.type === 'poll' ? (
                        renderPoll()
                    ) : (
                        <Text style={styles.messageText}>{message.content}</Text>
                    )}

                    <Text style={styles.timestamp}>
                        {moment(message.timestamp).format('hh:mm A')}
                    </Text>
                </View>
            </View>

            {isOwnTeam && message.userAvatar && (
                <Image source={{ uri: message.userAvatar }} style={styles.avatar} />
            )}
        </View>
    );
};

export default ChatBubble;

const createStyle = (themeColor: themeType, isOwnTeam: boolean) =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            marginVertical: 6,
            paddingHorizontal: 12,
            alignItems: 'flex-end',
        },
        ownTeam: {
            justifyContent: 'flex-end',
        },
        otherTeam: {
            justifyContent: 'flex-start',
        },
        avatar: {
            width: 32,
            height: 32,
            borderRadius: 16,
            marginHorizontal: 8,
        },
        bubbleWrapper: {
            maxWidth: '70%',
        },
        bubble: {
            borderRadius: 16,
            paddingHorizontal: 14,
            paddingVertical: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
            elevation: 2,
        },
        ownBubble: {
            backgroundColor: '#1E5AA8', // Blue for own team
            borderBottomRightRadius: 4,
        },
        otherBubble: {
            backgroundColor: '#9E1D1D', // Red for other team
            borderBottomLeftRadius: 4,
        },
        userName: {
            color: '#FFFFFF',
            fontSize: 12,
            fontFamily: fontFamily.semifont,
            marginBottom: 4,
            opacity: 0.9,
        },
        messageText: {
            color: '#FFFFFF',
            fontSize: 15,
            fontFamily: fontFamily.normalfont,
            lineHeight: 20,
        },
        timestamp: {
            color: '#FFFFFF',
            fontSize: 10,
            fontFamily: fontFamily.normalfont,
            marginTop: 4,
            opacity: 0.7,
            alignSelf: 'flex-end',
        },
        pollContainer: {
            marginTop: 8,
        },
        pollQuestion: {
            color: '#FFFFFF',
            fontSize: 16,
            fontFamily: fontFamily.boldfont,
            marginBottom: 12,
        },
        pollFooter: {
            color: '#FFFFFF',
            fontSize: 11,
            fontFamily: fontFamily.normalfont,
            marginTop: 8,
            opacity: 0.8,
        },
        pollCreator: {
            color: '#FFFFFF',
            fontSize: 10,
            fontFamily: fontFamily.normalfont,
            marginTop: 4,
            opacity: 0.7,
        },
    });

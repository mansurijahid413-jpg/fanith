import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';
import { Message } from '@/service/socket/socketService';
import PollOption from './PollOption';
import LivePoll from './LivePoll';

interface ChatBubbleProps {
    message: Message;
    isOwnTeam: boolean;
    onVotePoll?: (messageId: string, optionNumber: number) => void;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({
    message,
    isOwnTeam,
    onVotePoll,
}) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(
        () => createStyle(themeColor, isOwnTeam),
        [themeColor, isOwnTeam]
    );

    const renderPoll = () => {
        if (message.poll) {
            return (
                <LivePoll
                    poll={message.poll}
                    messageId={message.id}
                    onVote={(mid, optNum) => onVotePoll?.(mid, optNum)}
                    themeColor={themeColor}
                />
            );
        }

        if (!message.pollData) return null;

        return (
            <View style={styles.pollContainer}>
                <Text style={styles.pollQuestion}>
                    🚨 {message.pollData.question}
                </Text>

                {message.pollData.options.map((option, index) => (
                    <PollOption
                        key={option.id}
                        label={option.text}
                        percent={option.percentage}
                        votes={option.votes}
                        revealed
                        onPress={() =>
                            onVotePoll?.(
                                message.pollData!.messageId,
                                index + 1
                            )
                        }
                    />
                ))}

                <Text style={styles.pollFooter}>
                    {message.pollData.totalVotes} votes • Get 50 points for your
                    insight!
                </Text>
                <Text style={styles.pollCreator}>
                    Created by: {message.pollData.createdBy}
                </Text>
            </View>
        );
    };

    const userAvatar =
        message.userAvatar || (message as any).user?.profilePhoto;

    const userName =
        message.userName ||
        (message as any).user?.username ||
        (message as any).user?.name ||
        'User';

    // For polls, always center them
    const isPoll = message.type === 'poll' || message.messageType === 'poll';

    return (
        <View
            style={[
                styles.container,
                isPoll ? styles.centerPoll : (isOwnTeam ? styles.ownTeam : styles.otherTeam),
            ]}
        >
            {/* OTHER TEAM AVATAR - Hide for polls */}
            {!isOwnTeam && !isPoll && (
                <View style={styles.avatarContainer}>
                    {userAvatar && (
                        <Image source={{ uri: userAvatar }} style={styles.avatar} />
                    )}
                    <Text
                        style={styles.userNameBelow}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {userName}
                    </Text>
                </View>
            )}

            {/* MESSAGE BUBBLE */}
            {isPoll ? (
                /* Polls move outside the bubble wrapper to take full device width */
                <View style={[styles.pollBubble, styles.pollBubbleWrapper]}>
                    {renderPoll()}
                </View>
            ) : (
                <View style={styles.bubbleWrapper}>
                    <View
                        style={[
                            styles.bubble,
                            isOwnTeam ? styles.ownBubble : styles.otherBubble,
                        ]}
                    >
                        <Text style={styles.messageText}>
                            {message.content}
                        </Text>
                    </View>
                </View>
            )}

            {/* OWN TEAM AVATAR - Hide for polls */}
            {isOwnTeam && !isPoll && (
                <View style={styles.avatarContainer}>
                    {userAvatar && (
                        <Image source={{ uri: userAvatar }} style={styles.avatar} />
                    )}
                    <Text
                        style={styles.userNameBelow}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {userName}
                    </Text>
                </View>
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
            // paddingHorizontal: 8, // ⬅️ reduced
            alignItems: 'flex-start',
        },

        ownTeam: {
            justifyContent: 'flex-end',
        },

        otherTeam: {
            justifyContent: 'flex-start',
        },

        centerPoll: {
            justifyContent: 'center',
        },

        avatarContainer: {
            alignItems: 'center',
            marginHorizontal: 2, // ⬅️ reduced gap
        },

        avatar: {
            width: 32,
            height: 32,
            borderRadius: 16,
            marginBottom: 2,
        },

        bubbleWrapper: {
            maxWidth: '75%', // ⬅️ optimized
        },

        pollBubbleWrapper: {
            width: width * 0.9, // 90% of device width
            alignSelf: 'center',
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
            backgroundColor: '#1E5AA8',
            borderBottomRightRadius: 4,
        },

        otherBubble: {
            backgroundColor: '#9E1D1D',
            borderBottomLeftRadius: 4,
        },

        pollBubble: {
            backgroundColor: themeColor.primaryLight,
            borderRadius: 16,
            width: '100%', // Take full width of wrapper
        },

        userNameBelow: {
            color: themeColor.text,
            fontSize: 10,
            fontFamily: fontFamily.normalfont,
            marginTop: 2,
            maxWidth: 44, // ⬅️ keeps name compact
            textAlign: 'center',
        },

        messageText: {
            color: '#FFFFFF',
            fontSize: 15,
            fontFamily: fontFamily.normalfont,
            lineHeight: 20,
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

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Poll } from '@/service/socket/socketService';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import PollOption from './PollOption';
import moment from 'moment';

interface LivePollProps {
    poll: Poll;
    messageId: string;
    onVote: (messageId: string, optionNumber: number) => void;
    themeColor: themeType;
}

const LivePoll: React.FC<LivePollProps> = ({ poll, messageId, onVote, themeColor }) => {
    const [timeLeft, setTimeLeft] = useState<number>(0);

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date().getTime();
            const expires = new Date(poll.expiresAt).getTime();
            const diff = Math.max(0, Math.floor((expires - now) / 1000));
            setTimeLeft(diff);
            return diff;
        };

        const initialDiff = calculateTimeLeft();
        if (initialDiff <= 0) return;

        const timer = setInterval(() => {
            const currentDiff = calculateTimeLeft();
            if (currentDiff <= 0) {
                clearInterval(timer);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [poll.expiresAt]);

    const isExpired = timeLeft <= 0 || poll.isClosed;

    const options = useMemo(() => {
        return [
            { label: poll.option1, votes: poll.option1Votes, number: 1 },
            { label: poll.option2, votes: poll.option2Votes, number: 2 },
            { label: poll.option3, votes: poll.option3Votes, number: 3 },
            { label: poll.option4, votes: poll.option4Votes, number: 4 },
        ].filter(opt => opt.label !== null && opt.label !== '');
    }, [poll]);

    const totalVotes = poll.totalVotes || 0;

    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            <Text style={styles.question}>🚨 Flash Poll 🚨</Text>
            <Text style={styles.question2}> {poll.question} </Text>


            <View style={styles.optionsContainer}>
                {options.map((opt) => {
                    const percentage = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
                    return (
                        <PollOption
                            key={opt.number}
                            label={opt.label!}
                            percent={percentage}
                            votes={opt.votes}
                            revealed={poll.hasVoted || isExpired}
                            onPress={() => {
                                if (!poll.hasVoted && !isExpired) {
                                    onVote(messageId, opt.number);
                                }
                            }}
                        />
                    );
                })}
            </View>

            <View style={styles.footer}>
                <Text style={styles.votesText}>{totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}</Text>
                {timeLeft > 0 && !poll.isClosed && (
                    <View style={styles.timerBadge}>
                        <Text style={styles.timerText}>
                            Ends in: {moment.utc(timeLeft * 1000).format(timeLeft >= 60 ? 'mm[m] ss[s]' : 's[s]')}
                        </Text>
                    </View>
                )}
                {isExpired && (
                    <Text style={styles.closedText}>Poll Closed</Text>
                )}
            </View>
        </View>
    );
};

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            width: '100%',
            paddingVertical: 15,
            padding: 15
        },
        question: {
            color: themeColor.text,
            fontSize: 17,
            fontFamily: fontFamily.semifont,
            marginBottom: 16,
        },
        question2: {
            color: themeColor.lightBlack,
            fontSize: 14,
            fontFamily: fontFamily.normalfont,
            marginBottom: 16,
        },
        optionsContainer: {
            width: '100%',
        },
        footer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 4,
            paddingHorizontal: 4,
        },
        votesText: {
            color: themeColor.text,
            fontSize: 12,
            fontFamily: fontFamily.normalfont,
            opacity: 0.8,
        },
        timerBadge: {
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 12,
        },
        timerText: {
            color: themeColor.text,
            fontSize: 12,
            fontFamily: fontFamily.semifont,
        },
        closedText: {
            color: themeColor.text,
            fontSize: 12,
            fontFamily: fontFamily.normalfont,
        },
    });

export default LivePoll;

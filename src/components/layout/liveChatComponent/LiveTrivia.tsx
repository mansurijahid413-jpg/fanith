import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Trivia } from '@/service/socket/socketService';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import TriviaOption from './TriviaOption';
import { fontSizes, formatDuration } from '@/utils/helper.utils';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SponsorBanner from '../SponsorBanner';
import { s, vs } from '@/utils/responsive.utils';

interface LiveTriviaProps {
    trivia: Trivia | any;
    messageId: string;
    onVote: (messageId: string, optionNumber: number) => void;
    themeColor: themeType;
    activeSponsor?: any;
}

const LiveTrivia: React.FC<LiveTriviaProps> = ({ trivia, messageId, onVote, themeColor, activeSponsor }) => {
    const [timeLeft, setTimeLeft] = useState<number>(0);
    const { user } = useSelector((state: RootState) => state.AuthManager);

    // Trivia creator should not be able to answer their own trivia
    const creatorId = trivia?.creator?.id || trivia?.userId;
    const isCreator = !!(user?.id && creatorId && user.id === creatorId);

    useEffect(() => {
        if (!trivia.expiresAt) {
            setTimeLeft(0);
            return;
        }

        const calculateTimeLeft = () => {
            const now = new Date().getTime();
            const expires = new Date(trivia.expiresAt).getTime();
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
    }, [trivia.expiresAt]);

    const isExpired = trivia.expiresAt ? timeLeft <= 0 || trivia.isClosed : trivia.isClosed;

    const options = useMemo(() => {
        return [
            { label: trivia.option1, votes: trivia.option1Votes, number: 1 },
            { label: trivia.option2, votes: trivia.option2Votes, number: 2 },
            { label: trivia.option3, votes: trivia.option3Votes, number: 3 },
            { label: trivia.option4, votes: trivia.option4Votes, number: 4 },
        ].filter(opt => opt.label !== null && opt.label !== '');
    }, [trivia]);

    const totalVotes = trivia.totalVotes || 0;
    const hasVoted = trivia.hasVoted;

    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={[styles.container, activeSponsor && { paddingVertical: 2, padding: 2 }]}>
            {activeSponsor && <SponsorBanner sponsor={activeSponsor} containerStyle={styles.sponsorView} />}
            <View style={styles.header}>
                <Text style={styles.question}>🔥 Trivia Time!   <Text style={styles.subtitle}>Answer to earns coins</Text></Text>
            </View>
            <Text style={styles.question2}>{trivia.question}</Text>


            <View style={styles.optionsContainer}>
                {options.map((opt) => {
                    const percentage = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
                    const isCorrect = opt.number === trivia.correctOption;
                    const isUserAnswer = opt.number === trivia.userAnswer || opt.number === trivia.userVote;

                    return (
                        <TriviaOption
                            key={opt.number}
                            label={opt.label!}
                            percent={percentage}
                            votes={opt.votes}
                            revealed={hasVoted || isExpired}
                            onPress={() => {
                                if (!hasVoted && !isExpired && !isCreator) {
                                    onVote(messageId, opt.number);
                                }
                            }}
                            isCorrect={isCorrect}
                            isUserAnswer={isUserAnswer}
                            correctAnswerPoints={trivia.correctAnswerPoints}
                        />
                    );
                })}
            </View>

            <View style={styles.footer}>
                <View style={{ justifyContent: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.votesText}>{totalVotes} {totalVotes === 1 ? 'vote ' : 'votes '}</Text>
                        {trivia?.correctAnswerPoints && <Text style={styles.votesText}>{`• Get ${trivia?.correctAnswerPoints} points for your insight!`}</Text>}
                    </View>
                    {trivia?.creator?.username ? (
                        <Text style={[styles.triviaCreator,]} numberOfLines={2}>
                            Created by: {trivia?.creator?.username}
                        </Text>
                    ) : (
                        <Text style={styles.triviaCreator}>
                            Created by Admin
                        </Text>
                    )
                    }
                </View>
                {trivia.expiresAt && timeLeft > 0 && !trivia.isClosed && (
                    <View style={styles.timerBadge}>
                        <Text style={styles.timerText}>
                            Ends in: {formatDuration(timeLeft)}
                        </Text>
                    </View>
                )}
                {isExpired && (
                    <Text style={styles.closedText}>Trivia Closed</Text>
                )}
                {hasVoted && trivia.isCorrect !== undefined && (
                    <Text style={[styles.resultText, trivia.isCorrect ? styles.correctText : styles.incorrectText]}>
                        {trivia.isCorrect ? 'Correct!' : 'Wrong answer'}
                    </Text>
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
            // padding: 15,
        },
        question: {
            color: themeColor.text,
            fontSize: 17,
            fontFamily: fontFamily.semifont,
        },
        subtitle: {
            color: themeColor.lightBlack,
            fontSize: fontSizes.FONT14,
            fontFamily: fontFamily.normalfont,
        },
        question2: {
            color: themeColor.text,
            fontSize: 15,
            fontFamily: fontFamily.normalfont,
            marginVertical: 10,
            paddingHorizontal: 15,

        },
        optionsContainer: {
            width: '100%',
            paddingHorizontal: 15,
            backgroundColor: themeColor.primaryLight,
            marginTop: 10
        },
        footer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
            paddingHorizontal: 15,
            marginTop: 4,
        },
        votesText: {
            color: themeColor.text,
            fontSize: 12,
            fontFamily: fontFamily.normalfont,
            opacity: 0.8,
        },
        resultText: {
            fontSize: 12,
            fontFamily: fontFamily.semifont,
        },
        correctText: {
            color: '#4CAF50',
        },
        incorrectText: {
            color: '#F44336',
        },
        header: {
            backgroundColor: themeColor.primaryLight,
            paddingHorizontal: 15,
            paddingVertical: 10

        },
        triviaCreator: {
            color: themeColor.text,
            fontSize: 12,
            fontFamily: fontFamily.normalfont,
            opacity: 0.7,
            // maxWidth: '50%'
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
        sponsorView: {
            alignSelf: 'center',
            zIndex: 99,
            flexDirection: 'row',
            alignItems: 'center',
            width: '100%',
            backgroundColor: '#FFFFFF',
            paddingVertical: vs(5),
            paddingHorizontal: s(10),
            marginBottom: vs(5),
            maxWidth: '100%',
            borderRadius: s(0),
            borderTopRightRadius: s(12),
            borderTopLeftRadius: s(12),
            borderWidth: 0,
            shadowOffset: {
                width: 0,
                height: 0,
            },
            shadowOpacity: 0,
            shadowRadius: 0,
            elevation: 0,
        }
    });

export default LiveTrivia;


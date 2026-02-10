import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Trivia } from '@/service/socket/socketService';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import TriviaOption from './TriviaOption';
import { fontSizes } from '@/utils/helper.utils';

interface LiveTriviaProps {
    trivia: Trivia;
    messageId: string;
    onVote: (messageId: string, optionNumber: number) => void;
    themeColor: themeType;
}

const LiveTrivia: React.FC<LiveTriviaProps> = ({ trivia, messageId, onVote, themeColor }) => {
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
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.question}>🔥 Trivia Time!   <Text style={styles.subtitle}>Answer to earns coins</Text></Text>
            </View>
            <Text style={styles.question2}>{trivia.question}</Text>


            <View style={styles.optionsContainer}>
                {options.map((opt) => {
                    const percentage = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
                    const isCorrect = opt.number === trivia.correctOption;
                    const isUserAnswer = opt.number === trivia.userAnswer || opt.number === trivia.userVote;

                    // Debug logging
                    // if (hasVoted) {
                    //     console.log(`Option ${opt.number}:`, {
                    //         isCorrect,
                    //         isUserAnswer,
                    //         userAnswer: trivia.userAnswer,
                    //         correctOption: trivia.correctOption
                    //     });
                    // }

                    return (
                        <TriviaOption
                            key={opt.number}
                            label={opt.label!}
                            percent={percentage}
                            votes={opt.votes}
                            revealed={hasVoted}
                            onPress={() => {
                                if (!hasVoted) {
                                    onVote(messageId, opt.number);
                                }
                            }}
                            isCorrect={isCorrect}
                            isUserAnswer={isUserAnswer}
                        />
                    );
                })}
            </View>

            <View style={styles.footer}>
                {/* <Text style={styles.votesText}>{totalVotes} {totalVotes === 1 ? 'answer' : 'answers'}</Text> */}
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
            borderWidth: 1,
            borderColor: 'rgba(218, 218, 218, 0.5)',
            backgroundColor: themeColor.primaryLight,
            borderRadius: 16,
            overflow: 'hidden'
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
            paddingHorizontal: 4,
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
            paddingHorizontal: 15,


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
            paddingVertical: 5

        },
    });

export default LiveTrivia;

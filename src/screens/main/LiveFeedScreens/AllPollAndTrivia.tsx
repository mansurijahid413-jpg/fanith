import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator, Text } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import type { StackScreenProps } from '@react-navigation/stack';
import type { TMainStack } from '@/interface/navigation.type';
import type { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { markAsVoted } from '@/store/GameRoomSlice';
import {
    useGetAllPollsQuery,
    useGetAllTriviaQuery,
    Poll,
    Trivia
} from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { useSocket } from '@/service/socket/SocketContext';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import LivePoll from '@/components/layout/liveChatComponent/LivePoll';
import LiveTrivia from '@/components/layout/liveChatComponent/LiveTrivia';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { width } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { s, vs } from '@/utils/responsive.utils';

const tabsArray = ['POLLS', 'TRIVIA'];

const AllPollAndTrivia = ({ navigation, route }: StackScreenProps<TMainStack, 'AllPollAndTrivia'>) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const paramsRoomId = route.params?.roomId as string | { id?: string } | undefined;
    const roomId = typeof paramsRoomId === 'object' ? paramsRoomId?.id : paramsRoomId;

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title="Polls & Trivia" onBackPress={navigation.goBack} titleColor={themeColor.text} />
            <RoomPollsAndTrivia key={roomId} roomId={roomId} />
        </SafeAreaWrapper>
    );
};

export const RoomPollsAndTrivia = ({ roomId = '' }: { roomId?: string }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const dispatch = useDispatch();
    const { votedItemIds } = useSelector((state: RootState) => state.GameRoomManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [activeTab, setActiveTab] = useState(0);
    const [pollPage, setPollPage] = useState(1);
    const [triviaPage, setTriviaPage] = useState(1);

    const [polls, setPolls] = useState<Poll[]>([]);
    const [trivias, setTrivias] = useState<Trivia[]>([]);
    const {
        currentData: pollsDataResponse,
        isLoading: isPollsLoading,
        isFetching: isPollsFetching
    } = useGetAllPollsQuery(
        { roomId, page: pollPage },
        { skip: !roomId || activeTab !== 0 }
    );

    const {
        currentData: triviaDataResponse,
        isLoading: isTriviaLoading,
        isFetching: isTriviaFetching
    } = useGetAllTriviaQuery(
        { roomId, page: triviaPage },
        { skip: !roomId || activeTab !== 1 }
    );

    const pollsData = pollsDataResponse?.data;
    const pollsMeta = pollsDataResponse?.meta;

    const triviaData = triviaDataResponse?.data;
    const triviaMeta = triviaDataResponse?.meta;

    const { votePoll, voteTrivia, onPollUpdated, onTriviaUpdated, offEvent } = useSocket();

    // Append new data to lists
    useEffect(() => {
        if (pollsData) {
            setPolls(prev => {
                // Avoid duplicates
                const newItems = pollsData.filter((item: Poll) => !prev.some(p => p.id === item.id));
                return pollPage === 1 ? pollsData : [...prev, ...newItems];
            });
        }
    }, [pollsData, pollPage]);

    useEffect(() => {
        if (triviaData) {
            setTrivias(prev => {
                // Avoid duplicates
                const newItems = triviaData.filter((item: Trivia) => !prev.some(t => t.id === item.id));
                return triviaPage === 1 ? triviaData : [...prev, ...newItems];
            });
        }
    }, [triviaData, triviaPage]);

    // Socket listeners for real-time updates
    useEffect(() => {
        const handlePollUpdated = (pollUpdate: any) => {
            setPolls(prev => prev.map(p => {
                // Check if update matches poll id directly or via messageId/pollId
                const isMatch = p.id === pollUpdate.id || p.id === pollUpdate.pollId || p.id === pollUpdate.messageId;
                if (isMatch) {
                    return { ...p, ...pollUpdate };
                }
                return p;
            }));
        };

        const handleTriviaUpdated = (triviaUpdate: any) => {
            setTrivias(prev => prev.map(t => {
                const isMatch = t.id === triviaUpdate.id || t.id === triviaUpdate.triviaId || t.id === triviaUpdate.messageId;
                if (isMatch) {
                    return { ...t, ...triviaUpdate };
                }
                return t;
            }));
        };

        onPollUpdated(handlePollUpdated);
        onTriviaUpdated(handleTriviaUpdated);

        return () => {
            offEvent('poll:updated', handlePollUpdated);
            offEvent('trivia:updated', handleTriviaUpdated);
        };
    }, [onPollUpdated, onTriviaUpdated, offEvent]);


    const handleVotePoll = (messageId: string, optionNumber: number) => {
        dispatch(markAsVoted(messageId));
        // Optimistic update
        setPolls(prev => prev.map(p => {
            if (p.messageId === messageId) {
                return { ...p, hasVoted: true };
            }
            return p;
        }));
        votePoll(messageId, optionNumber as 1 | 2 | 3 | 4);
    };

    const handleVoteTrivia = (messageId: string, optionNumber: number) => {
        dispatch(markAsVoted(messageId));
        // Optimistic update
        setTrivias(prev => prev.map(t => {
            if (t.messageId === messageId) {
                return { ...t, hasVoted: true, userAnswer: optionNumber };
            }
            return t;
        }));
        voteTrivia(messageId, optionNumber as 1 | 2 | 3 | 4);
    };

    const loadMorePolls = () => {
        if (!isPollsLoading && !isPollsFetching && pollsMeta?.hasNext) {
            setPollPage(prev => prev + 1);
        }
    };

    const loadMoreTrivia = () => {
        if (!isTriviaLoading && !isTriviaFetching && triviaMeta?.hasNext) {
            setTriviaPage(prev => prev + 1);
        }
    };

    const renderPollItem = ({ item }: { item: Poll }) => {
        const isVoted = item.hasVoted || (item.messageId && votedItemIds.includes(item.messageId));
        return (
            <View style={styles.cardContainer}>
                <LivePoll
                    poll={{ ...item, hasVoted: isVoted }}
                    messageId={item.messageId}
                    onVote={handleVotePoll}
                    themeColor={themeColor}
                />
            </View>
        );
    };

    const renderTriviaItem = ({ item }: { item: Trivia }) => {
        const isVoted = item.hasVoted || (item.messageId && votedItemIds.includes(item.messageId));
        return (
            <View style={styles.cardContainer}>
                <LiveTrivia
                    trivia={{ ...item, hasVoted: isVoted }}
                    messageId={item.messageId}
                    onVote={handleVoteTrivia}
                    themeColor={themeColor}
                />
            </View>
        );
    };


    return (
        <View style={styles.mainContainer}>
            <CustomTopTabs
                tabs={tabsArray}
                onTabChange={setActiveTab}
                style={styles.tabBar}
                deviceWidth={width}
            />

            <View style={styles.contentContainer}>
                {activeTab === 0 ? (
                    <FlatList
                        data={polls}
                        renderItem={renderPollItem}
                        keyExtractor={item => item.id}
                        onEndReached={loadMorePolls}
                        onEndReachedThreshold={0.2}
                        ListFooterComponent={isPollsFetching ? <ActivityIndicator color={themeColor.secondery} style={{ margin: s(10) }} /> : null}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={!isPollsLoading ? <Text style={styles.emptyText}>No polls found</Text> : null}
                    />
                ) : (
                    <FlatList
                        data={trivias}
                        renderItem={renderTriviaItem}
                        keyExtractor={item => item.id}
                        onEndReached={loadMoreTrivia}
                        onEndReachedThreshold={0.2}
                        ListFooterComponent={isTriviaFetching ? <ActivityIndicator color={themeColor.secondery} style={{ margin: s(10) }} /> : null}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={!isTriviaLoading ? <Text style={styles.emptyText}>No trivia found</Text> : null}
                    />
                )}
            </View>
        </View>
    );
};

export default AllPollAndTrivia;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        tabBar: {
            width: width,
            alignSelf: 'center',
            borderBottomWidth: 0,
            marginTop: vs(10),
        },
        contentContainer: {
            flex: 1,
            paddingTop: vs(10),
        },
        listContent: {
            padding: s(16),
            paddingBottom: vs(40),
        },
        cardContainer: {
            backgroundColor: themeColor.primaryLight || '#121212', // Fallback
            borderRadius: s(16),
            marginBottom: vs(16),
            // Add shadow/elevation if needed
        },
        emptyText: {
            color: themeColor.text,
            textAlign: 'center',
            marginTop: vs(20),
            fontFamily: fontFamily.normalfont,
        }
    });

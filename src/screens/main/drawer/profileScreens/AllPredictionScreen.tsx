import React, { useMemo } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator, Text } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useGetPredictionsTodayQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import LivePoll from '@/components/layout/liveChatComponent/LivePoll';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { fontFamily } from '@/utils/fontIcon.utils';

const AllPredictionScreen = ({ navigation }: any) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const { data: predictionsData, isLoading, isFetching } = useGetPredictionsTodayQuery();

    const predictions = predictionsData?.data || [];

    const renderPollItem = ({ item }: { item: any }) => (
        <View style={styles.cardContainer}>
            <LivePoll
                poll={item}
                messageId={item.id}
                onVote={() => { }} // Predictions might be read-only since they are "today's corrected predictions"
                themeColor={themeColor}
            />
        </View>
    );

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader
                title="All Predictions"
                onBackPress={() => navigation.goBack()}
                titleColor={themeColor.text}
            />

            <View style={styles.contentContainer}>
                {isLoading ? (
                    <ActivityIndicator color={themeColor.secondery} style={{ marginTop: 20 }} />
                ) : (
                    <FlatList
                        data={predictions}
                        renderItem={renderPollItem}
                        keyExtractor={item => item.id}
                        ListFooterComponent={isFetching ? <ActivityIndicator color={themeColor.secondery} style={{ margin: 10 }} /> : null}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={<Text style={styles.emptyText}>No corrected predictions found for today</Text>}
                    />
                )}
            </View>
        </SafeAreaWrapper>
    );
};

export default AllPredictionScreen;

const createStyle = (themeColor: any) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        contentContainer: {
            flex: 1,
            paddingTop: 10,
        },
        listContent: {
            padding: 16,
            paddingBottom: 40,
        },
        cardContainer: {
            backgroundColor: themeColor.primaryLight || '#121212',
            borderRadius: 16,
            marginBottom: 16,
        },
        emptyText: {
            color: themeColor.text,
            textAlign: 'center',
            marginTop: 20,
            fontFamily: fontFamily.normalfont,
        }
    });

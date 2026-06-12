import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
    View,
    FlatList,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { useGetTeamContributorsQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import FastImage from '@d11/react-native-fast-image';
import { navigate } from '@/utils/navigation.utils';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { IMAGES } from '@/assets';

const ContributorsListScreen = ({ route, navigation }: any) => {
    const { teamId } = route.params || {};
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const [page, setPage] = useState(1);
    const [allContributors, setAllContributors] = useState<any[]>([]);
    const limit = 10;

    const { data: contributorsData, isLoading, isFetching } = useGetTeamContributorsQuery(
        { teamId: teamId as string, limit, page },
        { skip: !teamId }
    );

    console.log("contributorsData------>", contributorsData);
    console.log("pagep----------->", page);



    useEffect(() => {
        if (contributorsData) {
            if (page === 1) {
                setAllContributors(contributorsData);
            } else {
                setAllContributors(prev => {
                    const existingIds = new Set(prev.map(item => item.id || item.userId));
                    const newItems = contributorsData.filter(
                        (item: any) => !existingIds.has(item.id || item.userId)
                    );
                    return newItems.length > 0 ? [...prev, ...newItems] : prev;
                });
            }
        }
    }, [contributorsData, page]);

    const handleLoadMore = () => {
        if (!isFetching && contributorsData?.length === limit) {
            setPage(prev => prev + 1);
        }
    };

    const renderContributorItem = ({ item, index }: { item: any; index: number }) => (
        <TouchableOpacity
            style={styles.contributorCard}
            onPress={() => navigate('OtherUserProfileDetail', { userId: item.userId || item.id })}
        >
            <View style={styles.leftSection}>
                <Text style={styles.rankText}>{index + 1}</Text>
                <FastImage
                    source={item.profilePhoto ? { uri: item.profilePhoto } : IMAGES.normalUser}
                    style={styles.avatar}
                />
                <View style={styles.nameSection}>
                    <Text style={styles.nameText} numberOfLines={1}>{item.fullName || item.name || 'User'}</Text>
                    <Text style={styles.pointsText}>{item.points || item.totalPoints || 0} Points</Text>
                </View>
            </View>
            <View style={styles.pointsBadge}>
                <Text style={styles.badgeText}>#{index + 1}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader
                title="Contributors"
                titleColor={themeColor.text}
                onBackPress={() => navigation.goBack()}
            />

            <FlatList
                data={allContributors}
                renderItem={renderContributorItem}
                keyExtractor={(item, index) => `${item.id || item.userId}-${index}`}
                contentContainerStyle={styles.listContent}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    isFetching ? <ActivityIndicator size="small" color={themeColor.secondery} style={{ margin: vs(20) }} /> : null
                }
                ListEmptyComponent={
                    !isLoading ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No contributors found</Text>
                        </View>
                    ) : null
                }
            />
        </SafeAreaWrapper>
    );
};

export default ContributorsListScreen;

const createStyle = (themeColor: themeType) => StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: themeColor.primary,
    },
    listContent: {
        padding: s(16),
        paddingBottom: vs(40),
    },
    contributorCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: themeColor.primaryLight,
        borderRadius: s(16),
        paddingHorizontal: s(15),
        paddingVertical: vs(10),
        marginBottom: vs(12),
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    rankText: {
        fontSize: ms(16),
        fontFamily: fontFamily.boldfont,
        color: themeColor.lightBlack,
        width: s(30),
    },
    avatar: {
        width: s(46),
        height: s(46),
        borderRadius: s(23),
        marginRight: s(12),
        backgroundColor: themeColor.primary,
    },
    nameSection: {
        flex: 1,
    },
    nameText: {
        fontSize: ms(16),
        fontFamily: fontFamily.boldfont,
        color: themeColor.text,
    },
    pointsText: {
        fontSize: ms(13),
        fontFamily: fontFamily.mediumfont,
        color: themeColor.lightBlack,
    },
    pointsBadge: {
        backgroundColor: themeColor.secondery,
        paddingHorizontal: s(10),
        paddingVertical: vs(4),
        borderRadius: s(20),
    },
    badgeText: {
        color: themeColor.white,
        fontSize: ms(12),
        fontFamily: fontFamily.boldfont,
    },
    emptyContainer: {
        padding: vs(100),
        alignItems: 'center',
    },
    emptyText: {
        color: themeColor.lightBlack,
        fontFamily: fontFamily.normalfont,
        fontSize: ms(14),
    }
});

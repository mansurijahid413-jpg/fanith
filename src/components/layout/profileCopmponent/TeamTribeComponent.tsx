import { StyleSheet, Text, View, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native'
import React, { useMemo } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { ms, s, vs } from '@/utils/responsive.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import FastImage from '@d11/react-native-fast-image';
import { RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';
import { useGetTeamContributorsQuery, useGetTeamPostCountsQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { navigate } from '@/utils/navigation.utils';
import { IMAGES } from '@/assets';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
    teamData: any;
}

const PostBreakdown = ({ postCounts, themeColor }: { postCounts: any, themeColor: themeType }) => {
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    if (!postCounts) return null;

    const categories = [
        { key: 'REGULAR', label: 'Posts' },
        { key: 'MEME', label: 'Memes' },
        { key: 'POLL', label: 'Polls' },
        { key: 'TRIVIA', label: 'Trivia' },
        { key: 'STATS', label: 'Stats' },
        { key: 'ANALYSIS', label: 'Analysis' },
        { key: 'NEWS', label: 'News' },
    ];

    const total = postCounts.total || 1; // Avoid division by zero

    return (
        <View style={styles.breakdownCard}>
            <Text style={styles.breakdownTitle}>Post Breakdown</Text>
            {categories.map((cat) => {
                const count = postCounts[cat.key] || 0;
                const percentage = Math.min((count / total) * 100, 100);

                if (count === 0 && cat.key !== 'REGULAR') return null; // Show Regular even if 0, hide others if 0 to keep it clean, or show all? 
                // Let's show all for now as requested or follow design. Design shows 3.
                // If I show all, it might be too long. Let's filter those with count > 0.

                return (
                    <View key={cat.key} style={styles.barRow}>
                        <Text style={styles.barLabel}>{cat.label}</Text>
                        <View style={styles.barContainer}>
                            <View style={styles.barBackground}>
                                <LinearGradient
                                    colors={['#FFD54F', '#FFB74D', '#F4511E', '#B71C1C']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={[styles.barFill, { width: `${percentage}%` }]}
                                />
                            </View>
                        </View>
                    </View>
                );
            })}
        </View>
    );
};

const TeamTribeComponent = ({ teamData }: Props) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const teamId = teamData?.externalTeamId || teamData?.id;

    const { data: postCountsResponse, isLoading: isPostCountsLoading } = useGetTeamPostCountsQuery(
        teamId as string,
        { skip: !teamId }
    );

    const { data: contributorsData, isLoading: isContributorsLoading } = useGetTeamContributorsQuery(
        { teamId: teamId as string, limit: 3 },
        { skip: !teamId }
    );

    const postCounts = postCountsResponse?.data || postCountsResponse;
    const contributors = contributorsData || [];

    const renderContributorItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.contributorCard}
            onPress={() => navigate('OtherUserProfileDetail', { userId: item.userId || item.id })}
        >
            <View style={styles.leftSection}>
                <FastImage
                    source={item.profilePhoto ? { uri: item.profilePhoto } : IMAGES.normalUser}
                    style={styles.avatar}
                />
                <View style={styles.nameSection}>
                    <Text style={styles.nameText} numberOfLines={1}>{item.fullName || item.name || 'User'}</Text>
                    <Text style={styles.pointsText}>{item.points || item.totalPoints || 0} Points</Text>
                </View>
            </View>
            <RIghtArrowIcon fill={themeColor.text} height={ms(14)} width={ms(14)} />
        </TouchableOpacity>
    );

    if (isContributorsLoading || isPostCountsLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={themeColor.secondery} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <PostBreakdown postCounts={postCounts} themeColor={themeColor} />

            <View style={styles.header}>
                <Text style={styles.title}>Top Contributors</Text>
                <TouchableOpacity onPress={() => navigate('ContributorsList', { teamId })}>
                    <Text style={styles.seeAllText}>See all</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={contributors}
                renderItem={renderContributorItem}
                keyExtractor={(item) => item.id || item.userId}
                scrollEnabled={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No contributors found</Text>
                    </View>
                }
            />
        </View>
    )
}

export default TeamTribeComponent

const createStyle = (themeColor: themeType) => StyleSheet.create({
    container: {
        padding: s(16),
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: vs(16),
    },
    title: {
        fontSize: ms(18),
        fontFamily: fontFamily.boldfont,
        color: themeColor.text,
    },
    seeAllText: {
        fontSize: ms(14),
        fontFamily: fontFamily.mediumfont,
        color: themeColor.secondery,
    },
    contributorCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: themeColor.primaryLight,
        borderRadius: s(12),
        paddingHorizontal: s(15),
        paddingVertical: vs(10),
        marginBottom: vs(10),
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: s(48),
        height: s(48),
        borderRadius: s(25),
        marginRight: s(16),
        backgroundColor: themeColor.primary,
    },
    nameSection: {
        flex: 1,
    },
    nameText: {
        fontSize: ms(16),
        fontFamily: fontFamily.boldfont,
        color: themeColor.text,
        marginBottom: vs(2),
    },
    pointsText: {
        fontSize: ms(14),
        fontFamily: fontFamily.mediumfont,
        color: themeColor.text,
    },
    loadingContainer: {
        padding: vs(40),
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyContainer: {
        padding: vs(20),
        alignItems: 'center',
    },
    emptyText: {
        color: themeColor.lightBlack,
        fontFamily: fontFamily.normalfont,
        fontSize: ms(14),
    },
    breakdownCard: {
        backgroundColor: themeColor.primaryLight,
        borderRadius: s(20),
        padding: s(20),
        marginBottom: vs(25),
    },
    breakdownTitle: {
        fontSize: ms(18),
        fontFamily: fontFamily.boldfont,
        color: themeColor.text,
        marginBottom: vs(16),
    },
    barRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: vs(12),
    },
    barLabel: {
        width: s(80),
        fontSize: ms(14),
        fontFamily: fontFamily.mediumfont,
        color: themeColor.text,
    },
    barContainer: {
        flex: 1,
        height: vs(8),
        marginLeft: s(10),
    },
    barBackground: {
        flex: 1,
        backgroundColor: themeColor.primary,
        borderRadius: s(4),
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        borderRadius: s(4),
    },
});
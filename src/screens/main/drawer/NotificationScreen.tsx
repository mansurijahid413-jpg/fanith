import { StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native'
import React, { useMemo, useState, useEffect } from 'react'
import { TNotificationScreenStackProps } from '@/interface/navigation.type'
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper'
import { themeType } from '@/interface/theme.type'
import { RootState } from '@/store'
import { useSelector } from 'react-redux'
import StackHeader from '@/components/headers/StackHeader'
import { useGetNotificationsQuery, useGetUnreadCountQuery, useMarkAllAsReadMutation } from '@/service/rtkQuery/endpoints/userEndpoints'
import { useLazyGetRoomInfoQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints'
import { useFocusEffect } from '@react-navigation/native'
import FastImage from '@d11/react-native-fast-image'
import { AppLogo } from '@/assets/svg/AuthSvg'
import moment from 'moment'
import TeamSelectionModal from '@/components/modals/TeamSelectionModal'
import { useLazyGetMatchByIdQuery } from '@/service/rtkQuery/endpoints/matchEndpoints'
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

type NotificationCategory = 'MATCH_ALERT' | 'ENGAGEMENT' | undefined;

const NotificationScreen = ({ navigation, route }: TNotificationScreenStackProps) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [notificationList, setNotificationList] = useState<any[]>([]);


    const [page, setPage] = useState(1);
    const [category, setCategory] = useState<NotificationCategory>(undefined);
    const [showTeamModal, setShowTeamModal] = useState(false);
    const [selectedMatch, setSelectedMatch] = useState<any>(null);
    const [isFetchingRoom, setIsFetchingRoom] = useState(false);
    const limit = 20;

    const [getRoomInfo] = useLazyGetMatchByIdQuery();

    const { data, isLoading, isFetching, refetch } = useGetNotificationsQuery({
        page,
        limit,
        category,
    });
    useEffect(() => {
        if (!data?.data?.items) return;

        setNotificationList(prev => {
            const map = new Map<string, any>();

            // old data
            prev.forEach(item => map.set(item.id, item));

            // new page data
            data.data.items.forEach((item: any) => map.set(item.id, item));

            return Array.from(map.values());
        });
    }, [data]);



    const { data: unreadData } = useGetUnreadCountQuery();
    const unreadCount = unreadData?.data?.count || 0;

    const [markAllAsRead, { isLoading: isMarkingRead }] = useMarkAllAsReadMutation();

    const notifications = data?.data?.items || [];
    const hasMore = data?.data?.hasMore || false;

    console.log("data", data);

    // Auto-mark all as read when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            const autoMarkAsRead = async () => {
                if (unreadCount > 0) {
                    try {
                        await markAllAsRead().unwrap();
                        // Refetch to update the UI
                        refetch();
                    } catch (error) {
                        console.error('Failed to auto-mark notifications as read:', error);
                    }
                }
            };

            autoMarkAsRead();
        }, [unreadCount])
    );

    const handleLoadMore = () => {
        if (!isFetching && hasMore) {
            setPage(prev => prev + 1);
        }
    };


    const handleRefresh = () => {
        setPage(1);
        setNotificationList([]);
        refetch();
    };


    const handleCategoryFilter = (selectedCategory: NotificationCategory) => {
        setCategory(selectedCategory);
        setPage(1);
        setNotificationList([]);
    };

    const handleNotificationPress = (item: any) => {
        switch (item.type || item.category) {
            case 'NEW_FOLLOWER':
                navigation.navigate('OtherUserProfileDetail', { userId: item.data?.followerId });
                break;
            case 'POST_LIKE':
                navigation.navigate('PostDetailScreen', { postId: item.post?.id });
                break;
            case 'MOST_ENGAGED_POST':
                navigation.navigate('PostDetailScreen', { postId: item.post?.id });
                break;
            case 'POST_COMMENT':
                navigation.navigate('PostDetailScreen', { postId: item?.post?.id });
                break;
            case 'TAG_REJECTED':
                navigation.navigate('PostDetailScreen', { postId: item?.post?.id });
                break;
            case 'TAG_APPROVED':
                navigation.navigate('PostDetailScreen', { postId: item?.post?.id });
                break;
            // case 'POLL_WINNER':
            //     navigation.navigate('PostDetailScreen', { postId: item?.post?.id });
            //     break;
            case 'MATCH_ALERT':
            case 'MATCH_WAITING_FOR_TOSS':
            case 'MATCH_LIVE':
            case 'POLL_WINNER':
            case 'MATCH_REMINDER':
                handleMatchNotificationPress(item);
                break;
            default:
                break;
        }
    };

    const handleMatchNotificationPress = async (item: any) => {
        const notificationData = item.data;
        if (!notificationData) return;

        const { matchId, roomId, homeTeamName, awayTeamName, homeTeamLogo, awayTeamLogo, room } = notificationData;
        const idToUse = matchId || roomId;

        if (!idToUse) return;

        setIsFetchingRoom(true);
        try {
            const roomData = await getRoomInfo(idToUse).unwrap();
            console.log("roomData----------->", roomData);
            const finalRoomData = roomData[0];


            const teamA = {
                id: finalRoomData?.homeTeam?.id || 'home',
                name: finalRoomData?.homeTeam?.name || homeTeamName || 'Home Team',
                shortName: finalRoomData?.homeTeam?.shortName || homeTeamName || 'Home',
                logo: finalRoomData?.homeTeam?.logoUrl ? { uri: finalRoomData?.homeTeam?.logoUrl } : (homeTeamLogo ? { uri: homeTeamLogo } : null),
            };

            const teamB = {
                id: finalRoomData?.awayTeam?.id || 'away',
                name: finalRoomData?.awayTeam?.name || awayTeamName || 'Away Team',
                shortName: finalRoomData?.awayTeam?.shortName || awayTeamName || 'Away',
                logo: finalRoomData?.awayTeam?.logoUrl ? { uri: finalRoomData?.awayTeam?.logoUrl } : (awayTeamLogo ? { uri: awayTeamLogo } : null),
            };

            const matchTitleValue = (teamA.name && teamB.name) ? `${teamA.shortName} Vs ${teamB.shortName}` : 'Match Chat';

            if (finalRoomData?.myParticipation?.supportedTeamId) {
                const team = finalRoomData.myParticipation.supportedTeamId === teamA.id ? 'teamA' : 'teamB';
                navigation.navigate('LiveChat', {
                    matchId: finalRoomData.id || idToUse,
                    team: team,
                    teamA: teamA,
                    teamB: teamB,
                    matchTitle: matchTitleValue,
                    supportedTeamId: finalRoomData.myParticipation.supportedTeamId,
                    isFromNotification: true,
                } as any);
                return;
            }

            setSelectedMatch({
                id: finalRoomData.id || idToUse,
                teamA,
                teamB,
                matchTitle: matchTitleValue,
            });
            setShowTeamModal(true);
        } catch (error) {
            console.error('Failed to fetch room info:', error);
            // Fallback to manual selection if API fails but we have notification data
            const fallbackTeamA = {
                id: 'home',
                name: homeTeamName || 'Home Team',
                shortName: homeTeamName || 'Home',
                logo: homeTeamLogo ? { uri: homeTeamLogo } : null,
            };
            const fallbackTeamB = {
                id: 'away',
                name: awayTeamName || 'Away Team',
                shortName: awayTeamName || 'Away',
                logo: awayTeamLogo ? { uri: awayTeamLogo } : null,
            };
            setSelectedMatch({
                id: idToUse,
                teamA: fallbackTeamA,
                teamB: fallbackTeamB,
                matchTitle: (homeTeamName && awayTeamName) ? `${homeTeamName} Vs ${awayTeamName}` : 'Match Chat',
            });
            setShowTeamModal(true);
        } finally {
            setIsFetchingRoom(false);
        }
    };

    const handleTeamSelect = (team: 'teamA' | 'teamB') => {
        if (!selectedMatch) return;

        setShowTeamModal(false);
        navigation.navigate('LiveChat', {
            matchId: selectedMatch.id,
            team: team,
            teamA: selectedMatch.teamA,
            teamB: selectedMatch.teamB,
            matchTitle: selectedMatch.matchTitle,
            supportedTeamId: team === 'teamA' ? selectedMatch.teamA.id : selectedMatch.teamB.id,
            isFromNotification: true,
        } as any);
    };



    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead().unwrap();
            refetch();
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const renderNotificationItem = ({ item }: { item: any }) => {
        const profileImage =
            item.imageUrl || ''

        const username =
            item.data?.followerUsername ||
            item.data?.likerUsername ||
            item.data?.commenterUsername ||
            item.data?.senderUsername ||
            '';

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                style={[
                    styles.instaRow,
                    !item.isRead && styles.unreadRow
                ]}
                onPress={() => handleNotificationPress(item)}
            >
                {/* Left Profile Image */}
                {profileImage ? (
                    <FastImage
                        source={{ uri: profileImage }}
                        style={styles.avatar}
                    />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        {username ? (
                            <Text style={styles.avatarText}>
                                {username.slice(0, 2).toUpperCase()}
                            </Text>
                        ) : (
                            <AppLogo height={44} width={44} />
                        )}
                    </View>
                )}

                {/* Center Text */}
                <View style={styles.textContainer}>
                    <Text style={styles.notificationText} numberOfLines={2}>
                        <Text style={styles.username}>{username} </Text>
                        {item.body}
                    </Text>

                    <Text style={styles.timeText}>
                        {moment(item.createdAt).fromNow()}
                    </Text>
                </View>

                {/* Right Action */}
                {/* {item.type === 'NEW_FOLLOWER' && (
                    <TouchableOpacity style={styles.followButton}>
                        <Text style={styles.followText}>Follow</Text>
                    </TouchableOpacity>
                )} */}

                {(item.type === 'POST_LIKE' || item.type === 'POST_COMMENT') && (
                    <FastImage
                        source={{ uri: item?.post?.mediaUrl }}
                        style={styles.postThumb}
                    />
                )}
            </TouchableOpacity>
        );
    };

    const renderEmptyComponent = () => (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No notifications yet</Text>
        </View>
    );

    const renderFooter = () => {
        if (!isFetching) return null;
        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={themeColor.secondery} />
            </View>
        );
    };

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title='Notification' titleColor={themeColor.text} />

            {/* Header Actions */}
            {/* <View style={styles.headerActions}>
                <Text style={styles.unreadText}>
                    You have <Text style={styles.highlightText}>{unreadCount}</Text> unread notifications
                </Text>
                {unreadCount > 0 && (
                    <TouchableOpacity
                        style={styles.markReadButton}
                        onPress={handleMarkAllAsRead}
                        disabled={isMarkingRead}
                    >
                        {isMarkingRead ? (
                            <ActivityIndicator size="small" color={themeColor.primary} />
                        ) : (
                            <Text style={styles.markReadText}>Mark all as read</Text>
                        )}
                    </TouchableOpacity>
                )}
            </View> */}

            {/* Category Filter */}
            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[styles.filterButton, !category && styles.activeFilterButton]}
                    onPress={() => handleCategoryFilter(undefined)}
                >
                    <Text style={[styles.filterText, !category && styles.activeFilterText]}>All</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, category === 'MATCH_ALERT' && styles.activeFilterButton]}
                    onPress={() => handleCategoryFilter('MATCH_ALERT')}
                >
                    <Text style={[styles.filterText, category === 'MATCH_ALERT' && styles.activeFilterText]}>
                        Match Alert
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, category === 'ENGAGEMENT' && styles.activeFilterButton]}
                    onPress={() => handleCategoryFilter('ENGAGEMENT')}
                >
                    <Text style={[styles.filterText, category === 'ENGAGEMENT' && styles.activeFilterText]}>
                        Engagement
                    </Text>
                </TouchableOpacity>
            </View>

            {isLoading && page === 1 ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color={themeColor.secondery} />
                </View>
            ) : (
                <FlatList
                    data={notificationList}
                    renderItem={renderNotificationItem}
                    keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                    contentContainerStyle={styles.listContainer}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.2}
                    ListFooterComponent={renderFooter}
                    ListEmptyComponent={renderEmptyComponent}
                    refreshControl={
                        <RefreshControl
                            refreshing={isFetching && page === 1}
                            onRefresh={handleRefresh}
                            tintColor={themeColor.secondery}
                            colors={[themeColor.secondery]}
                        />
                    }
                />
            )}

            {/* Global Loader for fetching room info */}
            {isFetchingRoom && (
                <View style={styles.globalLoader}>
                    <ActivityIndicator size="large" color={themeColor.secondery} />
                </View>
            )}

            <TeamSelectionModal
                visible={showTeamModal}
                onClose={() => setShowTeamModal(false)}
                teamA={selectedMatch?.teamA}
                teamB={selectedMatch?.teamB}
                onSelectTeam={handleTeamSelect}
            />
        </SafeAreaWrapper>
    )
}

export default NotificationScreen


const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        headerActions: {
            paddingHorizontal: s(16),
            paddingVertical: vs(12),
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        unreadText: {
            color: themeColor.text,
            fontSize: ms(14),
        },
        highlightText: {
            color: themeColor.secondery,
            fontWeight: '600',
        },
        markReadButton: {
            paddingHorizontal: s(12),
            paddingVertical: vs(6),
            borderRadius: s(6),
            backgroundColor: themeColor.secondery + '20',
        },
        markReadText: {
            color: themeColor.secondery,
            fontSize: ms(13),
            fontWeight: '500',
        },
        filterContainer: {
            flexDirection: 'row',
            paddingHorizontal: s(16),
            paddingVertical: vs(12),
            gap: 8,
        },
        filterButton: {
            paddingHorizontal: s(16),
            paddingVertical: vs(8),
            borderRadius: s(20),
            backgroundColor: themeColor.secondery + '20',
            borderWidth: 1,
            borderColor: themeColor.secondery + '40',
        },
        activeFilterButton: {
            backgroundColor: themeColor.secondery,
        },
        filterText: {
            color: themeColor.text,
            fontSize: ms(14),
            fontWeight: '500',
        },
        activeFilterText: {
            color: '#FFFFFF',
        },
        listContainer: {
            paddingHorizontal: s(16),
            paddingBottom: vs(20),
        },
        notificationCard: {
            backgroundColor: themeColor.secondery + '10',
            borderRadius: s(12),
            padding: s(16),
            marginBottom: vs(12),
            borderLeftWidth: 4,
            borderLeftColor: themeColor.secondery,
        },
        notificationContent: {
            flex: 1,
        },
        notificationTitle: {
            color: themeColor.text,
            fontSize: ms(16),
            fontWeight: '600',
            marginBottom: vs(4),
        },
        notificationMessage: {
            color: themeColor.text + 'CC',
            fontSize: ms(14),
            lineHeight: ms(20),
            marginBottom: vs(8),
        },
        notificationTime: {
            color: themeColor.text + '80',
            fontSize: ms(12),
        },
        categoryBadge: {
            alignSelf: 'flex-start',
            paddingHorizontal: s(10),
            paddingVertical: vs(4),
            borderRadius: s(12),
            marginTop: vs(8),
        },
        matchAlertBadge: {
            backgroundColor: '#FF6B6B',
        },
        engagementBadge: {
            backgroundColor: '#4ECDC4',
        },
        categoryText: {
            color: '#FFFFFF',
            fontSize: ms(11),
            fontWeight: '600',
        },
        loaderContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        footerLoader: {
            paddingVertical: vs(20),
            alignItems: 'center',
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: vs(60),
        },
        emptyText: {
            color: themeColor.text + '80',
            fontSize: ms(16),
        },
        instaRow: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: vs(12),
            paddingHorizontal: s(16),
        },

        unreadRow: {
            backgroundColor: themeColor.secondery + '15',
        },

        avatar: {
            width: s(44),
            height: vs(44),
            borderRadius: s(22),
            marginRight: 12,
        },

        textContainer: {
            flex: 1,
        },

        notificationText: {
            color: themeColor.text,
            fontSize: ms(14),
            lineHeight: ms(20),
        },

        username: {
            fontWeight: '600',
        },

        timeText: {
            fontSize: ms(12),
            color: themeColor.text + '80',
            marginTop: vs(2),
        },

        followButton: {
            paddingHorizontal: s(14),
            paddingVertical: vs(6),
            borderRadius: s(6),
            backgroundColor: themeColor.secondery,
        },

        followText: {
            color: '#fff',
            fontSize: ms(13),
            fontWeight: '600',
        },

        postThumb: {
            width: s(44),
            height: vs(44),
            borderRadius: s(6),
            marginLeft: 10,
        },
        avatarPlaceholder: {
            width: s(44),
            height: vs(44),
            borderRadius: s(22),
            marginRight: 12,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: themeColor.primary,
        },
        avatarText: {
            color: themeColor.text,
            fontSize: ms(16),
            fontWeight: '600',
        },
        globalLoader: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
        },

    })
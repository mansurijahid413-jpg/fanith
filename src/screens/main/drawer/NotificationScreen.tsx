import { StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native'
import React, { useMemo, useState, useEffect } from 'react'
import { TNotificationScreenStackProps } from '@/interface/navigation.type'
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper'
import { themeType } from '@/interface/theme.type'
import { RootState } from '@/store'
import { useSelector } from 'react-redux'
import StackHeader from '@/components/headers/StackHeader'
import { useGetNotificationsQuery, useGetUnreadCountQuery, useMarkAllAsReadMutation } from '@/service/rtkQuery/endpoints/userEndpoints'
import { useFocusEffect } from '@react-navigation/native'

type NotificationCategory = 'MATCH_ALERT' | 'ENGAGEMENT' | undefined;

const NotificationScreen = ({ navigation, route }: TNotificationScreenStackProps) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const [page, setPage] = useState(1);
    const [category, setCategory] = useState<NotificationCategory>(undefined);
    const limit = 20;

    const { data, isLoading, isFetching, refetch } = useGetNotificationsQuery({
        page,
        limit,
        category,
    });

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
            setPage(prevPage => prevPage + 1);
        }
    };

    const handleRefresh = () => {
        setPage(1);
        refetch();
    };

    const handleCategoryFilter = (selectedCategory: NotificationCategory) => {
        setCategory(selectedCategory);
        setPage(1);
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead().unwrap();
            refetch();
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const renderNotificationItem = ({ item }: { item: any }) => (
        <View style={styles.notificationCard}>
            <View style={styles.notificationContent}>
                <Text style={styles.notificationTitle}>{item.title || 'Notification'}</Text>
                <Text style={styles.notificationMessage}>{item.message || item.body}</Text>
                {item.createdAt && (
                    <Text style={styles.notificationTime}>
                        {new Date(item.createdAt).toLocaleString()}
                    </Text>
                )}
            </View>
            {item.category && (
                <View style={[
                    styles.categoryBadge,
                    item.category === 'MATCH_ALERT' ? styles.matchAlertBadge : styles.engagementBadge
                ]}>
                    <Text style={styles.categoryText}>{item.category}</Text>
                </View>
            )}
        </View>
    );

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
                    data={notifications}
                    renderItem={renderNotificationItem}
                    keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                    contentContainerStyle={styles.listContainer}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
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
            paddingHorizontal: 16,
            paddingVertical: 12,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        unreadText: {
            color: themeColor.text,
            fontSize: 14,
        },
        highlightText: {
            color: themeColor.secondery,
            fontWeight: '600',
        },
        markReadButton: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 6,
            backgroundColor: themeColor.secondery + '20',
        },
        markReadText: {
            color: themeColor.secondery,
            fontSize: 13,
            fontWeight: '500',
        },
        filterContainer: {
            flexDirection: 'row',
            paddingHorizontal: 16,
            paddingVertical: 12,
            gap: 8,
        },
        filterButton: {
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: themeColor.secondery + '20',
            borderWidth: 1,
            borderColor: themeColor.secondery + '40',
        },
        activeFilterButton: {
            backgroundColor: themeColor.secondery,
        },
        filterText: {
            color: themeColor.text,
            fontSize: 14,
            fontWeight: '500',
        },
        activeFilterText: {
            color: '#FFFFFF',
        },
        listContainer: {
            paddingHorizontal: 16,
            paddingBottom: 20,
        },
        notificationCard: {
            backgroundColor: themeColor.secondery + '10',
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
            borderLeftWidth: 4,
            borderLeftColor: themeColor.secondery,
        },
        notificationContent: {
            flex: 1,
        },
        notificationTitle: {
            color: themeColor.text,
            fontSize: 16,
            fontWeight: '600',
            marginBottom: 4,
        },
        notificationMessage: {
            color: themeColor.text + 'CC',
            fontSize: 14,
            lineHeight: 20,
            marginBottom: 8,
        },
        notificationTime: {
            color: themeColor.text + '80',
            fontSize: 12,
        },
        categoryBadge: {
            alignSelf: 'flex-start',
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 12,
            marginTop: 8,
        },
        matchAlertBadge: {
            backgroundColor: '#FF6B6B',
        },
        engagementBadge: {
            backgroundColor: '#4ECDC4',
        },
        categoryText: {
            color: '#FFFFFF',
            fontSize: 11,
            fontWeight: '600',
        },
        loaderContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        footerLoader: {
            paddingVertical: 20,
            alignItems: 'center',
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 60,
        },
        emptyText: {
            color: themeColor.text + '80',
            fontSize: 16,
        },
    })
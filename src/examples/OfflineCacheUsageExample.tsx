/**
 * OFFLINE CACHE — SCREEN INTEGRATION EXAMPLE
 * ============================================
 *
 * Copy this pattern into any tab screen (HomeScreen, FeedScreen, etc.)
 * to get instant offline data serving.
 *
 * The pattern:
 *   1. Load RTK Query data (as normal)
 *   2. Call useOfflineCache() with a stable screen-level key
 *   3. When fresh data arrives → writeCache(data)
 *   4. When offline → display cachedData instead of showing empty/error state
 *
 * Full working example below (HomeScreen-style pseudo code):
 */

import React, { useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useOfflineCache } from '@/hooks/useOfflineCache';
// import { useGetHomeDataQuery } from '@/service/rtkQuery/endpoints/homeEndpoints';

// ─────────────────────────────────────────────────────────────
// TYPES (replace with your actual types)
// ─────────────────────────────────────────────────────────────
interface HomeItem {
    id: string;
    title: string;
}

// ─────────────────────────────────────────────────────────────
// EXAMPLE SCREEN
// ─────────────────────────────────────────────────────────────
export default function HomeScreenExample() {
    const { isOnline } = useNetworkStatus();

    // 1️⃣  RTK Query fetch (skipped when offline to avoid error spam)
    // const { data: apiData, isFetching, isError } = useGetHomeDataQuery(undefined, {
    //   skip: !isOnline,
    // });

    // ── Simulated apiData for example purposes ──
    const apiData: HomeItem[] | undefined = isOnline
        ? [{ id: '1', title: 'Live match: RCB vs MI' }]
        : undefined;
    const isFetching = false;

    // 2️⃣  Offline cache — keyed per screen, 10-minute TTL by default
    const {
        cachedData,
        isCacheLoading,
        isCacheExpired,
        writeCache,
    } = useOfflineCache<HomeItem[]>('home-screen-data', {
        ttl: 10 * 60 * 1000, // 10 minutes
    });

    // 3️⃣  When fresh API data arrives, persist it to AsyncStorage
    useEffect(() => {
        if (apiData && apiData.length > 0) {
            writeCache(apiData);
        }
    }, [apiData]);

    // 4️⃣  Decide what to display
    //   • Online + API data  → show apiData (fresh)
    //   • Offline + cache    → show cachedData (stale notice optional)
    //   • Offline + no cache → show empty state
    const displayData: HomeItem[] = isOnline
        ? (apiData ?? cachedData ?? [])
        : (cachedData ?? []);

    const isLoading = isFetching && !cachedData;

    // ─────────────────────────────────────────────────────────────
    // RENDER
    // ─────────────────────────────────────────────────────────────
    if (isLoading || isCacheLoading) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator />
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            {/* Optional stale-data notice */}
            {!isOnline && cachedData && isCacheExpired && (
                <View style={{ backgroundColor: '#856404', padding: 8 }}>
                    <Text style={{ color: '#fff', fontSize: 12, textAlign: 'center' }}>
                        ⚠️ Showing outdated cached data — connect to internet to refresh
                    </Text>
                </View>
            )}

            {!isOnline && !cachedData && (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <Text>No internet connection and no cached data.</Text>
                </View>
            )}

            <FlatList
                data={displayData}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <View style={{ padding: 16 }}>
                        <Text>{item.title}</Text>
                    </View>
                )}
            />
        </View>
    );
}

/**
 * CACHE KEYS — recommended naming convention
 * ───────────────────────────────────────────
 * Keep cache keys consistent and descriptive:
 *
 *   'home-screen-data'        → HomeScreen main feed
 *   'feed-screen-posts'       → FeedScreen posts list
 *   'game-room-matches'       → GameRoomScreen match list
 *   'fanpedia-team-list'      → TeamPediaScreen team list
 *   'fanpedia-user-list'      → UserPediaScreen user list
 *   'fanith-screen-points'    → FanithScreen points data
 */

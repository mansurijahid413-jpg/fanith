import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Prefix all offline cache keys to avoid collision with app storage */
const CACHE_PREFIX = '@offline_cache:';

/** Default TTL: 10 minutes */
const DEFAULT_TTL_MS = 10 * 60 * 1000;

export interface CacheEntry<T> {
    data: T;
    /** Unix timestamp (ms) when this entry was stored */
    storedAt: number;
    /** Unix timestamp (ms) when this entry expires */
    expiresAt: number;
}

export interface OfflineCacheOptions {
    /** Time-to-live in milliseconds. Default: 10 minutes */
    ttl?: number;
}

export interface UseOfflineCacheResult<T> {
    /** Cached data (stale), or null if nothing cached */
    cachedData: T | null;
    /** Whether cached data is currently being read from storage */
    isCacheLoading: boolean;
    /** Whether the cached entry is expired */
    isCacheExpired: boolean;
    /** Manually write new data to the cache */
    writeCache: (data: T) => Promise<void>;
    /** Clear the cache entry */
    clearCache: () => Promise<void>;
}

/**
 * Generic offline cache hook backed by AsyncStorage.
 *
 * Usage:
 * ```tsx
 * const { cachedData, writeCache } = useOfflineCache<MyType>('home-feed');
 *
 * // When API data arrives
 * useEffect(() => {
 *   if (apiData) writeCache(apiData);
 * }, [apiData]);
 *
 * // Render from cache when offline
 * const displayData = isOnline ? apiData : (cachedData ?? []);
 * ```
 */
export function useOfflineCache<T>(
    cacheKey: string,
    options: OfflineCacheOptions = {},
): UseOfflineCacheResult<T> {
    const ttl = options.ttl ?? DEFAULT_TTL_MS;
    const storageKey = `${CACHE_PREFIX}${cacheKey}`;

    const [cachedData, setCachedData] = useState<T | null>(null);
    const [isCacheLoading, setIsCacheLoading] = useState(true);
    const [isCacheExpired, setIsCacheExpired] = useState(false);

    // Use a ref to avoid stale closure in writeCache/clearCache
    const storageKeyRef = useRef(storageKey);
    storageKeyRef.current = storageKey;

    /** Load cached entry from AsyncStorage on mount */
    const loadCache = useCallback(async () => {
        try {
            setIsCacheLoading(true);
            const raw = await AsyncStorage.getItem(storageKeyRef.current);
            if (raw) {
                const entry: CacheEntry<T> = JSON.parse(raw);
                const now = Date.now();
                setCachedData(entry.data);
                setIsCacheExpired(now > entry.expiresAt);
            } else {
                setCachedData(null);
                setIsCacheExpired(false);
            }
        } catch (err) {
            console.warn(`[OfflineCache] Failed to read cache for key "${cacheKey}":`, err);
            setCachedData(null);
        } finally {
            setIsCacheLoading(false);
        }
    }, [cacheKey]);

    useEffect(() => {
        loadCache();
    }, [loadCache]);

    /** Persist data to AsyncStorage with TTL */
    const writeCache = useCallback(
        async (data: T) => {
            try {
                const now = Date.now();
                const entry: CacheEntry<T> = {
                    data,
                    storedAt: now,
                    expiresAt: now + ttl,
                };
                await AsyncStorage.setItem(storageKeyRef.current, JSON.stringify(entry));
                setCachedData(data);
                setIsCacheExpired(false);
            } catch (err) {
                console.warn(`[OfflineCache] Failed to write cache for key "${cacheKey}":`, err);
            }
        },
        [cacheKey, ttl],
    );

    /** Remove cached entry */
    const clearCache = useCallback(async () => {
        try {
            await AsyncStorage.removeItem(storageKeyRef.current);
            setCachedData(null);
            setIsCacheExpired(false);
        } catch (err) {
            console.warn(`[OfflineCache] Failed to clear cache for key "${cacheKey}":`, err);
        }
    }, [cacheKey]);

    return { cachedData, isCacheLoading, isCacheExpired, writeCache, clearCache };
}

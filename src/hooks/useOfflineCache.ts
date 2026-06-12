import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Prefix all offline cache keys to avoid collision with app storage */
const CACHE_PREFIX = '@offline_cache:';

/** Default TTL: 10 minutes */
const DEFAULT_TTL_MS = 10 * 60 * 1000;

/**
 * Maximum number of chat messages to persist per room.
 * Keeps storage lean — only the most recent 200 messages are kept.
 */
const MAX_CHAT_MESSAGES = 200;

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

// ─────────────────────────────────────────────────────────────────────────────
// Chat-specific cache
// ─────────────────────────────────────────────────────────────────────────────

/** Shape stored for a chat room cache entry */
export interface ChatCachePayload<TMessage> {
    messages: TMessage[];
    /** Serialized room metadata (anything JSON-safe) */
    roomMeta: Record<string, any> | null;
    /** ISO timestamp of the newest cached message (used to detect stale reads) */
    newestMessageTimestamp: string | null;
}

export interface UseChatOfflineCacheResult<TMessage> {
    /** Cached messages, newest-first (mirrors FlatList inverted order) */
    cachedMessages: TMessage[] | null;
    /** Cached room metadata (roomInfo snapshot) */
    cachedRoomMeta: Record<string, any> | null;
    /** ISO timestamp of the newest cached message */
    cachedNewestTimestamp: string | null;
    /** Unix ms timestamp when the cache was last stored */
    cachedStoredAt: number | null;
    /** True while reading from AsyncStorage */
    isCacheLoading: boolean;
    /**
     * Persist a NEW snapshot of messages (replaces previous).
     * Automatically caps to MAX_CHAT_MESSAGES (newest first).
     */
    writeChatCache: (messages: TMessage[], roomMeta?: Record<string, any> | null) => Promise<void>;
    /**
     * Merge new messages into the existing cache without loading it into state.
     * Safe to call from a debounced write path — does NOT trigger a re-render.
     */
    appendToChatCache: (newMessages: TMessage[], getTimestamp: (m: TMessage) => string | undefined) => Promise<void>;
    /** Wipe the cache for this room */
    clearChatCache: () => Promise<void>;
}

/**
 * Specialised offline-cache hook for game-room chat messages.
 *
 * - Stores up to MAX_CHAT_MESSAGES (200) most-recent messages per room
 * - Deduplicates by `id` field
 * - Provides `appendToChatCache` for lightweight incremental writes from socket
 * - TTL defaults to 7 days (offline re-reads are valuable even next day)
 *
 * Cache key format: `chat-room-<roomId>`
 */
export function useChatOfflineCache<TMessage extends { id: string; timestamp?: string }>(
    roomId: string | null | undefined,
): UseChatOfflineCacheResult<TMessage> {
    const CHAT_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

    const storageKey = roomId ? `${CACHE_PREFIX}chat-room-${roomId}` : null;
    const storageKeyRef = useRef(storageKey);
    storageKeyRef.current = storageKey;

    const [cachedMessages, setCachedMessages] = useState<TMessage[] | null>(null);
    const [cachedRoomMeta, setCachedRoomMeta] = useState<Record<string, any> | null>(null);
    const [cachedNewestTimestamp, setCachedNewestTimestamp] = useState<string | null>(null);
    const [cachedStoredAt, setCachedStoredAt] = useState<number | null>(null);
    const [isCacheLoading, setIsCacheLoading] = useState(true);

    // ── Load on mount / roomId change ─────────────────────────────────────────
    useEffect(() => {
        if (!storageKey) {
            setIsCacheLoading(false);
            return;
        }

        let cancelled = false;
        setIsCacheLoading(true);

        AsyncStorage.getItem(storageKey)
            .then((raw) => {
                if (cancelled) return;
                if (raw) {
                    try {
                        const entry: CacheEntry<ChatCachePayload<TMessage>> = JSON.parse(raw);
                        setCachedMessages(entry.data.messages ?? null);
                        setCachedRoomMeta(entry.data.roomMeta ?? null);
                        setCachedNewestTimestamp(entry.data.newestMessageTimestamp ?? null);
                        setCachedStoredAt(entry.storedAt ?? null);
                    } catch {
                        setCachedMessages(null);
                        setCachedRoomMeta(null);
                        setCachedNewestTimestamp(null);
                        setCachedStoredAt(null);
                    }
                } else {
                    setCachedMessages(null);
                    setCachedRoomMeta(null);
                    setCachedNewestTimestamp(null);
                    setCachedStoredAt(null);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    console.warn(`[ChatOfflineCache] Failed to read cache for room "${roomId}":`, err);
                }
            })
            .finally(() => {
                if (!cancelled) setIsCacheLoading(false);
            });

        return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storageKey]);

    // ── Write full snapshot ───────────────────────────────────────────────────
    const writeChatCache = useCallback(
        async (messages: TMessage[], roomMeta: Record<string, any> | null = null) => {
            const key = storageKeyRef.current;
            if (!key) return;

            try {
                // Deduplicate + cap
                const seen = new Set<string>();
                const deduped: TMessage[] = [];
                for (const m of messages) {
                    if (m?.id && !seen.has(m.id)) {
                        seen.add(m.id);
                        deduped.push(m);
                        if (deduped.length >= MAX_CHAT_MESSAGES) break;
                    }
                }

                // Find newest timestamp (index 0 = newest in inverted list)
                const newestMessageTimestamp = deduped[0]?.timestamp ?? null;

                const now = Date.now();
                const payload: ChatCachePayload<TMessage> = {
                    messages: deduped,
                    roomMeta,
                    newestMessageTimestamp,
                };
                const entry: CacheEntry<ChatCachePayload<TMessage>> = {
                    data: payload,
                    storedAt: now,
                    expiresAt: now + CHAT_TTL,
                };
                await AsyncStorage.setItem(key, JSON.stringify(entry));
                // Update state so callers can read without re-loading
                setCachedMessages(deduped);
                setCachedRoomMeta(roomMeta);
                setCachedNewestTimestamp(newestMessageTimestamp);
                setCachedStoredAt(now);
            } catch (err) {
                console.warn(`[ChatOfflineCache] Failed to write cache for room "${roomId}":`, err);
            }
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [roomId],
    );

    /**
     * Lightweight incremental append — reads raw bytes from storage,
     * merges new messages, then writes back. Does NOT trigger a re-render.
     * Use this from debounced socket-message handlers.
     */
    const appendToChatCache = useCallback(
        async (
            newMessages: TMessage[],
            getTimestamp: (m: TMessage) => string | undefined,
        ) => {
            const key = storageKeyRef.current;
            if (!key || newMessages.length === 0) return;

            try {
                const raw = await AsyncStorage.getItem(key);
                let existingMessages: TMessage[] = [];
                let existingMeta: Record<string, any> | null = null;

                if (raw) {
                    const entry: CacheEntry<ChatCachePayload<TMessage>> = JSON.parse(raw);
                    existingMessages = entry.data.messages ?? [];
                    existingMeta = entry.data.roomMeta ?? null;
                }

                // Merge: newMessages are prepended (newest first)
                const existingIds = new Set(existingMessages.map((m) => m.id).filter(Boolean));
                const uniqueNew = newMessages.filter((m) => m?.id && !existingIds.has(m.id));

                const merged = [...uniqueNew, ...existingMessages];

                // Cap & deduplicate
                const seen = new Set<string>();
                const capped: TMessage[] = [];
                for (const m of merged) {
                    if (m?.id && !seen.has(m.id)) {
                        seen.add(m.id);
                        capped.push(m);
                        if (capped.length >= MAX_CHAT_MESSAGES) break;
                    }
                }

                const newestMessageTimestamp = capped[0] ? getTimestamp(capped[0]) ?? null : null;
                const now = Date.now();

                const payload: ChatCachePayload<TMessage> = {
                    messages: capped,
                    roomMeta: existingMeta,
                    newestMessageTimestamp,
                };
                const entry: CacheEntry<ChatCachePayload<TMessage>> = {
                    data: payload,
                    storedAt: now,
                    expiresAt: now + CHAT_TTL,
                };
                await AsyncStorage.setItem(key, JSON.stringify(entry));
            } catch (err) {
                console.warn(`[ChatOfflineCache] Failed to append cache for room "${roomId}":`, err);
            }
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [roomId],
    );

    // ── Clear ─────────────────────────────────────────────────────────────────
    const clearChatCache = useCallback(async () => {
        const key = storageKeyRef.current;
        if (!key) return;
        try {
            await AsyncStorage.removeItem(key);
            setCachedMessages(null);
            setCachedRoomMeta(null);
            setCachedNewestTimestamp(null);
            setCachedStoredAt(null);
        } catch (err) {
            console.warn(`[ChatOfflineCache] Failed to clear cache for room "${roomId}":`, err);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roomId]);

    return {
        cachedMessages,
        cachedRoomMeta,
        cachedNewestTimestamp,
        cachedStoredAt,
        isCacheLoading,
        writeChatCache,
        appendToChatCache,
        clearChatCache,
    };
}

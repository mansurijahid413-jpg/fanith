/**
 * ─────────────────────────────────────────────────────────────────────────────
 * useScrollTracking.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * React hook that tracks scroll depth milestones (25 / 50 / 75 %) and fires
 * analytics events exactly ONCE per mount.
 *
 * Usage:
 *   const { onScroll } = useScrollTracking();
 *   <FlatList onScroll={onScroll} scrollEventThrottle={16} ... />
 *
 * Events fired:
 *   feed_scroll_25 | feed_scroll_50 | feed_scroll_75
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useCallback, useRef } from 'react';
import { NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { trackScrollDepth, ScrollDepth } from '../utils/analytics';

/** Depth milestones to track (in ascending order) */
const DEPTH_MILESTONES: ScrollDepth[] = [25, 50, 75];

interface UseScrollTrackingReturn {
  /**
   * Pass this directly to the `onScroll` prop of a FlatList / ScrollView.
   * Always pair with `scrollEventThrottle={16}`.
   */
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;

  /** Manually reset tracked depths (e.g. when a feed refreshes) */
  resetScrollTracking: () => void;
}

/**
 * useScrollTracking
 * ─────────────────
 * Attaches to a FlatList or ScrollView and fires depth events once per session.
 *
 * @example
 * ```tsx
 * const { onScroll } = useScrollTracking();
 *
 * <FlatList
 *   data={posts}
 *   onScroll={onScroll}
 *   scrollEventThrottle={16}
 * />
 * ```
 */
export function useScrollTracking(): UseScrollTrackingReturn {
  /**
   * Tracks which milestones have already been fired.
   * Using a ref so updates don't trigger re-renders.
   */
  const trackedDepths = useRef<Set<ScrollDepth>>(new Set());

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } =
        event.nativeEvent;

      // Guard against zero-height content (avoids division by zero)
      const scrollableHeight =
        contentSize.height - layoutMeasurement.height;
      if (scrollableHeight <= 0) return;

      // Percentage of total scrollable content the user has passed
      const scrolledPercent =
        (contentOffset.y / scrollableHeight) * 100;

      for (const milestone of DEPTH_MILESTONES) {
        if (
          scrolledPercent >= milestone &&
          !trackedDepths.current.has(milestone)
        ) {
          trackedDepths.current.add(milestone);
          // Fire the analytics event — no await needed here; fire-and-forget
          trackScrollDepth(milestone);
        }
      }
    },
    [],
  );

  const resetScrollTracking = useCallback(() => {
    trackedDepths.current.clear();
  }, []);

  return { onScroll, resetScrollTracking };
}

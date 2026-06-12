/**
 * ─────────────────────────────────────────────────────────────────────────────
 * analytics.examples.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Copy-paste integration examples for the analytics module.
 * These are NOT meant to be imported directly — use them as reference.
 *
 * Covers:
 *  1. App.tsx boot  (already updated — shown here for reference)
 *  2. Automatic screen tracking in NavigationContainer  (already updated)
 *  3. Feed screen — scroll depth hook
 *  4. Tab bar — tab switch tracking
 *  5. Restricted feature — conversion trigger
 *  6. Feed filter chip — filter tracking
 *  7. Auth login / signup screens
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─────────────────────────────────────────────────────────────────────────────
// 1. App.tsx — boot sequence (already applied, shown for reference)
// ─────────────────────────────────────────────────────────────────────────────

/*
  import { initAnalytics, trackAuthStateChange } from '@/utils/analytics';

  function ThemeInitializer() {
    const { isGuest, token } = useSelector((s: RootState) => s.AuthManager);

    useEffect(() => {
      Clarity.initialize('w4uwjgt3ql', { logLevel: Clarity.LogLevel.None });
      // Seeds AppVersion, UserType='Guest', LastFeatureAttempted='None'
      initAnalytics('Guest');
    }, []);

    // Fires auth_state_change_event + sets Firebase user property + Clarity tag
    useEffect(() => {
      trackAuthStateChange(token && !isGuest ? 'Registered' : 'Guest');
    }, [isGuest, token]);
  }
*/

// ─────────────────────────────────────────────────────────────────────────────
// 2. NavigationContainer — automatic screen tracking (already applied)
// ─────────────────────────────────────────────────────────────────────────────

/*
  import { trackScreen, routeToScreenName } from '@/utils/analytics';

  <NavigationContainer
    ref={navigationRef}
    onReady={() => {
      const routeName = navigationRef.getCurrentRoute()?.name;
      if (routeName) trackScreen(routeToScreenName(routeName));
    }}
    onStateChange={async () => {
      const prev = routeNameRef.current;
      const curr = navigationRef.getCurrentRoute()?.name;
      if (prev !== curr && curr) {
        await trackScreen(routeToScreenName(curr));
      }
      routeNameRef.current = curr;
    }}
  >
*/

// ─────────────────────────────────────────────────────────────────────────────
// 3. Feed Screen — scroll depth tracking
// ─────────────────────────────────────────────────────────────────────────────

import React, { useCallback } from 'react';
import { FlatList, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useScrollTracking } from '../hooks/useScrollTracking';
import {
  trackTabSwitch,
  trackFilterApplied,
  trackConversion,
  FeedFilterType,
  GatedFeature,
} from '../utils/analytics';

/** Minimal post shape for the example */
interface Post {
  id: string;
  text: string;
}

const DUMMY_POSTS: Post[] = Array.from({ length: 40 }, (_, i) => ({
  id: String(i),
  text: `Post #${i + 1}`,
}));

/**
 * EXAMPLE: GeneralFeedScreen
 * ──────────────────────────
 * Demonstrates scroll-depth tracking on a FlatList.
 * Fire-and-forget — no await needed on the handler.
 */
export function GeneralFeedScreenExample() {
  const { onScroll, resetScrollTracking } = useScrollTracking();

  const handleRefresh = useCallback(() => {
    // When user pulls-to-refresh, reset depth so milestones can fire again
    resetScrollTracking();
    // ... your refresh logic
  }, [resetScrollTracking]);

  return (
    <FlatList
      data={DUMMY_POSTS}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.postCard}>
          <Text style={styles.postText}>{item.text}</Text>
        </View>
      )}
      // ✅ Attach scroll handler — fires feed_scroll_25/50/75 once each
      onScroll={onScroll}
      scrollEventThrottle={16}          // Required for smooth scroll tracking
      onRefresh={handleRefresh}
      refreshing={false}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Tab Bar — tab switch tracking
// ─────────────────────────────────────────────────────────────────────────────

/**
 * EXAMPLE: Custom tab bar press handler
 * ──────────────────────────────────────
 * Call inside your TabStack or a custom TabBar component.
 * Pass this to the `listeners` prop of each Tab.Screen.
 */
export function makeTabListener(tabName: string) {
  return {
    tabPress: () => {
      // nav_tab_switched_action: { from_tab, to_tab }
      // You need to know the current tab — example uses a module-level ref.
      // In practice, read from navigation state or a useRef in your TabStack.
      trackTabSwitch('PreviousTab', tabName);
    },
  };
}

/*
  REAL USAGE inside TabStack (React Navigation Bottom Tabs):

  import { trackTabSwitch } from '@/utils/analytics';

  const activeTabRef = useRef<string>('GeneralFeed');

  <Tab.Screen
    name="GeneralFeed"
    component={GeneralFeedScreen}
    listeners={{
      tabPress: () => {
        trackTabSwitch(activeTabRef.current, 'GeneralFeed');
        activeTabRef.current = 'GeneralFeed';
      },
    }}
  />
  <Tab.Screen
    name="FanBoard"
    component={FanBoardScreen}
    listeners={{
      tabPress: () => {
        trackTabSwitch(activeTabRef.current, 'FanBoard');
        activeTabRef.current = 'FanBoard';
      },
    }}
  />
*/

// ─────────────────────────────────────────────────────────────────────────────
// 5. Feed Filter Chips — filter tracking
// ─────────────────────────────────────────────────────────────────────────────

const FILTER_OPTIONS: FeedFilterType[] = [
  'all', 'meme', 'poll', 'trivia', 'stat', 'analysis', 'video',
];

/**
 * EXAMPLE: FilterChips component
 * ───────────────────────────────
 * Each chip press fires feed_filter_applied_event: { filter_type }
 */
export function FilterChipsExample() {
  const handleFilterPress = useCallback((filter: FeedFilterType) => {
    // ✅ feed_filter_applied_event: { filter_type: 'meme' }
    trackFilterApplied(filter);
    // ... apply filter to your feed state
  }, []);

  return (
    <View style={styles.chipRow}>
      {FILTER_OPTIONS.map((filter) => (
        <TouchableOpacity
          key={filter}
          style={styles.chip}
          onPress={() => handleFilterPress(filter)}
        >
          <Text style={styles.chipText}>{filter}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Restricted Feature — conversion trigger
// ─────────────────────────────────────────────────────────────────────────────

interface RestrictedFeatureButtonProps {
  feature: GatedFeature;
  isGuest: boolean;
  onPress: () => void;
  onShowAuthPrompt: () => void;
}

/**
 * EXAMPLE: RestrictedFeatureButton
 * ──────────────────────────────────
 * Wraps any CTA that requires a registered account.
 * When a guest taps it, fires conversion_triggered_event and shows auth prompt.
 *
 * Events:
 *   - conversion_triggered_event: { feature_name: 'Poll' }
 *   - Clarity tag: LastFeatureAttempted = 'Poll'
 */
export function RestrictedFeatureButton({
  feature,
  isGuest,
  onPress,
  onShowAuthPrompt,
}: RestrictedFeatureButtonProps) {
  const handlePress = useCallback(() => {
    if (isGuest) {
      // ✅ Fire conversion event BEFORE showing the auth modal
      trackConversion(feature);
      onShowAuthPrompt();
    } else {
      onPress();
    }
  }, [feature, isGuest, onPress, onShowAuthPrompt]);

  return (
    <TouchableOpacity style={styles.ctaButton} onPress={handlePress}>
      <Text style={styles.ctaText}>{feature}</Text>
    </TouchableOpacity>
  );
}

/*
  USAGE on GameRoom screen:

  <RestrictedFeatureButton
    feature="Poll"
    isGuest={isGuest}
    onPress={() => navigation.navigate('AllPollAndTrivia')}
    onShowAuthPrompt={() => setShowAuthModal(true)}
  />

  <RestrictedFeatureButton
    feature="Chat"
    isGuest={isGuest}
    onPress={() => navigation.navigate('LiveChat')}
    onShowAuthPrompt={() => setShowAuthModal(true)}
  />
*/

// ─────────────────────────────────────────────────────────────────────────────
// 7. Auth screens — login / signup events
// ─────────────────────────────────────────────────────────────────────────────

/*
  These complement the existing FirebaseAnalytics methods but now all go through
  the central trackEvent so Clarity also captures them.

  import { trackEvent } from '@/utils/analytics';

  // SignUp screen — on successful registration
  await trackEvent('auth_signup_view');           // screen view (auto via nav)
  await trackEvent('auth_signup_completed_event', { method: 'phone' });

  // Login screen — on successful login
  await trackEvent('auth_login_view');            // screen view (auto via nav)
  await trackEvent('auth_login_success_event', { method: 'google' });

  // OTP verified
  await trackEvent('auth_otp_verified_event');

  // Guest mode
  await trackEvent('auth_guest_entry_event');
*/

// ─────────────────────────────────────────────────────────────────────────────
// STYLES (for the example components above)
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  postCard: {
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
  },
  postText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#2A2A3E',
    borderRadius: 20,
    marginRight: 8,
  },
  chipText: {
    color: '#A0A0C0',
    fontSize: 12,
    textTransform: 'capitalize',
  },
  ctaButton: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  ctaText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

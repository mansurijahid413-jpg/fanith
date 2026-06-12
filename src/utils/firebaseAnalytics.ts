import analytics from '@react-native-firebase/analytics';

export const FirebaseAnalytics = {
    // ─────────────────────────────────────────────────────────────
    // STANDARD FIREBASE EVENTS
    // ─────────────────────────────────────────────────────────────

    /**
     * Log when a user completes the registration / sign-up process.
     * @param method The sign-up method used (e.g., 'email', 'phone', 'google', 'apple').
     */
    logSignUp: async (method: string) => {
        await analytics().logSignUp({ method });
    },

    /**
     * Log when a user logs in.
     * @param method The login method used (e.g., 'email', 'phone', 'google', 'apple', 'otp', 'guest').
     */
    logLogin: async (method: string) => {
        await analytics().logLogin({ method });
    },

    // ─────────────────────────────────────────────────────────────
    // LOGIN CUSTOM EVENTS
    // ─────────────────────────────────────────────────────────────

    /** Login via phone/OTP */
    logLoginByPhone: async () => {
        await analytics().logEvent('login_by_phone');
    },

    /** Login via email + password */
    logLoginByEmail: async () => {
        await analytics().logEvent('login_by_email');
    },

    /** Login via password (username/email with password) */
    logLoginByPassword: async () => {
        await analytics().logEvent('login_by_password');
    },

    /**
     * Login via a social provider (Google / Apple).
     * @param platform 'google' | 'apple'
     */
    logLoginBySocial: async (platform: 'google' | 'apple') => {
        await analytics().logEvent('login_by_social', { platform });
    },

    /**
     * Explicit "Login by Google" convenience event.
     * Fires login_by_google so it appears clearly in the dashboard.
     */
    logLoginByGoogle: async () => {
        await analytics().logEvent('login_by_google');
    },

    /**
     * Explicit "Login by Apple" convenience event.
     */
    logLoginByApple: async () => {
        await analytics().logEvent('login_by_apple');
    },

    /** Login as a guest user */
    logGuestLogin: async () => {
        await analytics().logEvent('guest_login');
    },

    // ─────────────────────────────────────────────────────────────
    // SIGN-UP CUSTOM EVENTS
    // ─────────────────────────────────────────────────────────────

    /**
     * Sign-up via a social provider (Google / Apple) — distinct from login.
     * @param platform 'google' | 'apple'
     */
    logSignUpBySocial: async (platform: 'google' | 'apple') => {
        await analytics().logEvent('signup_by_social', { platform });
    },

    /**
     * Explicit "Sign-up by Google" convenience event.
     */
    logSignUpByGoogle: async () => {
        await analytics().logEvent('signup_by_google');
    },

    /**
     * Explicit "Sign-up by Apple" convenience event.
     */
    logSignUpByApple: async () => {
        await analytics().logEvent('signup_by_apple');
    },

    // ─────────────────────────────────────────────────────────────
    // REGISTRATION FUNNEL EVENTS
    // ─────────────────────────────────────────────────────────────

    /**
     * Log a named step in the registration funnel.
     * Common step names:
     *   'basic_info_completed' | 'otp_verified' | 'password_set' | 'username_set' |
     *   'profile_photo_set'    | 'profile_photo_skipped' | 'team_selected' | 'password_reset'
     */
    logRegistrationStep: async (stepName: string) => {
        await analytics().logEvent('registration_step', { step_name: stepName });
    },

    /**
     * Log the overall registration result.
     * @param status 'completed' | 'abandoned' | 'completed_with_skip'
     */
    logRegistrationCompletion: async (
        status: 'completed' | 'abandoned' | 'completed_with_skip',
    ) => {
        await analytics().logEvent('registration_completion', { status });
    },

    // ─────────────────────────────────────────────────────────────
    // BUTTON / UI INTERACTION EVENTS
    // ─────────────────────────────────────────────────────────────

    /**
     * Log a generic button tap with a label.
     * Use on key CTAs that aren't covered by the dedicated events above.
     * @param buttonName Human-readable button label, e.g. 'initial_signup_btn'
     * @param screen     Screen the button lives on, e.g. 'InitialAuthScreen'
     */
    logButtonTap: async (buttonName: string, screen?: string) => {
        await analytics().logEvent('button_tap', {
            button_name: buttonName,
            screen: screen || '',
        });
    },

    // ─────────────────────────────────────────────────────────────
    // SCREEN TRACKING
    // ─────────────────────────────────────────────────────────────

    /** Generic screen view logger */
    logScreenView: async (screenName: string, screenClass?: string) => {
        await analytics().logScreenView({
            screen_name: screenName,
            screen_class: screenClass || screenName,
        });
    },

    // ─────────────────────────────────────────────────────────────
    // GROWTH & VIRALITY
    // ─────────────────────────────────────────────────────────────

    /**
     * Triggered when a user skips/dismisses a video during onboarding.
     * @param videoName  e.g. 'onboarding_intro', 'fan_tribe'
     * @param skipAtSec  seconds elapsed before skip
     */
    logVideoSkip: async (videoName: string, skipAtSec?: number) => {
        await analytics().logEvent('video_skip', {
            video_name: videoName,
            ...(skipAtSec !== undefined && { skip_at_seconds: skipAtSec }),
        });
    },

    /**
     * Triggered when a referral code is successfully applied.
     * Primary metric for organic growth strategy.
     * @param referralCode The code that was used
     */
    logReferralSuccess: async (referralCode: string) => {
        await analytics().logEvent('referral_success', { referral_code: referralCode });
    },

    // ─────────────────────────────────────────────────────────────
    // CORE ENGAGEMENT
    // ─────────────────────────────────────────────────────────────

    /**
     * Triggered when a user enters a live or upcoming match game room.
     * @param matchId The match identifier
     * @param matchStatus 'live' | 'upcoming'
     */
    logGameroomEntry: async (matchId: string, matchStatus?: 'live' | 'upcoming') => {
        await analytics().logEvent('gameroom_entry', {
            match_id: matchId,
            ...(matchStatus && { match_status: matchStatus }),
        });
    },

    /**
     * Triggered when a user participates in a poll (Admin or User-created flash poll).
     * @param pollId    ID of the poll
     * @param optionId  The option chosen
     */
    logPollParticipation: async (pollId: string, optionId?: string) => {
        await analytics().logEvent('poll_participation', {
            poll_id: pollId,
            ...(optionId && { option_id: optionId }),
        });
    },

    /**
     * Triggered when a user answers a trivia question.
     * @param triviaId  ID of the trivia question
     * @param isCorrect Whether the answer was correct
     */
    logTriviaParticipation: async (triviaId: string, isCorrect?: boolean) => {
        await analytics().logEvent('trivia_participation', {
            trivia_id: triviaId,
            ...(isCorrect !== undefined && { is_correct: isCorrect }),
        });
    },

    /**
     * Triggered for likes, comments, and shares on General Feed posts.
     * @param postId        ID of the post
     * @param action        'like' | 'comment' | 'share'
     * @param postType      e.g. 'meme', 'poll', 'stats'
     */
    logPostInteraction: async (
        postId: string,
        action: 'like' | 'comment' | 'share',
        postType?: string,
    ) => {
        await analytics().logEvent('post_interaction', {
            post_id: postId,
            action,
            ...(postType && { post_type: postType }),
        });
    },

    // ─────────────────────────────────────────────────────────────
    // IN-APP ENGAGEMENT EVENTS
    // ─────────────────────────────────────────────────────────────

    /**
     * User finalized their team preference selection.
     * Replaces the old select_team event that fired on every tap.
     * @param teamId      e.g. 'RCB'
     * @param actionType  'add' | 'remove'
     */
    logTeamPreferenceChange: async (teamId: string, actionType: 'add' | 'remove') => {
        await analytics().logEvent('team_preference_change', {
            team_id: teamId,
            action_type: actionType,
        });
    },

    /**
     * @deprecated Use logTeamPreferenceChange instead.
     * Kept for backward compat with existing calls.
     */
    logSelectTeam: async (teamName: string) => {
        await analytics().logEvent('select_team', { team_name: teamName });
    },

    /** User joined a fan room */
    logJoinFanRoom: async (roomId: string) => {
        await analytics().logEvent('join_fan_room', { room_id: roomId });
    },

    /** User sent a message */
    logSendMessage: async () => {
        await analytics().logEvent('send_message');
    },

    /** User shared a meme / content */
    logShareMeme: async (contentId: string) => {
        await analytics().logEvent('share_meme', { content_id: contentId });
    },

    /** User earned Fan Points */
    logEarnFPoints: async (points: number) => {
        await analytics().logEvent('earn_fpoints', { points });
    },

    // ─────────────────────────────────────────────────────────────
    // MONETISATION
    // ─────────────────────────────────────────────────────────────

    /** Log a purchase */
    logPurchase: async (value: number, currency: string = 'INR') => {
        await analytics().logPurchase({ value, currency });
    },

    /**
     * User viewed a coupon / reward.
     * @param couponId  ID of the coupon/reward
     */
    logCouponViewed: async (couponId: string) => {
        await analytics().logEvent('coupon_viewed', { coupon_id: couponId });
    },

    /**
     * User successfully redeemed a coupon / reward.
     * @param couponId  ID of the coupon/reward
     */
    logCouponRedeemed: async (couponId: string) => {
        await analytics().logEvent('coupon_redeemed', { coupon_id: couponId });
    },

    /**
     * User clicked a display ad or brand sponsorship.
     * @param adId      ID of the ad/sponsorship
     * @param adType    e.g. 'banner', 'sponsored_post'
     */
    logAdClicked: async (adId: string, adType?: string) => {
        await analytics().logEvent('ad_clicked', {
            ad_id: adId,
            ...(adType && { ad_type: adType }),
        });
    },

    // ─────────────────────────────────────────────────────────────
    // ONBOARDING & USER JOURNEY
    // ─────────────────────────────────────────────────────────────

    /**
     * Specific event for when a user taps "Continue as guest".
     * Distinct from guest_login — fires at the intent moment, before API call.
     * @param screen  Screen where the guest action was triggered
     */
    logEnterGuestMode: async (screen: string) => {
        await analytics().logEvent('enter_guest_mode', { trigger_screen: screen });
    },

    /**
     * Triggered if a user skips the username creation step.
     */
    logUsernameSkipped: async () => {
        await analytics().logEvent('username_skipped');
    },

    // ─────────────────────────────────────────────────────────────
    // FEED & TAB ENGAGEMENT
    // ─────────────────────────────────────────────────────────────

    /**
     * Fired when user switches tabs (e.g. "General Feed" ↔ "Fan Board").
     * @param fromTab  The tab being left
     * @param toTab    The tab being entered
     */
    logTabSwitched: async (fromTab: string, toTab: string) => {
        await analytics().logEvent('tab_switched', { from_tab: fromTab, to_tab: toTab });
    },

    /**
     * Horizontal scroll depth checkpoints on the main feed.
     * @param depth  25 | 50 | 75
     */
    logScrollDepth: async (depth: 25 | 50 | 75) => {
        await analytics().logEvent(`scroll_${depth}`);
    },

    /**
     * Fired when a filter is applied on the feed.
     * @param filterType  e.g. 'stat' | 'analysis' | 'meme' | 'video' | 'poll' | 'trivia'
     */
    logFeedFilterApplied: async (filterType: string) => {
        await analytics().logEvent('feed_filter_applied', { filter_type: filterType });
    },

    // ─────────────────────────────────────────────────────────────
    // FUNNEL & RETENTION
    // ─────────────────────────────────────────────────────────────

    /**
     * Guest-to-Fan conversion event — fired when a guest decides to register.
     * @param triggerScreen  Screen where the conversion was prompted, e.g. 'GameRoom', 'GeneralFeed'
     */
    logConversionEvent: async (triggerScreen: string) => {
        await analytics().logEvent('conversion_event', { trigger_screen: triggerScreen });
    },

    /**
     * Tracks unexpected re-login events — potential hidden churn signal.
     * @param reason  Optional context, e.g. 'token_expired', 'session_timeout'
     */
    logSessionRelogin: async (reason?: string) => {
        await analytics().logEvent('session_relogin', {
            ...(reason && { reason }),
        });
    },

    // ─────────────────────────────────────────────────────────────
    // USER PROPERTIES
    // ─────────────────────────────────────────────────────────────

    /** Set arbitrary user properties */
    setUserProperties: async (properties: { [key: string]: string | null }) => {
        await analytics().setUserProperties(properties);
    },

    /** Set user ID for cross-session tracking */
    setUserId: async (userId: string | null) => {
        await analytics().setUserId(userId);
    },
};

import analytics from '@react-native-firebase/analytics';

export const FirebaseAnalytics = {
    /**
     * Log when a user completes the registration process.
     * @param method The registration method used (e.g., 'email', 'phone', 'social').
     */
    logSignUp: async (method: string) => {
        await analytics().logSignUp({
            method: method,
        });
    },

    /**
     * Log when a user logs in.
     * @param method The login method used (e.g., 'email', 'phone', 'google', 'apple').
     */
    logLogin: async (method: string) => {
        await analytics().logLogin({
            method: method,
        });
    },

    /**
     * Log custom event for login by phone number.
     */
    logLoginByPhone: async () => {
        await analytics().logEvent('login_by_phone');
    },

    /**
     * Log custom event for login by email.
     */
    logLoginByEmail: async () => {
        await analytics().logEvent('login_by_email');
    },

    /**
     * Log custom event for social login.
     * @param platform Social platform (google, apple, etc.)
     */
    logLoginBySocial: async (platform: string) => {
        await analytics().logEvent('login_by_social', { platform });
    },

    /**
     * Log registration progress.
     */
    logRegistrationStep: async (stepName: string) => {
        await analytics().logEvent('registration_step', {
            step_name: stepName,
        });
    },

    /**
     * Log if registration is fully completed.
     * @param status 'completed' | 'abandoned' | 'completed_with_skip'
     */
    logRegistrationCompletion: async (status: 'completed' | 'abandoned' | 'completed_with_skip') => {
        await analytics().logEvent('registration_completion', { status });
    },

    /**
     * Log when a user selects a team.
     * @param teamName Name of the selected team.
     */
    logSelectTeam: async (teamName: string) => {
        await analytics().logEvent('select_team', {
            team_name: teamName,
        });
    },

    /**
     * Log when a user joins a fan room.
     */
    logJoinFanRoom: async (roomId: string) => {
        await analytics().logEvent('join_fan_room', {
            room_id: roomId,
        });
    },

    /**
     * Screen Tracking
     */
    logScreenView: async (screenName: string, screenClass?: string) => {
        await analytics().logScreenView({
            screen_name: screenName,
            screen_class: screenClass || screenName,
        });
    },

    /**
     * Log when a user sends a message.
     */
    logSendMessage: async () => {
        await analytics().logEvent('send_message');
    },

    /**
     * Log when a user shares a meme.
     */
    logShareMeme: async (contentId: string) => {
        await analytics().logEvent('share_meme', {
            content_id: contentId,
        });
    },

    /**
     * Log when a user earns Fan Points.
     */
    logEarnFPoints: async (points: number) => {
        await analytics().logEvent('earn_fpoints', {
            points: points,
        });
    },

    /**
     * Log a purchase.
     */
    logPurchase: async (value: number, currency: string = 'INR') => {
        await analytics().logPurchase({
            value,
            currency,
        });
    },

    /**
     * Set user properties.
     */
    setUserProperties: async (properties: { [key: string]: string | null }) => {
        await analytics().setUserProperties(properties);
    },

    /**
     * Set user ID for accurate user tracking across sessions.
     */
    setUserId: async (userId: string | null) => {
        await analytics().setUserId(userId);
    },
};

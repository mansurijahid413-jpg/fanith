import { AppEventsLogger } from 'react-native-fbsdk-next';

// Flush events immediately so they appear in Meta Test Events tab
const flushEvents = () => {
    AppEventsLogger.flush();
};

export const MetaEvents = {

    // Use the standard event name for registration — only call this on actual sign-up
    logRegistration: () => {
        console.log('hello event');
        AppEventsLogger.logEvent('fb_mobile_complete_registration');
        flushEvents();
    },

    // Custom event — viewing/selecting a team is not a standard "content view" in Meta's sense
    logSelectTeam: (teamName: string) => {
        AppEventsLogger.logEvent('select_team', {
            team_name: teamName,
        });
        flushEvents();
    },

    // Custom event — joining a fan room is NOT "add to cart"
    logJoinFanRoom: (roomId: string) => {
        AppEventsLogger.logEvent('join_fan_room', {
            room_id: roomId,
        });
        flushEvents();
    },

    // Custom event — sending a message is NOT "search"
    logSendMessage: () => {
        AppEventsLogger.logEvent('send_message');
        flushEvents();
    },

    // Custom event — sharing a meme
    logShareMeme: (contentId: string) => {
        AppEventsLogger.logEvent('share_meme', {
            content_id: contentId,
        });
        flushEvents();
    },

    // Custom event — earning points is NOT "spent credits"
    logEarnFPoints: (points: number) => {
        AppEventsLogger.logEvent('earn_fpoints', points);
        flushEvents();
    },

    // Standard purchase event — this is correct
    logPurchase: (amount: number, currency: string = 'INR') => {
        AppEventsLogger.logPurchase(amount, currency);
        flushEvents();
    },

    // Custom retention events
    logD1Retention: () => {
        AppEventsLogger.logEvent('d1_retention');
        flushEvents();
    },

    logD7Retention: () => {
        AppEventsLogger.logEvent('d7_retention');
        flushEvents();
    },
};

import { AppEventsLogger } from 'react-native-fbsdk-next';

export const MetaEvents = {

    logRegistration: () => {
        AppEventsLogger.logEvent('fb_mobile_complete_registration');
    },

    logSelectTeam: (teamName: string) => {
        AppEventsLogger.logEvent('fb_mobile_content_view', {
            fb_content_type: 'team',
            fb_content_id: teamName,
        });
    },

    logJoinFanRoom: (roomId: string) => {
        AppEventsLogger.logEvent('fb_mobile_add_to_cart', {
            fb_content_id: roomId,
            fb_content_type: 'fan_room',
        });
    },

    logSendMessage: () => {
        AppEventsLogger.logEvent('fb_mobile_search');
    },

    logShareMeme: (contentId: string) => {
        AppEventsLogger.logEvent('fb_mobile_share', {
            fb_content_id: contentId,
        });
    },

    logEarnFPoints: (points: number) => {
        AppEventsLogger.logEvent('fb_mobile_spent_credits', {
            fb_num_items: points,
        });
    },

    logPurchase: (amount: number, currency: string = 'INR') => {
        AppEventsLogger.logPurchase(amount, currency);
    },

    logD1Retention: () => {
        AppEventsLogger.logEvent('d1_retention');
    },

    logD7Retention: () => {
        AppEventsLogger.logEvent('d7_retention');
    },
};
import { AppEventsLogger } from 'react-native-fbsdk-next';

const flushEvents = () => {
    AppEventsLogger.flush();
};

export const MetaEvents = {

    logRegistration: () => {
        AppEventsLogger.logEvent('fb_mobile_complete_registration');
        flushEvents();
    },

    logSelectTeam: (teamName: string) => {
        AppEventsLogger.logEvent('select_team', {
            team_name: teamName,
        });
        flushEvents();
    },

    logJoinFanRoom: (roomId: string) => {
        AppEventsLogger.logEvent('join_fan_room', {
            room_id: roomId,
        });
        flushEvents();
    },

    logSendMessage: () => {
        AppEventsLogger.logEvent('send_message');
        flushEvents();
    },

    logShareMeme: (contentId: string) => {
        AppEventsLogger.logEvent('share_meme', {
            content_id: contentId,
        });
        flushEvents();
    },

    logEarnFPoints: (points: number) => {
        AppEventsLogger.logEvent('earn_fpoints', points);
        flushEvents();
    },

    logPurchase: (amount: number, currency: string = 'INR') => {
        AppEventsLogger.logPurchase(amount, currency);
        flushEvents();
    },

    logD1Retention: () => {
        AppEventsLogger.logEvent('d1_retention');
        flushEvents();
    },

    logD7Retention: () => {
        AppEventsLogger.logEvent('d7_retention');
        flushEvents();
    },
};

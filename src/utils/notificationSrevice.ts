import messaging from '@react-native-firebase/messaging';
import notifee, {
    AndroidImportance,
    AndroidStyle,
    AndroidVisibility,
    EventType,
} from '@notifee/react-native';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const PRESS_ID = 'PRESS_ID';

export interface NotificationData {
    title: string;
    body: string;
    data?: { [key: string]: string };
}

let isInitialized = false;

// Create notification channels
export function createChannels() {
    if (Platform.OS === 'android') {
        // Default channel
        notifee.createChannel({
            id: 'default',
            name: 'Default Notifications',
            importance: AndroidImportance.HIGH,
            visibility: AndroidVisibility.PUBLIC,
            sound: 'default',
            vibration: true,
        });

        // Common notifications channel
        notifee.createChannel({
            id: 'common',
            name: 'Common Notifications',
            description: 'General notifications for all users',
            importance: AndroidImportance.DEFAULT,
            visibility: AndroidVisibility.PUBLIC,
            sound: 'default',
            vibration: true,
        });

        // Signed-in users channel
        notifee.createChannel({
            id: 'signed_in',
            name: 'User Notifications',
            description: 'Notifications for signed-in users only',
            importance: AndroidImportance.HIGH,
            visibility: AndroidVisibility.PRIVATE,
            sound: 'default',
            vibration: true,
        });
    }
}

// Request notification permissions
export async function requestNotificationPermission(): Promise<boolean> {
    try {
        if (Platform.OS === 'ios') {
            const authStatus = await messaging().requestPermission();
            const enabled =
                authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                authStatus === messaging.AuthorizationStatus.PROVISIONAL;
            return enabled;
        } else {
            // Android - request Notifee permission
            const settings = await notifee.requestPermission();
            return settings.authorizationStatus === 1; // AUTHORIZED
        }
    } catch (error) {
        console.error('Permission request failed:', error);
        return false;
    }
}

// Get FCM Token
export async function getFCMToken(): Promise<string | null> {
    try {
        const token = await messaging().getToken();
        return token;
    } catch (error) {
        console.error('Failed to get FCM token:', error);
        return null;
    }
}

// Display notification

export async function onMessageReceived(notificationData: any) {
    console.log('notificationData', notificationData);

    try {
        if (!notificationData?.title || !notificationData?.body) return;

        const data = notificationData.data || {};
        const notificationType = data?.type || 'default';
        let channelId = 'default';

        // Determine channel based on notification type
        if (notificationType === 'common') {
            channelId = 'common';
        } else if (notificationType === 'signed_in') {
            channelId = 'signed_in';
        }
        const shouldShowBigPicture = data?.image || false;
        console.log('shouldShowBigPicture', shouldShowBigPicture);

        await notifee.displayNotification({
            title: notificationData.title,
            body: notificationData.body,
            data: data,
            android: {
                channelId,
                smallIcon: 'ic_launcher',
                badgeIconType: 2,
                importance: AndroidImportance.HIGH,
                color: '#19A7CE',
                pressAction: {
                    id: PRESS_ID,
                    launchActivity: 'default',
                },
                ...(data.image
                    ? {
                        largeIcon: data.image,
                        style: {
                            type: AndroidStyle.BIGPICTURE,
                            picture: data.image,
                        },
                    }
                    : {}),
            },
            ios: {
                sound: 'default',
                attachments: data?.image
                    ? [
                        {
                            url: data.image,
                        },
                    ]
                    : undefined,
            },
        });
    } catch (error) {
        console.error('Failed to display notification:', error);
    }
}


export function handleInitialNotification(): Promise<any> {
    return messaging().getInitialNotification();
}

// Topic subscription methods
export async function subscribeToCommonTopic() {
    try {
        await messaging().subscribeToTopic('common');
        console.log('Subscribed to common notifications topic');
    } catch (error) {
        console.error('Failed to subscribe to common topic:', error);
    }
}

export async function unsubscribeFromCommonTopic() {
    try {
        await messaging().unsubscribeFromTopic('common');
        console.log('Unsubscribed from common notifications topic');
    } catch (error) {
        console.error('Failed to unsubscribe from common topic:', error);
    }
}

export async function initializeNotificationService() {
    if (isInitialized) return;

    try {
        await requestNotificationPermission();
        createChannels();

        // Listen to foreground messages
        messaging().onMessage(async (remoteMessage) => {
            console.log('Foreground Message received:', remoteMessage);
            if (remoteMessage.notification) {
                onMessageReceived({
                    ...remoteMessage.notification,
                    data: remoteMessage.data,
                });
            }
        });

        // Handle notification click when app is in background
        messaging().onNotificationOpenedApp(remoteMessage => {
            console.log('Notification caused app to open from background state:', remoteMessage);
        });

        // Check if the app was opened by a notification when it was quit
        messaging()
            .getInitialNotification()
            .then(remoteMessage => {
                if (remoteMessage) {
                    console.log('Notification caused app to open from quit state:', remoteMessage);
                }
            });

        // Handle Notifee foreground events (clicks)
        notifee.onForegroundEvent(({ type, detail }) => {
            if (type === EventType.PRESS) {
                console.log('User pressed notification in foreground', detail.notification);
            }
        });

        isInitialized = true;
        console.log('Notification service initialized successfully');
    } catch (error) {
        console.error('Failed to initialize notification service:', error);
    }
}


const COMMON_TOPIC_FLAG = 'COMMON_TOPIC_SUBSCRIBED';
export const initializeNotificationsOnce = async () => {
    try {
        const alreadySubscribed = await AsyncStorage.getItem(COMMON_TOPIC_FLAG);
        if (alreadySubscribed === 'true') {
            console.log('✅ Already subscribed to common topic.');
            return;
        }

        await initializeNotificationService();

        // Step 3: Mark as subscribed
        await AsyncStorage.setItem(COMMON_TOPIC_FLAG, 'true');
        console.log('✅ Common topic subscribed and saved locally.');
    } catch (error) {
        console.error('❌ Failed to initialize notifications:', error);
    }
};


import messaging from '@react-native-firebase/messaging';
import notifee, {
    AndroidImportance,
    AndroidStyle,
    AndroidVisibility,
    EventType,
} from '@notifee/react-native';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { handleNotificationNavigation } from './helper.utils';
import { navigationRef, isNavigationReady } from './navigation.utils';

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

export async function onMessageReceived(remoteMessage: any) {
    console.log('Received notification/message:', JSON.stringify(remoteMessage, null, 2));

    // Ensure channels exist
    if (Platform.OS === 'android') {
        await createChannels();
    }

    try {
        const { notification, data = {} } = remoteMessage;

        // Use content from notification or data
        const title = notification?.title || data?.title;
        const body = notification?.body || data?.body;

        // If there's no content to show, don't show a notification
        // This prevents the "New Notification" empty bubbles
        if (!title && !body) {
            console.log('ℹ️ Skipping notification display: No title or body found');
            return;
        }

        // Handle images
        const imageUrl = data?.image || data?.imageUrl || notification?.android?.imageUrl || data?.senderPhoto;
        const avatarUrl = data?.avatar || data?.senderAvatar || data?.senderPhoto;
        const finalImageUrl = typeof imageUrl === 'string' && imageUrl.length > 0 ? imageUrl : undefined;
        let finalAvatarUrl = typeof avatarUrl === 'string' && avatarUrl.length > 0 ? avatarUrl : undefined;

        if (!finalAvatarUrl && !data?.type && finalImageUrl) {
            finalAvatarUrl = finalImageUrl;
        }

        const notificationType = data?.type || 'default';
        let channelId = 'default';
        if (notificationType === 'common') channelId = 'common';
        else if (notificationType === 'signed_in') channelId = 'signed_in';

        await notifee.displayNotification({
            title: title || 'New Message', // Better default than 'New Notification'
            body: body || '',
            data: data,
            android: {
                channelId,
                smallIcon: 'ic_launcher',
                ...(finalAvatarUrl ? { largeIcon: finalAvatarUrl } : {}),
                badgeIconType: 2,
                importance: AndroidImportance.HIGH,
                color: '#19A7CE',
                pressAction: {
                    id: PRESS_ID,
                    launchActivity: 'default',
                },
                ...(finalImageUrl
                    ? {
                        style: {
                            type: AndroidStyle.BIGPICTURE,
                            picture: finalImageUrl,
                        },
                    }
                    : {}),
            },
            ios: {
                foregroundPresentationOptions: {
                    alert: true,
                    badge: true,
                    sound: true,
                },
                attachments: finalImageUrl ? [{ url: finalImageUrl }] : [],
            },
        });
    } catch (error) {
        console.error('❌ Failed to display notification:', error);
    }
}

/**
 * Handle notification press and navigate to appropriate screen
 * @param notificationData - The notification data object
 */
export function handleNotificationPress(notificationData: any) {
    try {
        console.log('🔔 Handling notification press:', notificationData);

        const navigationRoute = handleNotificationNavigation(notificationData);

        if (!navigationRoute) {
            console.log('ℹ️ No navigation route for this notification');
            return;
        }

        if (!isNavigationReady()) {
            console.warn('⚠️ Navigation not ready, storing notification for later');
            AsyncStorage.setItem('PENDING_NOTIFICATION', JSON.stringify(navigationRoute));
            return;
        }

        console.log('✅ Navigating to:', navigationRoute.screen, navigationRoute.params);
        navigationRef.navigate('MainStack', {
            screen: navigationRoute.screen,
            params: navigationRoute.params,
        } as any);
    } catch (error) {
        console.error('❌ Error handling notification press:', error);
    }
}

/**
 * Check for initial notifications from both Notifee and FCM
 */
export async function checkInitialNotification() {
    try {
        // 1. Check Notifee (Standard for Android background/quit clicks)
        const notifeeInitial = await notifee.getInitialNotification();
        if (notifeeInitial) {
            console.log('🚀 Initial Notifee notification:', notifeeInitial.notification.id);
            if (notifeeInitial.notification.data) {
                handleNotificationPress(notifeeInitial.notification.data);
                return;
            }
        }

        // 2. Check FCM (Fallback/iOS standard)
        const fcmInitial = await messaging().getInitialNotification();
        if (fcmInitial) {
            console.log('🚀 Initial FCM notification:', fcmInitial.messageId);
            if (fcmInitial.data) {
                handleNotificationPress(fcmInitial.data);
                return;
            }
        }
    } catch (error) {
        console.error('Error checking initial notification:', error);
    }
}

// Redundant handleInitialNotification removed as checkInitialNotification is used instead.

/**
 * Process pending notification that was stored when navigation wasn't ready
 */
export async function processPendingNotification() {
    try {
        // First check for a pending one in storage
        const pendingNotification = await AsyncStorage.getItem('PENDING_NOTIFICATION');
        if (pendingNotification) {
            console.log('📬 Processing pending notification from storage');
            const navigationRoute = JSON.parse(pendingNotification);
            await AsyncStorage.removeItem('PENDING_NOTIFICATION');

            if (isNavigationReady()) {
                navigationRef.navigate('MainStack', {
                    screen: navigationRoute.screen,
                    params: navigationRoute.params,
                } as any);
                return;
            }
        }

        // Then check if the app was opened by a notification right now
        await checkInitialNotification();
    } catch (error) {
        console.error('❌ Error processing pending notification:', error);
    }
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

        // 1. Listen to foreground messages (FCM)
        messaging().onMessage(async (remoteMessage) => {
            console.log('Foreground Message received:', remoteMessage);
            onMessageReceived(remoteMessage);
        });

        // 2. Handle notification click when app is in background (FCM)
        messaging().onNotificationOpenedApp(remoteMessage => {
            console.log('Notification caused app to open from background state:', remoteMessage);
            if (remoteMessage.data) {
                handleNotificationPress(remoteMessage.data);
            }
        });

        // 3. Handle Notifee foreground events (clicks/swipes while app is open)
        notifee.onForegroundEvent(({ type, detail }) => {
            if (type === EventType.PRESS) {
                console.log('User pressed notification in foreground', detail.notification?.id);
                if (detail.notification?.data) {
                    handleNotificationPress(detail.notification.data);
                }
            }
        });

        isInitialized = true;
        console.log('Notification service initialized successfully');

        // Check for notifications that might have opened the app
        await checkInitialNotification();
    } catch (error) {
        console.error('Failed to initialize notification service:', error);
    }
}

const COMMON_TOPIC_FLAG = 'COMMON_TOPIC_SUBSCRIBED';
export const initializeNotificationsOnce = async () => {
    try {
        const alreadySubscribed = await AsyncStorage.getItem(COMMON_TOPIC_FLAG);
        if (alreadySubscribed === 'true') {
            return;
        }

        await initializeNotificationService();
        await AsyncStorage.setItem(COMMON_TOPIC_FLAG, 'true');
    } catch (error) {
        console.error('❌ Failed to initialize notifications:', error);
    }
};

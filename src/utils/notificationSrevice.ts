import messaging from '@react-native-firebase/messaging';
import notifee, {
    AndroidImportance,
    AndroidStyle,
    AndroidVisibility,
    EventType,
} from '@notifee/react-native';
import { Platform, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { handleNotificationNavigation } from './helper.utils';
import { navigationRef, isNavigationReady } from './navigation.utils';
import { store } from '../store';
import { setHasNotifications, setNotificationPermissionStatus } from '../store/ConfigSlice';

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
        let enabled = false;
        if (Platform.OS === 'ios') {
            const authStatus = await messaging().requestPermission();
            enabled =
                authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                authStatus === messaging.AuthorizationStatus.PROVISIONAL;
        } else {
            // Android - request Notifee permission
            const settings = await notifee.requestPermission();
            enabled = settings.authorizationStatus === 1; // AUTHORIZED
        }
        store.dispatch(setNotificationPermissionStatus(enabled));
        return enabled;
    } catch (error) {
        console.error('Permission request failed:', error);
        return false;
    }
}

// Check notification permission status without prompting
export async function getNotificationPermissionStatus(): Promise<boolean> {
    try {
        let status = false;
        if (Platform.OS === 'ios') {
            const authStatus = await messaging().hasPermission();
            status = (
                authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                authStatus === messaging.AuthorizationStatus.PROVISIONAL
            );
        } else {
            const settings = await notifee.getNotificationSettings();
            status = settings.authorizationStatus === 1; // 1 is AUTHORIZED in Notifee
        }
        store.dispatch(setNotificationPermissionStatus(status));
        return status;
    } catch (error) {
        console.error('Failed to get permission status:', error);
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

// Rolling set of recent notification IDs to prevent duplicates
const MAX_DEDUP_SIZE = 10;
const recentNotificationIds = new Set<string>();

// Display notification

export async function onMessageReceived(remoteMessage: any) {
    console.log('Received notification/message:', JSON.stringify(remoteMessage, null, 2));

    // Support both direct notification property and data-embedded notification
    const notification = remoteMessage.notification;
    const data = remoteMessage.data || {};

    // Get title and body from various possible locations
    const title = notification?.title || data?.title || data?.notification_title;
    const body = notification?.body || data?.body || data?.notification_body;

    // If there's no content to display, don't show a notification
    if (!title && !body) {
        console.log('ℹ️ Skipping notification display: no title or body found');
        return;
    }

    // Prevent duplicate notifications using a rolling Set
    const messageId = remoteMessage.messageId || data?.messageId;
    if (messageId) {
        if (recentNotificationIds.has(messageId)) {
            console.log('ℹ️ Skipping duplicate notification:', messageId);
            return;
        }
        recentNotificationIds.add(messageId);
        // Keep the set from growing indefinitely
        if (recentNotificationIds.size > MAX_DEDUP_SIZE) {
            const firstEntry = recentNotificationIds.values().next().value;
            if (firstEntry !== undefined) {
                recentNotificationIds.delete(firstEntry);
            }
        }
    }

    try {
        // Ensure channels exist for Android
        if (Platform.OS === 'android') {
            await createChannels();
        }

        await notifee.displayNotification({
            title: title || 'New Message',
            body: body || '',
            data,
            android: {
                channelId: 'default',
                smallIcon: 'ic_launcher',
                pressAction: {
                    id: PRESS_ID,
                    launchActivity: 'default',
                },
                importance: AndroidImportance.HIGH,
            },
            ios: {
                foregroundPresentationOptions: {
                    alert: true,
                    badge: true,
                    sound: true,
                },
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

        if (typeof globalThis !== 'undefined') {
            (globalThis as any).__isDeepLinkHandling = true;
            // Reset after 5 seconds to allow normal navigation logic to resume
            setTimeout(() => {
                (globalThis as any).__isDeepLinkHandling = false;
            }, 5000);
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
                if (typeof globalThis !== 'undefined') {
                    (globalThis as any).__isDeepLinkHandling = true;
                    // Reset after 5 seconds to allow normal navigation logic to resume
                    setTimeout(() => {
                        (globalThis as any).__isDeepLinkHandling = false;
                    }, 5000);
                }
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
            store.dispatch(setHasNotifications(true));
        });

        // 2. Handle notification click when app is in background (FCM)
        messaging().onNotificationOpenedApp(remoteMessage => {
            console.log('Notification caused app to open from background state:', remoteMessage);
            store.dispatch(setHasNotifications(true));
            if (remoteMessage.data) {
                handleNotificationPress(remoteMessage.data);
            }
        });

        // 3. Handle Notifee foreground events (clicks/swipes while app is open)
        notifee.onForegroundEvent(({ type, detail }) => {
            if (type === EventType.PRESS) {
                console.log('User pressed notification in foreground', detail.notification?.id);
                store.dispatch(setHasNotifications(true));
                if (detail.notification?.data) {
                    handleNotificationPress(detail.notification.data);
                }
            }
        });

        isInitialized = true;
        console.log('Notification service initialized successfully');

        // Listen for AppState changes to refresh permission status
        AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'active') {
                getNotificationPermissionStatus();
            }
        });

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

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import { onMessageReceived } from './src/utils/notificationSrevice';

// Handle background messages
messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Background Message:', remoteMessage.messageId);
    await onMessageReceived(remoteMessage);
});

// Handle Notifee background events (clicks, etc.)
notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
        console.log('User pressed notification in background:', detail.notification?.id);
        // App will open automatically due to launchActivity: 'default' in notificationService
    }
});

AppRegistry.registerComponent(appName, () => App);

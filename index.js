import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';

import {
  onMessageReceived,
  handleNotificationPress,
} from './src/utils/notificationSrevice';

messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('📩 Background Message:', remoteMessage);

  if (!remoteMessage?.data || Object.keys(remoteMessage.data).length === 0) {
    console.log('ℹ️ Ignoring empty background message');
    return;
  }

  // If the message already has a `notification` object, Android FCM will
  // auto-display it as a system tray notification. Calling onMessageReceived
  // here would trigger Notifee to show a SECOND notification — causing duplicates.
  // Only display via Notifee for pure data-only messages (no notification field).
  if (remoteMessage.notification) {
    console.log('ℹ️ Skipping Notifee display: FCM will auto-show system notification for background message');
    return;
  }

  await onMessageReceived(remoteMessage);
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type === EventType.PRESS) {
    console.log(
      '🔔 User pressed notification in background:',
      detail.notification?.id,
    );

    if (detail.notification?.data) {
      handleNotificationPress(detail.notification.data);
    }
  }
});

AppRegistry.registerComponent(appName, () => App);

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import { onMessageReceived, handleNotificationPress } from './src/utils/notificationSrevice';

messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Background Message:', remoteMessage);

    if (remoteMessage.data) {
        const hasData = remoteMessage.data && Object.keys(remoteMessage.data).length > 0;
        console.log('hasData', hasData);
        if (hasData) {
            await onMessageReceived(remoteMessage);

        } else {
            console.log('ℹ️ Ignoring empty background message');
        }
    }
});

AppRegistry.registerComponent(appName, () => App);

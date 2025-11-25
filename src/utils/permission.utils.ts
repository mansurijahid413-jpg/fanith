import { Alert, Linking, Platform } from 'react-native';
import {
  check,
  PERMISSIONS,
  RESULTS,
  openSettings,
  request,
} from 'react-native-permissions';

export const Camera = 'Camera';
export const MediaLibrary = 'MediaLibrary';
export const Notifications = 'Notifications';
export const PhotoLibrary = 'PhotoLibrary';

export const CheckPermission = async (VALUE: any) => {
  let result = await check(VALUE);
  switch (result) {
    case RESULTS.DENIED:
      return false;
    case RESULTS.GRANTED:
      return true;
    case RESULTS.BLOCKED:
      openSettings();
      return false;
      break;
  }
};

export const CheckPermission2 = async (permissionType: any) => {
  try {
    const result = await check(permissionType);
    switch (result) {
      case RESULTS.DENIED:
        return false;
      case RESULTS.GRANTED:
        return true;
      case RESULTS.BLOCKED:
        return false;
    }
  } catch (error) {
    console.error('Error checking permission:', error);
    return false;
  }
};

export const requestPermission = async (permissionType: any) => {
  let msg = 'Please enable the required permission in your app settings.';
  if (
    permissionType == PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION ||
    permissionType == PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
  ) {
    msg = 'Please enable the Location permission in your app settings.';
  } else if (permissionType == PERMISSIONS.ANDROID.POST_NOTIFICATIONS) {
    msg = 'Enable notification permission to get update on app';
  }

  try {
    const result = await request(permissionType);
    if (result === RESULTS.BLOCKED) {
      openSetting(msg);
      return false;
    } else if (result === RESULTS.DENIED) {
      // Permission denied
      return false;
    } else if (result === RESULTS.GRANTED) {
      // Permission blocked
      return true;
    }
  } catch (error) {
    console.error('Error requesting permission:', error);
    return false;
  }
};

export const openSetting = (msg: string) => {
  Alert.alert('Permission Blocked', msg, [
    {
      text: 'Cancel',
      style: 'cancel',
      onPress: () => {},
    },
    {
      text: 'Open Settings',
      onPress: () => openSettings(),
    },
  ]);
};

export const CheckMediaPermissions = async () => {
  let data = { status: true };
  try {
    if (Platform.OS === 'ios') {
      const hasPermission = await CheckPermission(
        PERMISSIONS.IOS.PHOTO_LIBRARY,
      );
      if (!hasPermission) {
        const result = await requestPermission(PERMISSIONS.IOS.PHOTO_LIBRARY);
        return { status: result };
      }
    } else {
      const hasPermission = await CheckPermission(
        Platform.Version >= 33
          ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
          : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
      );
      if (!hasPermission) {
        const result = await requestPermission(
          Platform.Version >= 33
            ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
            : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
        );
        return { status: result };
      }
    }
    return data;
  } catch (err) {
    return { ...data, status: false };
  }
};

export const requestNotificationPermission = async () => {
  const result = await request(PERMISSIONS.ANDROID.POST_NOTIFICATIONS);
  return result;
};

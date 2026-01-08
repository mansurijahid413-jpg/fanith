import {
  CommonActions,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { TRootStack, TMainStack } from '../interface/navigation.type';

/**
 * Global navigation reference
 */
export const navigationRef = createNavigationContainerRef<TRootStack>();

/**
 * Navigate to a screen with optional params
 */
export const navigate = (name: any, params?: any) => {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name as any, params as any);
  } else {
    console.warn('⚠️ Navigation not ready');
  }
};

/**
 * Navigate to a screen in the MainStack (nested navigation)
 */
export const navigateInMain = (screen: keyof TMainStack, params?: any) => {
  if (navigationRef.isReady()) {
    navigationRef.navigate('MainStack', {
      screen: screen,
      params: params,
    } as any);
  } else {
    console.warn('⚠️ MainStack navigation not ready');
  }
};

export const navigateBack = () => {
  if (navigationRef.isReady()) {
    navigationRef.goBack();
  }
};

export const navigateAndSimpleReset = (name: string, params?: any, index = 0) => {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index,
        routes: [{ name, params }],
      }),
    );
  }
};

/**
 * Check if navigation is ready
 */
export const isNavigationReady = (): boolean => {
  return navigationRef.isReady();
};

/**
 * Get current route name
 */
export const getCurrentRouteName = (): string | undefined => {
  if (navigationRef.isReady()) {
    return navigationRef.getCurrentRoute()?.name;
  }
  return undefined;
};

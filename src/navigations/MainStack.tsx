import { StyleSheet, AppState } from 'react-native';
import React, { useEffect, useRef } from 'react';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import InAppReview from 'react-native-in-app-review';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TMainStack } from '../interface/navigation.type';
import DrawerStack from '../screens/main/drawer/DrawerStack';
import TeamPediaPointTableScreen from '@/screens/main/TeamPideaAcreens/TeamPediaPointTableScreen';
import TeamPediaDetailScreen from '@/screens/main/TeamPideaAcreens/TeamPediaDetailScreen';
import ProfileDetailScreen from '@/screens/main/drawer/ProfileDetailScreen';
import ProfileEngagement from '@/screens/main/drawer/profileScreens/ProfileEngagement';
import SettingScreen from '@/screens/main/drawer/profileScreens/SettingScreen';
import Personalization from '@/screens/main/drawer/profileScreens/Personalization';
import NotificationsSettingScreen from '@/screens/main/drawer/profileScreens/NotificationsSettingScreen';
import UpdateProfileScreen from '@/screens/main/drawer/profileScreens/UpdateProfileScreen';
import LiveChat from '@/screens/main/LiveFeedScreens/LiveChat';
import OneToOneChatScreen from '@/screens/main/drawer/profileScreens/OneToOneChatScreen';
import AllMessageScreen from '@/screens/main/drawer/profileScreens/AllMessageScreen';
import FeedUploadScreen from '@/screens/main/UploadScreens.tsx/FeedUploadScreen';
import TeamSelectionScreen from '@/screens/CommonScreen/TeamSelectionScreen';
import { connectSocket, offEvent, onNewMessage, onTeamCounts, roomJoined } from '@/service/socket/socketService';
import AllPollAndTrivia from '@/screens/main/LiveFeedScreens/AllPollAndTrivia';
import SearchScreen from '@/screens/main/SearchScreen';
import OtherUserProfileDetail from '@/screens/main/drawer/profileScreens/OtherUserProfileDetail';
import FollowListScreen from '@/screens/main/drawer/profileScreens/FollowListScreen';
import PlayerSelectionScreen from '@/screens/main/drawer/profileScreens/PlayerSelectionScreen';
import NotificationScreen from '@/screens/main/drawer/NotificationScreen';
import ThemeScreen from '@/screens/main/drawer/profileScreens/ThemeScreen';
import ChangePasswordScreen from '@/screens/main/drawer/profileScreens/ChangePasswordScreen';
import PostDetailScreen from '@/screens/main/PostDetailScreen';
import messaging from '@react-native-firebase/messaging';
import { onMessageReceived, handleNotificationPress } from '@/utils/notificationSrevice';
import { useDispatch, useSelector } from 'react-redux';
import { setHasNotifications } from '@/store/ConfigSlice';
import { RootState } from '../store';
import CmsScreen from '@/screens/main/CmsScreen';
import AllPredictionScreen from '@/screens/main/drawer/profileScreens/AllPredictionScreen';
import PredictionScreen from '@/screens/main/PredictionScreen';
import ForgotPassOrUserNameScreen from '@/screens/auth/ForgotPassOrUserNameScreen';
import SetPasswordScreen from '@/screens/auth/SetPasswordScreen';
import GameRoomRedirectScreen from '@/screens/main/GameRoomRedirectScreen';
import ContributorsListScreen from '@/screens/main/TeamPideaAcreens/ContributorsListScreen';
import MyRewardsScreen from '@/screens/main/drawer/profileScreens/MyRewardsScreen';
import ReferralScreen from '@/screens/main/drawer/profileScreens/ReferralScreen';
import WeeklyChallengeScreen from '@/screens/main/drawer/profileScreens/WeeklyChallengeScreen';

const MainNavigator = createNativeStackNavigator<TMainStack>();



export default function MainStack() {
  const dispatch = useDispatch();
  const { isGuest, user } = useSelector((state: RootState) => state.AuthManager);
  const welcomeNotifFiredRef = useRef(false);
  const welcomeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  console.log("user------>", user);

  // --- In-App Review: prompt after 5 logged-in app opens ---
  const APP_OPEN_COUNT_KEY = 'app_open_count';
  const APP_REVIEW_SHOWN_KEY = 'app_review_shown';
  const REVIEW_TRIGGER_COUNT = 5;

  const requestReviewIfEligible = async () => {
    if (isGuest) return; // Only for authenticated users
    try {
      const alreadyShown = await AsyncStorage.getItem(APP_REVIEW_SHOWN_KEY);
      if (alreadyShown) return;

      const countStr = await AsyncStorage.getItem(APP_OPEN_COUNT_KEY);
      const count = countStr ? parseInt(countStr, 10) : 0;
      const newCount = count + 1;

      await AsyncStorage.setItem(APP_OPEN_COUNT_KEY, String(newCount));

      if (newCount >= REVIEW_TRIGGER_COUNT && InAppReview.isAvailable()) {
        await InAppReview.RequestInAppReview();
        await AsyncStorage.setItem(APP_REVIEW_SHOWN_KEY, 'true');
      }
    } catch (err) {
      console.log('In-App Review error:', err);
    }
  };

  useEffect(() => {
    // Count this mount as one open
    requestReviewIfEligible();

    // Re-check every time app comes back to foreground
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        requestReviewIfEligible();
      }
    });

    return () => subscription.remove();
  }, [isGuest]);
  // ----------------------------------------------------------

  // --- Welcome notification for new signups (fires 7s after landing on main app) ---
  useEffect(() => {
    if (isGuest || !user || welcomeNotifFiredRef.current) return;
    let isSignup = false;
    if (user?.createdAt) {
      const diffMs = Math.abs(new Date().getTime() - new Date(user.createdAt).getTime());
      console.log("diffMs---->", diffMs);

      if (diffMs < 1 * 60 * 1000) isSignup = true;
    } else if (user?.onboardingStep === 0) {
      isSignup = true;
    }

    if (!isSignup) return;

    welcomeNotifFiredRef.current = true;

    // Store timer in a ref so it is NOT cancelled when user object re-renders
    welcomeTimerRef.current = setTimeout(async () => {
      try {
        await notifee.displayNotification({
          title: 'Welcome!',
          body: 'You can customize your profile, add a photo, and set your favorite teams in Settings anytime.',
          android: {
            channelId: 'default',
            importance: AndroidImportance.HIGH,
          },
          data: {
            type: 'WELCOME_NOTIFICATION',
          },
        });
      } catch (error) {
        console.error('Failed to trigger welcome notification', error);
      }
    }, 7000);
  }, [isGuest, user]);

  // Only cancel the welcome timer when MainStack actually unmounts
  useEffect(() => {
    return () => {
      if (welcomeTimerRef.current) clearTimeout(welcomeTimerRef.current);
    };
  }, []);
  // ----------------------------------------------------------

  useEffect(() => {
    connectSocket();

    onNewMessage(msg => {
      console.log('📩 New Message:', msg);
    });

    return () => {
      offEvent('message:new');
    };
  }, []);

  return (
    <MainNavigator.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
      }}
    >
      <MainNavigator.Screen component={DrawerStack} name="DrawerStack" />
      <MainNavigator.Screen
        component={TeamPediaPointTableScreen}
        name="TeamPediaPointTableScreen"
      />
      <MainNavigator.Screen
        component={TeamPediaDetailScreen}
        name="TeamPediaDetailScreen"
      />
      <MainNavigator.Screen
        component={ProfileDetailScreen}
        name="ProfileDetailScreen"
      />
      <MainNavigator.Screen
        component={ProfileEngagement}
        name="ProfileEngagement"
      />
      <MainNavigator.Screen component={SettingScreen} name="SettingScreen" />
      <MainNavigator.Screen
        component={Personalization}
        name="Personalization"
      />
      <MainNavigator.Screen
        component={NotificationsSettingScreen}
        name="NotificationsSettingScreen"
      />
      <MainNavigator.Screen
        component={UpdateProfileScreen}
        name="UpdateProfileScreen"
      />
      <MainNavigator.Screen component={LiveChat} name="LiveChat" />
      <MainNavigator.Screen component={AllMessageScreen} name="AllMessageScreen" />
      <MainNavigator.Screen component={OneToOneChatScreen} name="OneToOneChatScreen" />
      <MainNavigator.Screen component={FeedUploadScreen} name="FeedUploadScreen" />
      <MainNavigator.Screen component={TeamSelectionScreen} name="TeamSelectionScreen" />
      <MainNavigator.Screen component={AllPollAndTrivia} name="AllPollAndTrivia" />
      <MainNavigator.Screen component={SearchScreen} name="SearchScreen" />
      <MainNavigator.Screen component={OtherUserProfileDetail} name="OtherUserProfileDetail" />
      <MainNavigator.Screen component={FollowListScreen} name="FollowList" />
      <MainNavigator.Screen component={PlayerSelectionScreen} name="PlayerSelectionScreen" />
      <MainNavigator.Screen component={NotificationScreen} name="NotificationScreen" />
      <MainNavigator.Screen component={ThemeScreen} name="ThemeScreen" />
      <MainNavigator.Screen component={ChangePasswordScreen} name="ChangePasswordScreen" />
      <MainNavigator.Screen
        component={PostDetailScreen}
        name="PostDetailScreen"
        options={({ route }) => ({
          // The detail screen supplies its own image transition for image taps.
          animation: route.params?.heroImageUri ? 'none' : 'fade_from_bottom',
        })}
      />
      <MainNavigator.Screen component={CmsScreen} name="CmsScreen" />
      <MainNavigator.Screen component={AllPredictionScreen} name="AllPredictionScreen" />
      <MainNavigator.Screen component={PredictionScreen} name="PredictionScreen" />
      <MainNavigator.Screen
        component={ForgotPassOrUserNameScreen}
        name="ForgotPassOrUserNameScreen"
      />
      <MainNavigator.Screen
        component={SetPasswordScreen}
        name="SetPasswordScreen"
      />
      <MainNavigator.Screen
        component={GameRoomRedirectScreen}
        name="GameRoomRedirectScreen"
      />
      <MainNavigator.Screen
        component={ContributorsListScreen}
        name="ContributorsList"
      />
      <MainNavigator.Screen
        component={MyRewardsScreen}
        name="MyRewardsScreen"
      />
      <MainNavigator.Screen
        component={ReferralScreen}
        name="ReferralScreen"
      />
      <MainNavigator.Screen
        component={WeeklyChallengeScreen}
        name="WeeklyChallengeScreen"
      />
    </MainNavigator.Navigator>
  );
}

const styles = StyleSheet.create({});

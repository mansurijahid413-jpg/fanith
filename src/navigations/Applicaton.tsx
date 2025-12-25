import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { TRootStack } from '../interface/navigation.type';
import {
  navigateAndSimpleReset,
  navigationRef,
} from '../utils/navigation.utils';
import SplashScreen from '../screens/splash/SplashScreen';
import AuthStack from './AuthStack';
import MainStack from './MainStack';
import { getAsyncStorage } from '../utils/helper.utils';
import { ASYNC_KEYS } from '../utils/content.utils';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import Loading from '@/components/layout/Loading';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { updateUser } from '@/store/AuthSlice';

const RootNavigator = createNativeStackNavigator<TRootStack>();

export default function Application() {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state: RootState) => state.ConfigSlice);
  const { data, isLoading: isLoadingUser } = useGetUserQuery({});
  useEffect(() => {
    if (data) {
      dispatch(updateUser(data?.data));
    }
  }, [data]);
  console.log("data----->", data);
  const { profilePhotoSkipped, user } = useSelector(
    (state: RootState) => state.AuthManager,
  );

  console.log('user', user);

  useEffect(() => {
    if (!user) return;

    const checkToken = async () => {
      const token = await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);
      if (!token) {
        navigateAndSimpleReset('AuthStack');
        return;
      }

      if (user.onboardingStep === 0) {
        navigateAndSimpleReset('AuthStack');
        setTimeout(() => {
          navigationRef.current?.navigate('AuthStack', {
            screen: 'UpdateProfilePhotoScreen',
          } as never);
        }, 100);
      }
      else if (user.onboardingStep === 1) {
        navigateAndSimpleReset('AuthStack');
        setTimeout(() => {
          navigationRef.current?.navigate('AuthStack', {
            screen: 'TeamSelectionScreen',
          } as never);
        }, 100);
      }
      else {
        navigateAndSimpleReset('MainStack');
      }
    };

    checkToken();
  }, [user]);


  return (
    <>
      {isLoading && <Loading />}
      <NavigationContainer ref={navigationRef}>
        <RootNavigator.Navigator screenOptions={{ headerShown: false }}>
          {/* <RootNavigator.Screen component={SplashScreen} name="SplashScreen" /> */}
          <RootNavigator.Screen component={AuthStack} name="AuthStack" />
          <RootNavigator.Screen component={MainStack} name="MainStack" />
        </RootNavigator.Navigator>
      </NavigationContainer>
    </>
  );
}

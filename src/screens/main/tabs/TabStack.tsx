import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../HomeScreen';
import { TBottomTabStack } from '../../../interface/navigation.type';
import CustomTabBar from './CustomTabBar';

const Tab = createBottomTabNavigator<TBottomTabStack>();

export default function TabStack() {
    return (
        <Tab.Navigator
            tabBar={props => <CustomTabBar {...props} />}
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    display: 'none',
                    shadowColor: 'transparent',
                    borderTopWidth: 0,
                },
                tabBarItemStyle: {
                    paddingVertical: 5,
                },
                tabBarHideOnKeyboard: true,
            }}
        >
            <Tab.Screen name="HomeScreen" component={HomeScreen} />

        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({});

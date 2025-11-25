import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import CustomDrawerContent from './CustomDrawerContent';
import TabStack from '../tabs/TabStack';

const Drawer = createDrawerNavigator();

export default function DrawerStack() {
    return (
        <Drawer.Navigator
            drawerContent={props => <CustomDrawerContent {...props} />}
            screenOptions={{
                headerShown: false,
                drawerItemStyle: { display: 'none' },
            }}
        >
            <Drawer.Screen name="TabStack" component={TabStack} />
        </Drawer.Navigator>
    );
}

const styles = StyleSheet.create({});

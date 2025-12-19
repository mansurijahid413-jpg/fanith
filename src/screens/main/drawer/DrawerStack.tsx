import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import CustomDrawerContent from './CustomDrawerContent';
import TabStack from '../tabs/TabStack';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const Drawer = createDrawerNavigator();

export default function DrawerStack() {
    const { themeColor } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    return (
        <Drawer.Navigator
            drawerContent={props => <CustomDrawerContent {...props} />}
            screenOptions={{
                headerShown: false,
                drawerItemStyle: { display: 'none' },
                drawerStyle: { width: '60%', backgroundColor: themeColor.primary },
                drawerType: 'front'
            }}
        >
            <Drawer.Screen name="TabStack" component={TabStack} />
        </Drawer.Navigator>
    );
}

const styles = StyleSheet.create({});

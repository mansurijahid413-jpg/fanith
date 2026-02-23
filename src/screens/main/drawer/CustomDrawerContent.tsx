import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { BackIcon } from '../../../assets/svg/MainSvg';
import {
    ASYNC_KEYS,
    PRIVATE_PROFILE_ITEMS,
    PUBLIC_PROFILE_ITEMS,
} from '../../../utils/content.utils';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { themeType } from '@/interface/theme.type';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { SocialIcon } from '@/assets/svg/DrawerIcon';
import { resetUser, setGuest } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { baseApi } from '@/service/rtkQuery/baseApi';
import { disconnectSocket } from '@/service/socket/socketService';


const CustomDrawerContent = ({ navigation }: any) => {
    const [selectedId, setSelectedId] = useState('');
    const dispatch = useDispatch();
    const { themeColor, isDarkTheme } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const { isGuest } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const renderMenuItem = (item: any) => {
        const isSelected = selectedId === item.id;
        return (
            <TouchableOpacity
                key={item.id}
                style={[styles.menuItem, isSelected && styles.selectedMenuItem]}
                onPress={() => {
                    navigation.navigate(item.route);
                }}
                activeOpacity={0.7}
            >
                <View style={styles.iconContainer}>
                    <item.icon
                        height={20}
                        width={20}
                        fill={themeColor.text}
                        stroke={themeColor.text}
                        strokeWidth={0}
                    />
                </View>
                <Text
                    style={[
                        styles.menuItemText,
                        isSelected && styles.selectedMenuItemText,
                    ]}
                >
                    {item.label}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity
                    style={styles.headerBackButton}
                    onPress={() => navigation.dispatch(DrawerActions.closeDrawer())}
                >
                    <BackIcon width={24} height={24} fill={themeColor.text} />
                </TouchableOpacity>

                {!isGuest && (
                    <>
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>PRIVATE PROFILE</Text>
                            {PRIVATE_PROFILE_ITEMS.map(renderMenuItem)}
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>PUBLIC PROFILE</Text>
                            {PUBLIC_PROFILE_ITEMS.map(renderMenuItem)}
                        </View>
                    </>
                )}
            </ScrollView>
            {/* Logout Section */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.7}
                    onPress={async () => {
                        dispatch(resetUser());
                        dispatch(baseApi.util.resetApiState());
                        disconnectSocket();
                        try {
                            await GoogleSignin.revokeAccess();
                            await GoogleSignin.signOut();
                        } catch (error) {
                            console.log('Google Sign-In logout error:', error);
                        }
                        await setAsyncStorage(
                            ASYNC_KEYS.ACCESS_TOKEN,
                            '',
                        );
                        navigateAndSimpleReset('AuthStack')
                    }}
                >
                    <View style={styles.iconContainer}>
                        <SocialIcon
                            width={20}
                            height={20}
                            fill={themeColor.text}
                            stroke={themeColor.text}
                            strokeWidth={0}
                        />
                    </View>
                    <Text style={styles.menuItemText}>{isGuest ? 'Login / Sign Up' : 'Logout'}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaWrapper>
    );
};

export default CustomDrawerContent;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
            borderTopRightRadius: 20,
            borderBottomRightRadius: 20,
        },
        scrollContent: {
            paddingHorizontal: 20,
            paddingBottom: 20,
        },
        headerBackButton: {
            marginTop: 10,
            marginBottom: 20,
            width: 40,
            height: 40,
            justifyContent: 'center',
        },
        section: {
            marginBottom: 25,
        },
        sectionTitle: {
            fontSize: 12,
            fontWeight: '600',
            color: themeColor.text,
            marginBottom: 15,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
        },
        menuItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
            paddingHorizontal: 15,
            borderRadius: 25,
            marginBottom: 5,
        },
        selectedMenuItem: {
            backgroundColor: themeColor.primaryLight,
        },
        iconContainer: {
            marginRight: 15,
            width: 24,
            alignItems: 'center',
        },
        menuItemText: {
            fontSize: 14,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
            lineHeight: 16,
        },
        selectedMenuItemText: {
            color: themeColor.text,
        },
        footer: {
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderTopWidth: 1,
            borderTopColor: themeColor.primaryLight,
        },
    });

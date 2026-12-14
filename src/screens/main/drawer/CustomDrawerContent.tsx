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
import { navigationRef } from '@/utils/navigation.utils';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { baseApi } from '@/service/rtkQuery/baseApi';
import { disconnectSocket } from '@/service/socket/socketService';
import { logoutUser } from '@/utils/logout.utils';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';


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
                    onPress={() => {
                        if (isGuest) {
                            navigation.dispatch(DrawerActions.closeDrawer());
                            if (navigationRef.isReady()) navigationRef.navigate('AuthStack', { screen: 'MainAuthScreen' });
                        } else {
                            void logoutUser(dispatch);
                        }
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
            paddingHorizontal: s(20),
            paddingBottom: vs(20),
        },
        headerBackButton: {
            marginTop: vs(10),
            marginBottom: vs(20),
            width: s(40),
            height: vs(40),
            justifyContent: 'center',
        },
        section: {
            marginBottom: vs(25),
        },
        sectionTitle: {
            fontSize: ms(12),
            fontWeight: '600',
            color: themeColor.text,
            marginBottom: vs(15),
            letterSpacing: 0.5,
            textTransform: 'uppercase',
        },
        menuItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: vs(12),
            paddingHorizontal: s(15),
            borderRadius: s(25),
            marginBottom: vs(5),
        },
        selectedMenuItem: {
            backgroundColor: themeColor.primaryLight,
        },
        iconContainer: {
            marginRight: 15,
            width: s(24),
            alignItems: 'center',
        },
        menuItemText: {
            fontSize: ms(14),
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
            lineHeight: ms(16),
        },
        selectedMenuItemText: {
            color: themeColor.text,
        },
        footer: {
            paddingHorizontal: s(20),
            paddingVertical: vs(10),
            borderTopWidth: 1,
            borderTopColor: themeColor.primaryLight,
        },
    });

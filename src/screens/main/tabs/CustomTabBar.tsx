import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '../../../store';
import { themeType } from '../../../interface/theme.type';
import { width } from '../../../utils/helper.utils';

import Animated, {
    useSharedValue,
    withTiming,
    useAnimatedStyle,
    Easing,
} from 'react-native-reanimated';

import {
    HomeIcon,
    FeedIcon,
    GameRoomIcon,
    FanPidiaIcon,
    TeamIcon,
    UserIcon,
    BackIcon,
    HomeActiveIcon,
    FeedActiveIcon,
    GameRoomActiveIcon
} from '../../../assets/svg/MainSvg';

export default function CustomTabBar({ state, navigation }: any) {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { bottom } = useSafeAreaInsets();

    const currentRoute = state?.routes[state?.index]?.name;

    const isFanPediaMode =
        currentRoute === 'TeamPediaScreen' || currentRoute === 'UserPediaScreen';

    /* ------------------- Animation ------------------- */
    const slideX = useSharedValue(0);

    useEffect(() => {
        slideX.value = withTiming(
            isFanPediaMode ? -width : 0,
            {
                duration: 350,
                easing: Easing.out(Easing.ease),
            }
        );
    }, [isFanPediaMode]);

    const animatedTabsStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: slideX.value }],
        };
    });

    /* ------------------- Tab Lists ------------------- */
    const mainTabs = [
        { name: 'HomeScreen', label: 'Home', Icon: HomeIcon, activeIcon: HomeActiveIcon },
        { name: 'FeedScreen', label: 'Feed', Icon: FeedIcon, activeIcon: FeedActiveIcon },
        { name: 'GameRoomScreen', label: 'Game', Icon: GameRoomIcon, activeIcon: GameRoomActiveIcon },
        { name: 'FanPediaScreen', label: 'FanPedia', Icon: FanPidiaIcon, activeIcon: FanPidiaIcon },
    ];

    const fanPediaTabs = [
        { name: 'TeamPediaScreen', label: 'Team', Icon: TeamIcon },
        { name: 'UserPediaScreen', label: 'User', Icon: UserIcon },
    ];

    const handleBackPress = () => {
        navigation.navigate('HomeScreen');
    };

    return (
        <View style={[styles.container, { marginBottom: bottom }]}>
            <Animated.View style={[styles.sliderWrapper, animatedTabsStyle]}>

                {/* ---------- MAIN TABS ---------- */}
                <View style={styles.tabRow}>
                    {mainTabs.map((tab, index) => {
                        const isFocused = currentRoute === tab.name;

                        const onPress = () => {
                            navigation.navigate(tab.name);
                            if (tab.name === 'FanPediaScreen') {
                                navigation.navigate('TeamPediaScreen');
                            }
                        };

                        const Icon = isFocused ? tab.activeIcon : tab.Icon;

                        return (
                            <Pressable key={index} onPress={onPress} style={styles.tabItem}>
                                {isFocused && <View style={styles.bottomLine} />}
                                <Icon width={24} height={24} fill={themeColor.white} />
                                {isFocused && <Text style={styles.tabLabel}>{tab.label}</Text>}
                            </Pressable>
                        );
                    })}
                </View>

                {/* ---------- FANPEDIA TABS ---------- */}
                <View style={styles.tabRow}>
                    <Pressable onPress={handleBackPress} style={styles.fixedButton}>
                        <BackIcon width={24} height={24} />
                    </Pressable>

                    <Pressable
                        onPress={() => navigation.navigate('HomeScreen')}
                        style={styles.fixedButton}
                    >
                        <HomeActiveIcon width={24} height={24} />
                    </Pressable>

                    <View style={styles.divider} />

                    {fanPediaTabs.map((tab, index) => {
                        const isFocused = currentRoute === tab.name;

                        return (
                            <Pressable
                                key={index}
                                onPress={() => navigation.navigate(tab.name)}
                                style={styles.tabItem}
                            >
                                <tab.Icon width={24} height={24} />
                                {isFocused && <Text style={styles.tabLabel}>{tab.label}</Text>}
                                {isFocused && <View style={styles.bottomLine} />}
                            </Pressable>
                        );
                    })}
                </View>

            </Animated.View>
        </View>
    );
}

const createStyle = (theme: themeType) =>
    StyleSheet.create({
        container: {
            position: 'absolute',
            bottom: 0,
            width: width,
            backgroundColor: theme.secondery,
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            overflow: 'hidden',
        },

        sliderWrapper: {
            flexDirection: 'row',
            width: width * 2,
        },

        tabRow: {
            width: width,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 10,
            height: 60,
        },

        tabItem: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            height: 60,

        },

        tabLabel: {
            color: theme.white,
            fontSize: 12,
            marginTop: 4,
        },

        bottomLine: {
            position: 'absolute',
            top: 0,
            height: 3,
            width: '60%',
            backgroundColor: theme.white,
        },

        fixedButton: {
            width: 50,
            alignItems: 'center',
            justifyContent: 'center',
            height: 60,
        },

        divider: {
            width: 1,
            height: 40,
            backgroundColor: theme.white,
            opacity: 0.3,
        },
    });

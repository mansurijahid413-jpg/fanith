import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '../../../store';
import { themeType } from '../../../interface/theme.type';
import { width } from '../../../utils/helper.utils';
import { HomeIcon, FeedIcon, GameRoomIcon, FanPidiaIcon, TeamIcon, UserIcon, BackIcon, HomeActiveIcon, FeedActiveIcon, GameRoomActiveIcon } from '../../../assets/svg/MainSvg';

export default function CustomTabBar({ state, descriptors, navigation }: any) {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { bottom } = useSafeAreaInsets();

    const currentRoute = state?.routes[state?.index]?.name;

    const isFanPediaMode = currentRoute === 'TeamPediaScreen' || currentRoute === 'UserPediaScreen';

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

    if (isFanPediaMode) {
        return (
            <View style={[styles.container, { marginBottom: bottom }]}>
                <Pressable
                    onPress={handleBackPress}
                    style={styles.backButton}
                >
                    <BackIcon width={24} height={24} />
                </Pressable>

                <Pressable
                    onPress={() => {
                        navigation.navigate('HomeScreen');
                    }}
                    style={styles.homeButton}
                >
                    <HomeActiveIcon width={24} height={24} />
                </Pressable>

                {/* Divider */}
                <View style={styles.divider} />

                {fanPediaTabs.map((tab, index) => {
                    const isFocused = currentRoute === tab.name;
                    const onPress = () => {
                        navigation.navigate(tab.name);
                    };

                    const Icon = tab.Icon;

                    return (
                        <Pressable
                            key={index}
                            accessibilityRole="button"
                            accessibilityState={isFocused ? { selected: true } : {}}
                            onPress={onPress}
                            style={[styles.tabItems]}
                        >
                            <Icon width={24} height={24} />
                            {isFocused && <Text style={styles.tabLabel}>{tab.label}</Text>}
                            {isFocused && <View style={styles.bottomLine} />}
                        </Pressable>
                    );
                })}
            </View>
        );
    }

    return (
        <View style={[styles.container, { marginBottom: bottom }]}>
            {mainTabs.map((tab, index) => {
                const isFocused = currentRoute === tab.name;
                const onPress = () => {
                    navigation.navigate(tab.name);
                    if (tab.name === 'FanPediaScreen') {
                        navigation.navigate('TeamPediaScreen');
                    }
                };

                const Icon = tab.Icon;
                const ActiveIcon = tab.activeIcon;

                return (
                    <Pressable
                        key={index}
                        accessibilityRole="button"
                        accessibilityState={isFocused ? { selected: true } : {}}
                        onPress={onPress}
                        style={[styles.tabItems]}
                    >
                        {isFocused ? <ActiveIcon width={24} height={24} fill={themeColor.white} /> : <Icon width={24} height={24} fill={themeColor.white} />}
                        {isFocused && <Text style={styles.tabLabel}>{tab.label}</Text>}
                        {isFocused && <View style={styles.bottomLine} />}
                    </Pressable>
                );
            })}
        </View>
    );
}

const createStyle = (theme: themeType) =>
    StyleSheet.create({
        container: {
            position: 'absolute',
            bottom: 0,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: theme.secondery,
            borderTopRightRadius: 30,
            borderTopLeftRadius: 30,
            alignSelf: 'center',
            width: width,
            paddingHorizontal: 10,
        },
        tabFocused: {
        },
        tabLabel: {
            color: theme.white,
            fontSize: 12,
            marginTop: 4,
        },
        bottomLine: {
            height: 3,
            position: 'absolute',
            width: '60%',
            top: 0,
            borderColor: '#FFFFFF',
            backgroundColor: '#FFFFFF',
        },
        tabItems: {
            backgroundColor: 'transparent',
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            height: 60,
        },
        backButton: {
            backgroundColor: 'transparent',
            width: 50,
            alignItems: 'center',
            justifyContent: 'center',
            height: 60,
        },
        homeButton: {
            backgroundColor: 'transparent',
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

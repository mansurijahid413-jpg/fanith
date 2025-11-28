import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useMemo } from 'react';
import { GameRoomTopTabSvg } from '@/assets/svg/GameRoomComponentSvg';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';

interface GameRoomTabProps {
    tabs: string[];
    selectedTab: string;
    onSelectTab: (tab: string) => void;
}

const GameRoomTab = ({ tabs, selectedTab, onSelectTab }: GameRoomTabProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const selectedIndex = tabs.indexOf(selectedTab);

    const getOrderedTabs = () => {
        if (selectedIndex === -1) return tabs;

        const prevIndex = (selectedIndex - 1 + tabs.length) % tabs.length;
        const nextIndex = (selectedIndex + 1) % tabs.length;

        return [tabs[prevIndex], tabs[selectedIndex], tabs[nextIndex]];
    };

    const orderedTabs = getOrderedTabs();

    return (
        <View style={styles.container}>
            <View style={styles.svgContainer}>
                <GameRoomTopTabSvg width="100%" height="100%" preserveAspectRatio="none" stroke={themeColor.text} fill={themeColor.gameRoomTab} />
            </View>

            <View style={styles.centerBackgroundContainer}>
                <View style={styles.centerBackground} />
            </View>

            <View style={styles.tabsContainer}>
                {orderedTabs.map((tab, index) => {
                    const isCenter = index === 1;
                    return (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tabItem, isCenter ? styles.centerTabItem : styles.sideTabItem]}
                            onPress={() => onSelectTab(tab)}
                            activeOpacity={0.8}
                        >
                            <Text style={[
                                styles.tabText,
                                isCenter && styles.centerTabText
                            ]}>
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

export default GameRoomTab;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            width: '100%',
            height: 50, // Adjust based on SVG height (40) + padding
            justifyContent: 'center',
            alignItems: 'center',
            marginVertical: 10,
        },
        svgContainer: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1,
            alignItems: 'center',
            justifyContent: 'center',
        },
        centerBackgroundContainer: {
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 0,
        },
        centerBackground: {
            width: '45%',
            height: '100%',
            backgroundColor: themeColor.secondery,
            transform: [{ skewX: '-20deg' }]
        },
        tabsContainer: {
            flexDirection: 'row',
            width: '100%',
            height: '100%',
            zIndex: 2,
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 10,
        },
        tabItem: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
        },
        sideTabItem: {
            // opacity: 0.7,
        },
        centerTabItem: {
            flex: 1.5,
        },
        tabText: {
            color: themeColor.text,
            fontSize: 14,
            fontFamily: fontFamily.normalfont,
            textTransform: 'uppercase',
        },
        centerTabText: {
            color: themeColor.white,
            fontFamily: fontFamily.boldfont,
            fontSize: 16,
        },
    });

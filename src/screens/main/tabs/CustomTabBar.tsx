import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '../../../store';
import { themeType } from '../../../interface/theme.type';
import { width } from '../../../utils/helper.utils';

export default function CustomTabBar({ state, descriptors, navigation }: any) {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { bottom } = useSafeAreaInsets()

    const HomeTabData = [
        { id: 1, name: 'Home', width: 25, height: 25 },

    ];

    return (
        <View style={[styles.container, { marginBottom: bottom }]}>
            {state?.routes?.map((route: any, index: number) => {
                const { options } = descriptors[route.key];
                const isFocused = state?.index == index;
                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                    });
                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name);
                    }
                };

                //   const Icon = HomeTabData[index].Icon;

                return (
                    <Pressable
                        key={index}
                        accessibilityRole="button"
                        accessibilityState={isFocused ? { selected: true } : {}}
                        accessibilityLabel={options.tabBarAccessibilityLabel}
                        testID={options.tabBarTestID}
                        onPress={onPress}
                        style={[isFocused ? styles.tabFocused : null, styles.tabItems]}
                    >
                        {/* <Icon
                width={HomeTabData[index].width}
                height={HomeTabData[index].height}
              /> */}
                        <Text
                            style={[styles.tabLabel, { marginTop: index == 3 ? 8 : 0 }]}
                        >
                            {HomeTabData[index].name}
                        </Text>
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
            bottom: 5,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: theme.secondery,
            borderRadius: 20,
            alignSelf: 'center',
            width: width - 40,
        },
        tab: {
            width: 85,
            height: 85,
            borderRadius: 20,
            backgroundColor: '#673ab7',
            justifyContent: 'center',
            alignItems: 'center',
            marginHorizontal: 5,
        },
        tabFocused: {
            backgroundColor: '#5e35b1',
        },
        tabLabel: {
            color: theme.white,
            fontSize: 12,
        },
        bottomLine: {
            borderTopEndRadius: 8,
            borderTopStartRadius: 8,
            height: 8,
            position: 'absolute',
            width: '60%',
            bottom: 0,
            borderColor: '#FFFFFF',
            backgroundColor: '#FFFFFF',
        },
        tabItems: {
            backgroundColor: 'transparent',
            width: '25%',
            alignItems: 'center',
            justifyContent: 'center',
            height: 60,
        },
    });

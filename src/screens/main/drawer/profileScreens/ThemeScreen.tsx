import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { setThemeMode } from '@/store/ThemeSlice';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const ThemeScreen = () => {
    const { themeColor, isDarkTheme, themeMode } = useSelector(
        (state: RootState) => state.ThemeManager,
    );
    const dispatch = useDispatch();
    const systemScheme = useColorScheme();
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const options = [
        { label: 'Light', value: 'light' },
        { label: 'Dark', value: 'dark' },
        { label: 'System', value: 'system' },
    ];

    const handleSelect = (mode: 'light' | 'dark' | 'system') => {
        dispatch(setThemeMode({ mode, systemScheme }));
    };

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title="Theme" titleColor={themeColor.text} />
            <View style={styles.content}>
                {options.map(option => (
                    <TouchableOpacity
                        key={option.value}
                        style={styles.optionRow}
                        onPress={() => handleSelect(option.value as 'light' | 'dark' | 'system')}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.optionText}>{option.label}</Text>
                        <View style={[styles.radioOuter, themeMode === option.value && styles.radioActive]}>
                            {themeMode === option.value && <View style={styles.radioInner} />}
                        </View>
                    </TouchableOpacity>
                ))}
            </View>
        </SafeAreaWrapper>
    );
};

export default ThemeScreen;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        content: {
            paddingHorizontal: s(16),
            paddingTop: vs(20),
        },
        optionRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: vs(16),
            borderBottomWidth: 1,
            borderBottomColor: themeColor.lightBlack + '20',
        },
        optionText: {
            color: themeColor.text,
            fontSize: fontSizes.FONT16,
            fontFamily: fontFamily.mediumfont,
        },
        radioOuter: {
            width: s(20),
            height: vs(20),
            borderRadius: s(10),
            borderWidth: 2,
            borderColor: themeColor.lightBlack,
            alignItems: 'center',
            justifyContent: 'center',
        },
        radioActive: {
            borderColor: themeColor.secondery,
        },
        radioInner: {
            width: s(10),
            height: vs(10),
            borderRadius: s(5),
            backgroundColor: themeColor.secondery,
        },
    });

import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native'
import React, { useMemo } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes } from '@/utils/helper.utils';

const SearchScreen = () => {

    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title="Search" titleColor={themeColor.text} />

            <View style={styles.contentContainer}>
                <View style={styles.searchBarContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your text here"
                        placeholderTextColor={themeColor.lightBlack}
                        autoFocus={true}
                    />
                    <TouchableOpacity style={styles.searchButton}>
                        <SearchIcon width={24} height={24} fill={themeColor.text} />
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaWrapper>
    )
}

export default SearchScreen

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        contentContainer: {
            padding: 16,
        },
        searchBarContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primary,
            borderWidth: 1,
            borderColor: themeColor.gray,
            borderRadius: 25,
            paddingHorizontal: 16,
            height: 45,
        },
        input: {
            flex: 1,
            fontFamily: fontFamily.normalfont,
            fontSize: fontSizes.FONT16,
            color: themeColor.text,
            height: '100%',
        },
        searchButton: {
            marginLeft: 8,
        },
    })
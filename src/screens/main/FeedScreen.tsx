import { StyleSheet, Text, View } from 'react-native';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import MainHeader from '@/components/headers/MainHeader';
import FeedHeaderComponent from '@/components/layout/feedComponent/FeedHeaderComponent';
import ScoreMarquee from '@/components/layout/feedComponent/ScoreMarquee';
import { navigate } from '@/utils/navigation.utils';

const FeedScreen = () => {

    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [score, setScore] = useState(
        'IND 165/5 (18.2) | AUS 160/7 (20) | Target 180 • WICKET! Warner Out (Bumrah) '
    );
    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <MainHeader
                onSearchPress={() => console.log('Search pressed')}
                onNotificationPress={() => console.log('Notification pressed')}
                showLeft={false}
                title="My Feed"
            />
            <ScoreMarquee scoreText={score} onPressGameRoom={() => navigate('LiveChat')} />;
            <FeedHeaderComponent />
        </SafeAreaWrapper>
    );
}
export default FeedScreen

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: themeColor.backgroundColor,
            justifyContent: 'center',
            alignItems: 'center',
        },
        text: {
            color: themeColor.white,
            fontSize: 20,
        },
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
            rowGap: 10,
            paddingHorizontal: 15

        },
    });

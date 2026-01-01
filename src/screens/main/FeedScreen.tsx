import { FlatList, LayoutChangeEvent, Platform, StyleSheet, Text, View } from 'react-native';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import MainHeader from '@/components/headers/MainHeader';
import FeedHeaderComponent from '@/components/layout/feedComponent/FeedHeaderComponent';
import ScoreMarquee from '@/components/layout/feedComponent/ScoreMarquee';
import { navigate } from '@/utils/navigation.utils';
import { feedData } from '@/utils/content.utils';
import FeedPostComponent, { getFeedListProps } from '@/components/layout/feedComponent/FeedPostComponent';
import { useGetFeedQuery } from '@/service/rtkQuery/endpoints/feedUploadEndpoints';

const FeedScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const insets = useSafeAreaInsets();

    const [score, setScore] = useState(
        'IND 165/5 (18.2) | AUS 160/7 (20) | Target 180 • WICKET! Warner Out (Bumrah) '
    );
    const [availableHeight, setAvailableHeight] = useState(0);
    const [selectedPostType, setSelectedPostType] = useState<string | undefined>(undefined);

    const { data: feedDataApi, isLoading, isFetching } = useGetFeedQuery({
        postType: selectedPostType
    });

    const handleCategoryChange = (category: { id: string; label: string }) => {
        if (category.label === 'All') {
            setSelectedPostType(undefined);
        } else if (category.label === 'Memes') {
            setSelectedPostType('MEME');
        } else if (category.label === 'Polls') {
            setSelectedPostType('POLL');
        } else {
            // Handle other categories if necessary
            setSelectedPostType(undefined);
        }
    };

    const onLayout = (e: LayoutChangeEvent) => {
        setAvailableHeight(e.nativeEvent.layout.height);
    };

    const cardHeight = useMemo(() => {
        if (!availableHeight) return 0;
        return availableHeight - (insets.bottom + (Platform.OS === 'ios' ? 60 + 10 : 0));
    }, [availableHeight, insets.bottom]);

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
            <ScoreMarquee scoreText={score} onPressGameRoom={() => navigate('LiveChat')} />

            <FeedHeaderComponent onCategoryChange={handleCategoryChange} />

            <View style={{ flex: 1 }} onLayout={onLayout}>
                {availableHeight > 0 && (
                    <FlatList
                        data={feedDataApi?.data || []}
                        keyExtractor={(item) => item.id}
                        horizontal
                        renderItem={({ item }) => (
                            <FeedPostComponent
                                item={item as any}
                                cardHeight={cardHeight - 60}
                            />
                        )}
                        contentContainerStyle={styles.feedListContent}
                        {...getFeedListProps()}
                        refreshing={isFetching}
                        onRefresh={() => { }} // Add refetch logic if needed
                    />
                )}
                {isLoading && (
                    <View style={StyleSheet.absoluteFillObject}>
                        {/* You might want a better loader here */}
                        <Text style={{ color: themeColor.text, alignSelf: 'center', marginTop: 20 }}>Loading Feed...</Text>
                    </View>
                )}
            </View>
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
        },
        feedListContent: {
            paddingBottom: 20,
            alignItems: 'flex-start',
        }
    });

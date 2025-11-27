import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';
import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { useSelector } from 'react-redux';
import HomeFeedCard, { FeedItem } from './HomeFeedCard';
import { hotFeedData } from '@/utils/content.utils';

const HotFeedComponent = () => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>What’s Hot In The Feed</Text>
            <View style={{ alignItems: 'center' }}>
                <Carousel
                    loop
                    width={width}
                    style={{ width: width - 20 }}
                    height={220}
                    autoPlay={false}
                    data={hotFeedData}
                    scrollAnimationDuration={1000}
                    renderItem={({ item }: { item: FeedItem }) => (
                        <HomeFeedCard
                            item={item}
                            onPress={() => console.log('Feed item pressed:', item.id)}
                        />
                    )}
                    mode="parallax"
                    modeConfig={{
                        parallaxScrollingScale: 0.9,
                        parallaxScrollingOffset: 60,
                    }}
                />
            </View>
        </View>
    );
};

export default HotFeedComponent;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            marginVertical: 5,
            width: width
        },
        title: {
            fontSize: 18,
            fontFamily: fontFamily.boldfont,
            color: themeColor.text,
            marginBottom: 5,
            paddingHorizontal: 20,
        },
    });

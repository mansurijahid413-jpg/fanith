import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';
import React, { useMemo, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSelector } from 'react-redux';
import HomeFeedCard from './HomeFeedCard';
import HotFeedSkeleton from '../../skelotens/HotFeedSkeleton';
import { navigate } from '@/utils/navigation.utils';

const HotFeedComponent = ({
  data,
  isLoading,
  isFetching,
  refetch
}: {
  data: any[];
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => void;
}) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const ref = useRef<ICarouselInstance>(null);

  if (isLoading && (!data || data.length === 0)) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>What’s Hot In The Feed</Text>
        <HotFeedSkeleton />
      </View>
    );
  }

  if (!data || data.length === 0) {
    return null;
  }
  console.log("data---->", data);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What’s Hot In The Feed</Text>
      <View style={{ alignItems: 'center' }}>
        <Carousel
          loop
          width={width}
          height={150}
          autoPlay
          autoPlayInterval={2500}
          data={data}
          ref={ref}
          scrollAnimationDuration={1000}
          renderItem={({ item }) => (
            <HomeFeedCard item={item} onPress={() => navigate('PostDetailScreen', { postId: item.id })} />
          )}
          mode="parallax"
          modeConfig={{
            parallaxScrollingScale: 0.9,
            parallaxScrollingOffset: 110,
            parallaxAdjacentItemScale: 0.6,
          }}
          vertical={false}
          onConfigurePanGesture={g => {
            'worklet';
            g.activeOffsetY([-999999, 999999]);
            g.activeOffsetX([-20, 20]);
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
      width: width,
    },
    title: {
      fontSize: 18,
      fontFamily: fontFamily.boldfont,
      color: themeColor.text,
      marginBottom: 5,
      paddingHorizontal: 20,
    },
  });

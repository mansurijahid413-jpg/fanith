import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';

import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSelector } from 'react-redux';
import HomeFeedCard from './HomeFeedCard';
import HotFeedSkeleton from '../../skelotens/HotFeedSkeleton';
import { navigate } from '@/utils/navigation.utils';
import { InfoIcon } from '@/assets/svg/MainSvg';
import Tooltip from 'react-native-walkthrough-tooltip';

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
  const [showTooltip, setShowTooltip] = useState(false);

  if (isLoading && (!data || data.length === 0)) {
    return (
      <View style={styles.container}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: s(5), paddingHorizontal: s(20) }}>
          <Text style={[styles.title, { paddingHorizontal: 0 }]}>Fanboard Spotlight</Text>
          <Tooltip
            isVisible={showTooltip}
            content={
              <View>
                <Text style={styles.tooltipText}>
                  Most talked-about posts from fans like you. The more reactions and comments a post gets, the higher it trends here. Post something in the feed — yours could be next.{' '}
                  {/* <Text style={styles.watchVideoText}>Watch Video</Text> */}
                </Text>
              </View>
            }
            placement="bottom"
            onClose={() => setShowTooltip(false)}
            backgroundColor="transparent"
            contentStyle={styles.tooltipContent}
          >
            <TouchableOpacity onPress={() => setShowTooltip(true)} style={{ marginTop: vs(2) }}>
              <InfoIcon />
            </TouchableOpacity>
          </Tooltip>
        </View>
        <HotFeedSkeleton />
      </View>
    );
  }

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: s(5), paddingHorizontal: s(20) }}>
        <Text style={[styles.title, { paddingHorizontal: 0 }]}>Fanboard Spotlight</Text>
        <Tooltip
          isVisible={showTooltip}
          content={
            <View>
              <Text style={styles.tooltipText}>
                Most talked-about posts from fans like you. The more reactions and comments a post gets, the higher it trends here. Post something in the feed — yours could be next.{' '}
                {/* <Text style={styles.watchVideoText}>Watch Video</Text> */}
              </Text>
            </View>
          }
          placement="bottom"
          onClose={() => setShowTooltip(false)}
          backgroundColor="transparent"
          contentStyle={styles.tooltipContent}
        >
          <TouchableOpacity onPress={() => setShowTooltip(true)} hitSlop={20} style={{ marginTop: vs(2) }}>
            <InfoIcon />
          </TouchableOpacity>
        </Tooltip>
      </View>
      <View style={{ alignItems: 'center' }}>
        <Carousel
          loop
          width={SCREEN_WIDTH}
          height={150}
          autoPlay
          autoPlayInterval={2500}
          data={data}
          ref={ref}
          scrollAnimationDuration={1000}
          renderItem={({ item }) => (
            <HomeFeedCard item={item} onPress={() => navigate('PostDetailScreen', { postId: item.id, isHome: true })} />
          )}
          mode="parallax"
          modeConfig={{
            parallaxScrollingScale: 0.89,
            parallaxScrollingOffset: ms(90),
            // parallaxAdjacentItemScale: 0.,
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
      marginTop: vs(10),
      width: SCREEN_WIDTH,
    },
    title: {
      fontSize: ms(16),
      fontFamily: fontFamily.semifont,
      color: themeColor.text,
      marginBottom: vs(5),
      paddingHorizontal: s(20),
    },
    tooltipContent: {
      backgroundColor: '#1c1c1ede',
      padding: ms(12),
      width: ms(250),
      borderWidth: 1,
      borderColor: themeColor.gray,
      borderRadius: 10
    },
    tooltipText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(12),
      lineHeight: ms(18),
    },
    watchVideoText: {
      color: themeColor.secondery,
      fontFamily: fontFamily.mediumfont,
      textDecorationLine: 'underline',
    },
  });

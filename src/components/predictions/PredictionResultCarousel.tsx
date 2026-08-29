import PredictionResultCard from '@/components/predictions/PredictionResultCard';
import type { themeType } from '@/interface/theme.type';
import type { MatchPredictionResultSet } from '@/service/rtkQuery/types/matchPrediction.type';
import { getResultExpiryCountdown } from '@/utils/matchPrediction.utils';
import { SCREEN_WIDTH } from '@/utils/responsive.utils';
import React, { useEffect, useMemo, useRef } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type PredictionResultCarouselProps = {
  predictionResults: MatchPredictionResultSet[];
  selectedSetId: string | null;
  now: number;
  onSelectResult: (setId: string) => void;
  onShare: (predictionResult: MatchPredictionResultSet) => void;
  themeColor: themeType;
};

const MULTI_CARD_WIDTH = Math.min(Math.round(SCREEN_WIDTH * 0.88), 380);
const SINGLE_CARD_WIDTH = Math.min(SCREEN_WIDTH - 24, 420);
const CARD_GAP = 12;

const PredictionResultCarousel = ({
  predictionResults,
  selectedSetId,
  now,
  onSelectResult,
  onShare,
  themeColor,
}: PredictionResultCarouselProps) => {
  const listRef = useRef<FlatList<MatchPredictionResultSet>>(null);
  const hasMultipleResults = predictionResults.length > 1;
  const cardWidth = hasMultipleResults ? MULTI_CARD_WIDTH : SINGLE_CARD_WIDTH;
  const snapInterval = cardWidth + CARD_GAP;
  const sideInset = Math.max(
    (SCREEN_WIDTH - cardWidth) / 2,
    hasMultipleResults ? 16 : 12,
  );
  const styles = useMemo(
    () => createStyles(themeColor, cardWidth, sideInset),
    [cardWidth, sideInset, themeColor],
  );
  const selectedIndex = predictionResults.findIndex(
    result => result.setId === selectedSetId,
  );
  const activeIndex = selectedIndex < 0 ? 0 : selectedIndex;
  const isPreviousDisabled = activeIndex === 0;
  const isNextDisabled = activeIndex === predictionResults.length - 1;

  useEffect(() => {
    const resultIndex = predictionResults.findIndex(
      result => result.setId === selectedSetId,
    );

    if (resultIndex >= 0) {
      listRef.current?.scrollToOffset({
        offset: resultIndex * snapInterval,
        animated: true,
      });
    }
  }, [predictionResults, selectedSetId, snapInterval]);

  const handleMomentumEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / snapInterval);
    const result = predictionResults[index];
    if (result && result.setId !== selectedSetId) {
      onSelectResult(result.setId);
    }
  };

  const handleNavigate = (direction: -1 | 1) => {
    const nextIndex = Math.min(
      Math.max(activeIndex + direction, 0),
      predictionResults.length - 1,
    );
    const nextResult = predictionResults[nextIndex];

    if (nextResult && nextResult.setId !== selectedSetId) {
      onSelectResult(nextResult.setId);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={predictionResults}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.setId}
        contentContainerStyle={styles.content}
        snapToInterval={snapInterval}
        decelerationRate="fast"
        disableIntervalMomentum
        onMomentumScrollEnd={handleMomentumEnd}
        removeClippedSubviews={false}
        getItemLayout={(_data, index) => ({
          length: snapInterval,
          offset: snapInterval * index,
          index,
        })}
        renderItem={({ item }) => (
          <View style={styles.cardItem}>
            <PredictionResultCard
              predictionResult={item}
              expiryCountdown={getResultExpiryCountdown(item.settledAt, now)}
              isSharing={false}
              onShare={() => onShare(item)}
              themeColor={themeColor}
            />
          </View>
        )}
      />
      {hasMultipleResults ? (
        <>
          <TouchableOpacity
            onPress={() => handleNavigate(-1)}
            style={[
              styles.arrow,
              styles.leftArrow,
              isPreviousDisabled && styles.arrowDisabled,
            ]}
            disabled={isPreviousDisabled}
            accessibilityRole="button"
            accessibilityLabel="Previous prediction result"
            accessibilityState={{ disabled: isPreviousDisabled }}
          >
            <Text style={styles.arrowText}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleNavigate(1)}
            style={[
              styles.arrow,
              styles.rightArrow,
              isNextDisabled && styles.arrowDisabled,
            ]}
            disabled={isNextDisabled}
            accessibilityRole="button"
            accessibilityLabel="Next prediction result"
            accessibilityState={{ disabled: isNextDisabled }}
          >
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>
        </>
      ) : null}
    </View>
  );
};

export default PredictionResultCarousel;

const createStyles = (
  theme: themeType,
  cardWidth: number,
  sideInset: number,
) =>
  StyleSheet.create({
    container: {
      marginHorizontal: -24,
      position: 'relative',
    },
    content: {
      columnGap: CARD_GAP,
      paddingHorizontal: sideInset,
      paddingVertical: 8,
    },
    cardItem: {
      width: cardWidth,
    },
    arrow: {
      position: 'absolute',
      top: 14,
      bottom: 14,
      width: sideInset,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 4,
    },
    leftArrow: {
      left: 0,
    },
    rightArrow: {
      right: 0,
    },
    arrowDisabled: {
      opacity: 0.28,
    },
    arrowText: {
      color: theme.white,
      fontSize: 42,
      lineHeight: 42,
      includeFontPadding: false,
    },
  });

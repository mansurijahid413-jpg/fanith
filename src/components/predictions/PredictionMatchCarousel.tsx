import type { themeType } from '@/interface/theme.type';
import {
  CalendarIcon,
  TimerIcon,
  VSIcon,
} from '@/assets/svg/GameRoomComponentSvg';
import { LockIcon } from '@/assets/svg/AuthSvg';
import NeonBorder from '@/components/common/NeonBorder';
import type { PredictionMatchSummary } from '@/service/rtkQuery/types/matchPrediction.type';
import { ms, SCREEN_WIDTH } from '@/utils/responsive.utils';
import React, { useEffect, useMemo, useRef } from 'react';
import {
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';

type PredictionMatchCarouselProps = {
  predictionSets: PredictionMatchSummary[];
  selectedSetId: string | null;
  onSelectSet: (setId: string) => void;
  themeColor: themeType;
  statusOverlayLabel?: string;
};

const CAROUSEL_WIDTH = Math.min(SCREEN_WIDTH, 420);
const MULTI_CARD_WIDTH = Math.round(CAROUSEL_WIDTH * 0.7);
const SINGLE_CARD_WIDTH = CAROUSEL_WIDTH - 48;
const CARD_HEIGHT = 156;
const CARD_GAP = 12;

const TeamMark = ({ logo, fallback }: { logo?: string | null; fallback: string }) =>
  logo ? (
    <Image source={{ uri: logo }} style={styles.teamLogo} resizeMode="contain" />
  ) : (
    <View style={styles.teamFallback}>
      <Text style={styles.teamFallbackText}>{fallback.slice(0, 3)}</Text>
    </View>
  );

const getMatchSchedule = (dateTime: string) => {
  const scheduledAt = new Date(dateTime);
  if (Number.isNaN(scheduledAt.getTime())) {
    return { date: 'Date to be confirmed', time: null };
  }

  return {
    date: scheduledAt.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    }),
    time: scheduledAt.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    }),
  };
};

const PredictionMatchCarousel = ({
  predictionSets,
  selectedSetId,
  onSelectSet,
  themeColor,
  statusOverlayLabel,
}: PredictionMatchCarouselProps) => {
  const listRef = useRef<FlatList<PredictionMatchSummary>>(null);
  const hasMultipleSets = predictionSets.length > 1;
  const cardWidth = hasMultipleSets ? MULTI_CARD_WIDTH : SINGLE_CARD_WIDTH;
  const snapInterval = cardWidth + CARD_GAP;
  const sideInset = Math.max(
    (CAROUSEL_WIDTH - cardWidth) / 2,
    hasMultipleSets ? 16 : 24,
  );
  const styles = useMemo(
    () => createStyles(themeColor, cardWidth, sideInset),
    [cardWidth, sideInset, themeColor],
  );
  const selectedIndex = predictionSets.findIndex(
    item => item.setId === selectedSetId,
  );
  const activeIndex = selectedIndex < 0 ? 0 : selectedIndex;
  const isPreviousDisabled = activeIndex === 0;
  const isNextDisabled = activeIndex === predictionSets.length - 1;

  useEffect(() => {
    const targetIndex = predictionSets.findIndex(
      item => item.setId === selectedSetId,
    );
    if (targetIndex >= 0) {
      listRef.current?.scrollToOffset({
        offset: targetIndex * snapInterval,
        animated: true,
      });
    }
  }, [predictionSets, selectedSetId, snapInterval]);

  const handleMomentumEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(
      event.nativeEvent.contentOffset.x / snapInterval,
    );
    const predictionSet = predictionSets[index];
    if (predictionSet && predictionSet.setId !== selectedSetId) {
      onSelectSet(predictionSet.setId);
    }
  };

  const handleNavigate = (direction: -1 | 1) => {
    const nextIndex = Math.min(
      Math.max(activeIndex + direction, 0),
      predictionSets.length - 1,
    );
    const nextSet = predictionSets[nextIndex];

    if (nextSet && nextSet.setId !== selectedSetId) {
      onSelectSet(nextSet.setId);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={predictionSets}
        horizontal
        scrollEnabled={hasMultipleSets}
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
        renderItem={({ item }) => {
          const isSelected = item.setId === selectedSetId;
          const homeName = item.homeTeamShortCode || item.homeTeamName || 'Home';
          const awayName = item.awayTeamShortCode || item.awayTeamName || 'Away';
          const schedule = getMatchSchedule(item.scheduledStartTime);

          return (
            <View style={styles.cardShell}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onSelectSet(item.setId)}
                style={styles.card}
                accessibilityRole="button"
                accessibilityLabel={`${homeName} versus ${awayName}`}
                accessibilityState={{ selected: isSelected }}
              >
                <View style={styles.teamsRow}>
                  <View style={styles.team}>
                    <TeamMark logo={item.homeTeamLogo} fallback={homeName} />
                    <Text style={styles.teamName} numberOfLines={1}>
                      {homeName}
                    </Text>
                  </View>
                  <VSIcon width={50} height={50} fill={themeColor.text} />
                  <View style={styles.team}>
                    <TeamMark logo={item.awayTeamLogo} fallback={awayName} />
                    <Text style={styles.teamName} numberOfLines={1}>
                      {awayName}
                    </Text>
                  </View>
                </View>
                <View style={styles.scheduleRow}>
                  <CalendarIcon width={18} height={18} />
                  <Text style={styles.date}>{schedule.date}</Text>
                  {schedule.time ? (
                    <>
                      <TimerIcon width={18} height={18} fill={themeColor.text} />
                      <Text style={styles.date}>{schedule.time}</Text>
                    </>
                  ) : null}
                </View>
                {statusOverlayLabel ? (
                  <View style={styles.statusOverlay} pointerEvents="none">
                    <LockIcon width={34} height={34} fill={themeColor.text} />
                    <Text style={styles.statusOverlayLabel}>
                      {statusOverlayLabel}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
              {isSelected ? <NeonBorder /> : null}
            </View>
          );
        }}
      />
      {hasMultipleSets ? (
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
            accessibilityLabel="Previous prediction match"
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
            accessibilityLabel="Next prediction match"
            accessibilityState={{ disabled: isNextDisabled }}
          >
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>
        </>
      ) : null}
    </View>
  );
};

export default PredictionMatchCarousel;

const styles = StyleSheet.create({
  teamLogo: {
    width: 56,
    height: 56,
  },
  teamFallback: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2E3138',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamFallbackText: {
    color: '#FFFFFF',
    fontFamily: fontFamily.semifont,
    fontSize: 11,
    includeFontPadding: false,
  },
});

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
      paddingVertical: 10,
      paddingHorizontal: sideInset,
    },
    cardShell: {
      width: cardWidth,
      minHeight: CARD_HEIGHT,
      position: 'relative',
      overflow: 'visible',
    },
    card: {
      width: '100%',
      minHeight: CARD_HEIGHT,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.borderColor,
      backgroundColor: theme.cardBg,
      justifyContent: 'flex-end',
    },
    teamsRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    team: {
      flex: 1,
      alignItems: 'center',
      rowGap: 6,
    },
    teamName: {
      maxWidth: 90,
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 13,
      includeFontPadding: false,
    },
    scheduleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      columnGap: 6,
      marginTop: 8,
    },
    statusOverlay: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
      rowGap: 10,
      borderRadius: 16,
      backgroundColor: theme.primary,
      opacity: 0.88,
    },
    statusOverlayLabel: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
      lineHeight: ms(22),
      textAlign: 'center',
      includeFontPadding: false,
    },
    arrow: {
      position: 'absolute',
      top: 10,
      bottom: 10,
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
    date: {
      color: theme.extraLightText,
      fontFamily: fontFamily.mediumfont,
      fontSize: 12,
      textAlign: 'center',
      includeFontPadding: false,
    },
  });

import { RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';
import type { themeType } from '@/interface/theme.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSelector } from 'react-redux';
import HotFeedSkeleton from '../../skelotens/HotFeedSkeleton';
import HomeFeedCard, { type SpotlightPost } from './HomeFeedCard';

interface HotFeedComponentProps {
  data: SpotlightPost[];
  sport?: string;
  isLoading: boolean;
  onViewAll: () => void;
  onGuestAction: () => void;
  onReactionChange: () => Promise<unknown>;
}

const GUTTER = 12;
const CARD_GAP = 10;

const HotFeedComponent = ({ data, sport, isLoading, onViewAll, onGuestAction, onReactionChange }: HotFeedComponentProps) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const { width } = useWindowDimensions();
  const cardWidth = width - GUTTER * 2 - (data.length > 1 ? CARD_GAP : 0);
  const sportLabel = (sport || data[0]?.sport)?.trim().toUpperCase();
  const accentColor = styles.viewAllLabel.color;

  if (!isLoading && data.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.title}>Today’s Shouts</Text>
          <Text style={styles.subtitle}>
            {sportLabel ? `${sportLabel} · COMMUNITY SPOTLIGHT` : 'COMMUNITY SPOTLIGHT'}
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="View all trending shouts"
          style={styles.viewAll}
          onPress={onViewAll}
        >
          <Text style={styles.viewAllLabel}>View All</Text>
          <RIghtArrowIcon fill={accentColor} />
        </TouchableOpacity>
      </View>
      {data.length === 0 ? (
        <HotFeedSkeleton width={cardWidth} />
      ) : (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardWidth + CARD_GAP}
          decelerationRate="fast"
          scrollEnabled={data.length > 1}
          contentContainerStyle={styles.cards}
        >
          {data.map(item => (
            <HomeFeedCard
              key={item.id}
              item={item}
              width={cardWidth}
              onPress={() => navigate('PostDetailScreen', { postId: item.id, isHome: true })}
              onGuestAction={onGuestAction}
              onReactionChange={onReactionChange}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default HotFeedComponent;

const createStyles = (themeColor: themeType, isDarkTheme: boolean) =>
  StyleSheet.create({
    container: {
      marginTop: 18,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      marginHorizontal: GUTTER,
      marginBottom: 8,
    },
    heading: {
      flex: 1,
    },
    title: {
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontSize: 21,
    },
    subtitle: {
      color: themeColor.lightBlack,
      fontFamily: fontFamily.boldfont,
      fontSize: 11,
      marginTop: 1,
    },
    viewAll: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginTop: -6,
    },
    viewAllLabel: {
      color: isDarkTheme ? '#E76B6B' : themeColor.secondery,
      fontFamily: fontFamily.boldfont,
      fontSize: 14,
    },
    cards: {
      alignItems: 'flex-start',
      columnGap: CARD_GAP,
      paddingHorizontal: GUTTER,
    },
  });

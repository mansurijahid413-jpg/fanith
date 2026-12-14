import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';

import type { RootState } from '@/store';
import { s, vs } from '@/utils/responsive.utils';

const GameRoomSkeleton = ({ isUpcoming }: { isUpcoming: boolean }) => {
  const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      accessibilityLabel="Loading matches"
    >
      <SkeletonPlaceholder
        backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
        highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
      >
        <View style={styles.cards}>
          {[0, 1, 2].map(index => (
            <View key={index} style={styles.card}>
              <View style={styles.matchup}>
                <View style={styles.team}>
                  <View style={styles.logo} />
                  {!isUpcoming && <View style={styles.score} />}
                </View>
                <View style={styles.versus} />
                <View style={[styles.team, styles.awayTeam]}>
                  <View style={styles.logo} />
                  {!isUpcoming && <View style={styles.score} />}
                </View>
              </View>
              <View style={styles.detail} />
              <View style={styles.button} />
            </View>
          ))}
        </View>
      </SkeletonPlaceholder>
    </ScrollView>
  );
};

export default GameRoomSkeleton;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingHorizontal: s(12),
    paddingTop: s(8),
    paddingBottom: vs(60),
  },
  cards: {
    rowGap: s(9),
  },
  card: {
    minHeight: s(188),
    paddingHorizontal: s(23),
    paddingVertical: s(19),
    justifyContent: 'center',
    alignItems: 'center',
    rowGap: s(13),
  },
  matchup: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    columnGap: s(7),
  },
  team: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: s(5),
  },
  awayTeam: {
    flexDirection: 'row-reverse',
  },
  logo: {
    width: s(48),
    height: s(46),
    borderRadius: s(6),
  },
  score: {
    flex: 1,
    height: s(15),
    borderRadius: s(3),
  },
  versus: {
    width: s(35),
    height: s(36),
    borderRadius: s(5),
  },
  detail: {
    width: '42%',
    height: s(9),
    borderRadius: s(3),
  },
  button: {
    width: '65%',
    height: s(34),
    borderRadius: s(8),
  },
});

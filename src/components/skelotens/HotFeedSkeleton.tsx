import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store';

const HotFeedSkeleton = ({ width }: { width: number }) => {
  const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

  return (
    <View style={styles.container}>
      <SkeletonPlaceholder
        backgroundColor={isDarkTheme ? '#24272B' : '#E1E9EE'}
        highlightColor={isDarkTheme ? '#30343B' : '#F2F8FC'}
      >
        <View style={[styles.card, { width }]}>
          <View style={styles.row}>
            <View style={styles.avatar} />
            <View style={styles.byline} />
          </View>
          <View style={styles.caption} />
          <View style={[styles.row, styles.footer]}>
            {[44, 44, 44, 20].map((size, index) => (
              <View key={index} style={[styles.metric, { width: size }]} />
            ))}
          </View>
        </View>
      </SkeletonPlaceholder>
    </View>
  );
};

export default HotFeedSkeleton;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  card: {
    padding: 11,
    gap: 9,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  byline: {
    width: '52%',
    height: 12,
    borderRadius: 4,
  },
  caption: {
    width: '69%',
    height: 14,
    borderRadius: 4,
  },
  footer: {
    height: 38,
    justifyContent: 'space-between',
  },
  metric: {
    height: 16,
    borderRadius: 4,
  },
});

import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const { width } = Dimensions.get('window');
const SIZE = width * 0.95;

const FanPointsGaugeSkeleton = () => {
  const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

  return (
    <View style={styles.container}>
      <SkeletonPlaceholder
        backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
        highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
      >
        {/* <View style={styles.header}>
          <View style={styles.title} />
          <View style={styles.points} />
        </View> */}

        {/* Half gauge placeholder */}
        <View style={styles.gaugeWrap}>
          <View style={styles.gauge} />
        </View>
      </SkeletonPlaceholder>
    </View>
  );
};

export default FanPointsGaugeSkeleton;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    top: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    width: 110,
    height: 12,
    borderRadius: 6,
    marginBottom: 12,
  },
  points: {
    width: 180,
    height: 34,
    borderRadius: 10,
  },
  gaugeWrap: {
    width: SIZE,
    height: SIZE / 2 + 20,
    overflow: 'hidden',
    borderTopLeftRadius: SIZE / 2,
    borderTopRightRadius: SIZE / 2,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  gauge: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
  },
});


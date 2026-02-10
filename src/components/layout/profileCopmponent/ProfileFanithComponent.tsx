import { StyleSheet, Text, View, ScrollView } from 'react-native';
import React, { useMemo, useCallback } from 'react';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';
import { PieChart } from 'react-native-gifted-charts';
import { fontSizes } from '@/utils/helper.utils';
import { fanithPointsData } from '@/utils/content.utils';
import PointsCategoryRow from './PointsCategoryRow';
import { navigate } from '@/utils/navigation.utils';
import { useGetPointsBreakdownQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import FanPointsGauge from './FanPointsGauge';
import { skipToken } from '@reduxjs/toolkit/query/react';
import FanPointsGaugeSkeleton from '@/components/skelotens/FanPointsGaugeSkeleton';

interface ProfileFanithComponentProps {
  userId?: string;
}

const ProfileFanithComponent = ({ userId }: ProfileFanithComponentProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { data: pointsBreakdown, isLoading, isFetching, isUninitialized } =
    useGetPointsBreakdownQuery(userId ? userId : skipToken);
  const apiData = pointsBreakdown?.data;

  console.log("pointsBreakdown", apiData);




  const pieData = useMemo(() => {
    if (!apiData?.categoryPoints) return [];

    return apiData.categoryPoints.map((item: any, index: number) => ({
      value: item.lifetimePoints,
      color:
        item.category === 'GAME_ROOM'
          ? '#4CAF50'
          : item.category === 'STREAKS'
            ? '#FF9800'
            : item.category === 'GENERAL_FEED'
              ? '#2196F3'
              : '#9C27B0',
      gradientCenterColor: '#fff',
      focused: index === 0,
    }));
  }, [apiData]);


  const handleCategoryPress = useCallback((category: string | undefined, navigation: string) => {
    navigate(navigation as any, { category, userId });
  }, [userId]);

  const onSegmentPress = useCallback((category: string) => {
    handleCategoryPress(category, 'ProfileEngagement');
  }, [handleCategoryPress]);

  const sortedCategoryPoints = useMemo(() => {
    if (!apiData?.categoryPoints || !Array.isArray(apiData.categoryPoints)) return [];
    return [...apiData.categoryPoints].sort(
      (a: any, b: any) => (a.lifetimePoints || 0) - (b.lifetimePoints || 0),
    );
  }, [apiData?.categoryPoints]);

  return (
    <View style={{
      flexGrow: 1,
      height: '60%',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {/* {(isUninitialized || isLoading || isFetching || !apiData) && (
        <FanPointsGaugeSkeleton />
      )} */}
      {/* <View style={styles.chartContainer}>
        <PieChart
          data={pieData}
          donut
          radius={75}
          innerRadius={60}
          innerCircleColor={themeColor.primary}
          centerLabelComponent={() => (
            <View style={styles.centerLabel}>
              <Text style={styles.centerLabelTitle}>Total</Text>
              <Text style={styles.centerLabelValue}>
                {apiData?.totalLifetimePoints ?? 0}
              </Text>
              <Text style={styles.centerLabelSubtitle}>Points</Text>
            </View>
          )}
        />
      </View> */}

      {/* <View style={styles.categoriesContainer}>
        {apiData?.categoryPoints?.map((item: any) => (
          <PointsCategoryRow
            key={item.category}
            item={item}
            onPress={() =>
              handleCategoryPress(item.category, 'ProfileEngagement')
            }
          />
        ))}
      </View> */}
      {!isLoading && !isFetching && apiData?.totalLifetimePoints && sortedCategoryPoints.length > 0 && (
        <FanPointsGauge
          totalLifetimePoints={apiData.totalLifetimePoints}
          categoryPoints={sortedCategoryPoints}
          onSegmentPress={onSegmentPress}
        />
      )}
    </View>
  );
};

export default ProfileFanithComponent;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    chartContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 32,
      paddingVertical: 20,
    },
    centerLabel: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerLabelTitle: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: '400',
      marginBottom: 4,
    },
    centerLabelValue: {
      color: themeColor.text,
      fontSize: fontSizes.FONT30,
      fontWeight: '700',
      lineHeight: 38,
    },
    centerLabelSubtitle: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: '400',
      marginTop: 4,
    },
    categoriesContainer: {
      width: '100%',
      paddingHorizontal: 30,
    },
  });

import { StyleSheet, Text, View, ScrollView } from 'react-native';
import React, { useMemo } from 'react';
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

interface ProfileFanithComponentProps {
  userId?: string;
}

const ProfileFanithComponent = ({ userId }: ProfileFanithComponentProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { data: pointsBreakdown } = useGetPointsBreakdownQuery(userId || '');
  const apiData = pointsBreakdown?.data;

  console.log("pointsBreakdown---------->", apiData);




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


  const handleCategoryPress = (category: string | undefined, navigation: string) => {
    navigate(navigation as any, { category, userId });
  };


  const sortedCategoryPoints = useMemo(() => {
    if (!apiData?.categoryPoints) return [];
    return [...apiData.categoryPoints].sort(
      (a: any, b: any) => a.lifetimePoints - b.lifetimePoints,
    );
  }, [apiData]);

  return (
    <View style={{
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center'
    }}>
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
      </View>

      <View style={styles.categoriesContainer}>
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

      <FanPointsGauge
        totalLifetimePoints={apiData?.totalLifetimePoints ?? 0}
        categoryPoints={sortedCategoryPoints}
        onSegmentPress={(category) =>
          handleCategoryPress(category, 'ProfileEngagement')
        }
      />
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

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

const ProfileFanithComponent = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const pieData = useMemo(() => {
    return fanithPointsData.categories.map((category, index) => ({
      value: category.points,
      color: category.color,
      gradientCenterColor: category.color,
      focused: index === 0,
    }));
  }, []);

  const handleCategoryPress = (category: string | undefined, navigation: string) => {
    navigate(navigation as any, { category });
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.chartContainer}>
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
                {fanithPointsData.totalPoints}
              </Text>
              <Text style={styles.centerLabelSubtitle}>Points</Text>
            </View>
          )}
        />
      </View>

      <View style={styles.categoriesContainer}>
        {fanithPointsData.categories.map(category => (
          <PointsCategoryRow
            key={category.id}
            item={category}
            onPress={() =>
              handleCategoryPress(category.category, category.navigation)
            }
          />
        ))}
      </View>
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

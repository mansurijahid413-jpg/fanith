import { FlatList, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';

export interface PointBreakdownItem {
  id: string;
  title: string;
  points: number;
}

interface PointsBreakdownProps {
  points: PointBreakdownItem[];
}

const PointsBreakdown = ({ points }: PointsBreakdownProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = createStyle(themeColor);

  const renderPointItem = ({ item }: { item: PointBreakdownItem }) => (
    <View style={styles.pointItem}>
      <Text style={styles.pointTitle}>{item.title}</Text>
      <Text style={styles.pointValue}>{item.points} pts</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Points Breakdown</Text>

      <FlatList
        data={points}
        renderItem={renderPointItem}
        keyExtractor={item => item.id}
        scrollEnabled={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

export default PointsBreakdown;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginTop: 25,
      paddingHorizontal: 15,
    },
    title: {
      fontSize: 18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: 15,
    },
    listContainer: {
      gap: 10,
    },
    pointItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: themeColor.primaryLight,
      paddingVertical: 15,
      paddingHorizontal: 20,
      borderRadius: 12,
    },
    pointTitle: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      color: themeColor.text,
    },
    pointValue: {
      fontSize: 14,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
    },
  });

import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { themeType } from '@/interface/theme.type';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { s, vs, ms } from '@/utils/responsive.utils';
import { useGetWeeklyChallengeQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import WeeklyChallengeComponent from '@/components/layout/profileCopmponent/WeeklyChallengeComponent';

const CATEGORIES = [
  { id: 'GAME_ROOM', label: 'Fan Room' },
  { id: 'FAN_PEDIA', label: 'Fan Pedia' },
  { id: 'GENERAL_FEED', label: 'Fan Board' },
  { id: 'STREAKS', label: 'Fan Pulse' },
];

const WeeklyChallengeScreen = () => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0].id);

  const { data: weeklyChallengeData, isLoading } = useGetWeeklyChallengeQuery(
    { category: selectedCategory },
    { skip: !selectedCategory }
  );

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader title="Weekly Challenge" titleColor={themeColor.text} />

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScrollContent}>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.tabButton, isSelected && styles.tabButtonActive]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.tabText, isSelected && styles.tabTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <ActivityIndicator size="large" color={themeColor.secondery} style={{ marginTop: vs(40) }} />
        ) : (
          weeklyChallengeData?.data ? (
            <WeeklyChallengeComponent data={weeklyChallengeData.data} isShowTitlw={false} />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No weekly challenge data available.</Text>
            </View>
          )
        )}
      </ScrollView>
    </SafeAreaWrapper>
  );
};

export default WeeklyChallengeScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    tabContainer: {
      paddingVertical: vs(12),
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack + '20',
    },
    tabScrollContent: {
      paddingHorizontal: s(16),
      gap: s(10),
    },
    tabButton: {
      paddingHorizontal: s(16),
      paddingVertical: vs(8),
      borderRadius: s(20),
      // backgroundColor: themeColor.lightBlack + '10',
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '10',
    },
    tabButtonActive: {
      backgroundColor: themeColor.secondery + '10',
      borderColor: themeColor.secondery,
    },
    tabText: {
      color: themeColor.lightBlack,
      fontSize: fontSizes.FONT14,
      fontFamily: fontFamily.semifont,
    },
    tabTextActive: {
      color: themeColor.secondery,
    },
    contentContainer: {
      flex: 1,
      // paddingTop: vs(20),
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: vs(40),
    },
    emptyText: {
      color: themeColor.lightBlack,
      fontSize: fontSizes.FONT16,
      fontFamily: fontFamily.normalfont,
    },
  });

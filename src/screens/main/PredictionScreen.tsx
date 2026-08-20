import { PredictionIcon, ResultIcon } from '@/assets/svg/MainSvg';
import PredictionMatchSelector from '@/components/layout/liveMatchLayout/PredictionMatchSelector';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { TMainStack } from '@/interface/navigation.type';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { StackScreenProps } from '@react-navigation/stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { fontSizes } from '@/utils/helper.utils';
import { hp } from '@/utils/responsive.utils';

type PredictionScreenProps = StackScreenProps<TMainStack, 'PredictionScreen'>;
type PredictionTab = 'predict' | 'results';



const PredictionScreen = ({ route }: PredictionScreenProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const themedStyles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState<PredictionTab>('predict');

  useEffect(() => {
    if (__DEV__) {
      console.debug('[PredictionScreen] prediction_screen_opened', {
        matchId: route.params.matchId,
      });
    }
  }, [route.params.matchId]);

  const handleTabChange = useCallback(
    (tab: PredictionTab) => {
      if (tab === activeTab) {
        return;
      }

      setActiveTab(tab);
      if (__DEV__) {
        console.debug('[PredictionScreen] prediction_tab_selected', { tab });
      }
    },
    [activeTab],
  );

  const handleTooltipVisibilityChange = useCallback((isVisible: boolean) => {
    if (__DEV__) {
      console.debug(
        '[PredictionScreen] prediction_tooltip_visibility_changed',
        {
          isVisible,
        },
      );
    }
  }, []);

  const predictIsActive = activeTab === 'predict';
  const resultsIsActive = activeTab === 'results';

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={themedStyles.container}
      statusBarColor={themeColor.primary}
    >
      <View style={themedStyles.content}>
        <View style={themedStyles.tabsRow}>
          <TouchableOpacity
            style={[
              themedStyles.tab,
              predictIsActive && themedStyles.activeTab,
            ]}
            onPress={() => handleTabChange('predict')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: predictIsActive }}
            accessibilityLabel="Predict"
          >
            <PredictionIcon
              width={22}
              height={22}
              style={[
                themedStyles.predictIcon,
                !predictIsActive && themedStyles.inactiveIcon,
              ]}
            />
            <Text
              style={[
                themedStyles.tabText,
                predictIsActive && themedStyles.activeTabText,
              ]}
            >
              Predict
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              themedStyles.tab,
              resultsIsActive && themedStyles.activeTab,
            ]}
            onPress={() => handleTabChange('results')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: resultsIsActive }}
            accessibilityLabel="Results"
          >
            <ResultIcon
              width={22}
              height={22}
              style={[
                themedStyles.predictIcon,
                !resultsIsActive && themedStyles.inactiveIcon,
              ]}
            />

            <Text
              style={[
                themedStyles.tabText,
                resultsIsActive && themedStyles.activeTabText,
              ]}
            >
              Results
            </Text>
          </TouchableOpacity>
        </View>

        <PredictionMatchSelector
          onTooltipVisibilityChange={handleTooltipVisibilityChange}
        />
      </View>
    </SafeAreaWrapper>
  );
};

export default PredictionScreen;

const styles = StyleSheet.create({
  resultsIcon: {
    width: 24,
    height: 24,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  resultsBar: {
    width: 7,
    borderRadius: 1,
  },
  resultsShortBar: {
    height: 10,
  },
  resultsMediumBar: {
    height: 22,
  },
  resultsTallBar: {
    height: 31,
  },
});

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    content: {
      flex: 1,
      width: '100%',
      maxWidth: 375,
      alignSelf: 'center',
      paddingHorizontal: 24,
      paddingTop: 28,
    },
    tabsRow: {
      flexDirection: 'row',
      columnGap: 12,
    },
    tab: {
      flex: 1,
      height: hp(4.8),
      borderRadius: 30,
      backgroundColor: themeColor.primaryLight,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 10,
    },
    activeTab: {
      backgroundColor: themeColor.secondery,
    },
    predictIcon: {
      marginTop: 1,
    },
    inactiveIcon: {
      opacity: 0.62,
    },
    tabText: {
      color: themeColor.extraLightText,
      fontFamily: fontFamily.semifont,
      fontSize: fontSizes.FONT14,
      includeFontPadding: false,
    },
    activeTabText: {
      color: themeColor.white,
    },
  });

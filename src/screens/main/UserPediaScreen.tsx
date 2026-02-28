import { ScrollView, StyleSheet, Text, View, BackHandler } from 'react-native';
import React, { useMemo, useState, useEffect } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import TeamPediaPointTableScreen from './TeamPideaAcreens/TeamPediaPointTableScreen';
import TeamPediaLeaderBoard from './TeamPideaAcreens/TeamPediaLeaderBoard';
import PlayerPediaList from '@/components/layout/playerPediaComponent/PlayerPediaList';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const UserPediaScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { isFromHome } = route.params || {};
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // Hardware back handler
  useEffect(() => {
    const backAction = () => {
      if (isFromHome) {
        navigation.navigate('DrawerStack', {
          screen: 'TabStack',
          params: { screen: 'HomeScreen' }
        });
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [isFromHome, navigation]);

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title="Player Pedia"
        titleColor={themeColor.text}
        titleStyle={{ textAlign: 'left' }}
        onBackPress={() => {
          if (isFromHome) {
            navigation.navigate('DrawerStack', {
              screen: 'TabStack',
              params: { screen: 'HomeScreen' }
            } as any);
          } else {
            navigation.goBack();
          }
        }}
      />
      <View style={{ flex: 1, marginBottom: vs(60) }}>
        <PlayerPediaList />
      </View>
    </SafeAreaWrapper>
  );
};
export default UserPediaScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    stickyTabsContainer: {
      zIndex: 10,
      backgroundColor: themeColor.primary,
    },
  });

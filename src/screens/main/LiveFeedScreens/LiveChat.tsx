import { StyleSheet, Text, View } from 'react-native';
import React, { useMemo, useState } from 'react';
import { TLiveChatStackProps } from '@/interface/navigation.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import StackHeader from '@/components/headers/StackHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import { width } from '@/utils/helper.utils';
import Poll from '@/components/layout/liveChatComponent/Poll';
import FandomLeaderBoard from '@/components/layout/fanithComponent/FandomLeaderBoard';
import TugOfWarChatSpeed from '@/components/layout/liveChatComponent/TugOfWarComp';
import BannerAdView from '@/components/ads/BannerAdView';

const tabsArray = ['LIVE FEED', 'FANITH POINT'];

const LiveChat = ({ navigation }: TLiveChatStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);



  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader title="Live Chat" titleColor={themeColor.text} />
      <CustomTopTabs
        tabs={tabsArray}
        onTabChange={i => setActiveTab(i)}
        style={{
          width: width * 0.7,
          alignSelf: 'center',
          borderBottomWidth: 0,
        }}
        deviceWidth={width * 0.7}
      />

      <View style={{ flex: 1, marginBottom: 60, alignItems: 'center' }}>
        {/* {activeTab === 0 && <TugOfWarChatSpeed
          leftTeam={{
            id: 'india',
            name: 'IND',
            color: '#B91C1C',
            totalSupporters: 1000,
            activeSupporters: 150,
          }}
          rightTeam={{
            id: 'australia',
            name: 'AUS',
            color: '#1D4ED8',
            totalSupporters: 980,
            activeSupporters: 150,
          }}
        />} */}

        {activeTab === 0 && (
          <BannerAdView />
        )}
        {activeTab === 1 && (
          <FandomLeaderBoard style={{ backgroundColor: themeColor.primary }} />
        )}
      </View>
    </SafeAreaWrapper>
  );
};

export default LiveChat;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      rowGap: 10,
    },
  });

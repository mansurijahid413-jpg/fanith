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

      <Poll
        title="Flash Poll: Match Decider?"
        subtitle="Who will take the next crucial wicket for MI?"
        timeLeft={15}
        footer="2,489 votes • Get 50 points for your insight!"
        options={[
          { id: '1', label: 'Jasprit Bumrah', votes: 1620 },
          { id: '2', label: 'Piyush Chawla', votes: 620 },
          { id: '3', label: 'Other', votes: 249 },
        ]}
      />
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

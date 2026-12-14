import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import type { themeType } from '@/interface/theme.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s } from '@/utils/responsive.utils';
import RoomMatchInfo from './RoomMatchInfo';
import RoomScorecard from './RoomScorecard';
import RoomSquad from './RoomSquad';

const tabs = [
  { label: 'Info', width: 62 },
  { label: 'Commentary', width: 92 },
  { label: 'Squad', width: 62 },
  { label: 'Scorecard', width: 73 },
  { label: 'Graphs', width: 73 },
] as const;

type MatchCenterTab = (typeof tabs)[number]['label'];

const RoomMatchCenter = ({ roomId, matchId = roomId, matchTitle, loadingRoom, onSignIn }: {
  roomId?: string;
  matchId?: string;
  matchTitle?: string;
  loadingRoom: boolean;
  onSignIn?: () => void;
}) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const [selectedTab, setSelectedTab] = useState<MatchCenterTab>('Scorecard');
  const tabScrollRef = useRef<ScrollView>(null);

  const selectTab = (tab: MatchCenterTab) => {
    setSelectedTab(tab);
    if (tab === 'Info') {
      tabScrollRef.current?.scrollTo({ x: 0 });
    } else if (tab === 'Graphs') {
      tabScrollRef.current?.scrollToEnd();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={tabScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        style={styles.row}
        contentContainerStyle={styles.tabs}
      >
        {tabs.map(({ label, width }) => {
          const selected = selectedTab === label;
          return (
            <TouchableOpacity
              key={label}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              onPress={() => selectTab(label)}
              style={[styles.tab, { minWidth: s(width) }, selected && styles.selectedTab]}
            >
              <Text numberOfLines={1} style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      {selectedTab === 'Info' && matchId && <RoomMatchInfo key={matchId} matchId={matchId} roomId={roomId} matchTitle={matchTitle} />}
      {selectedTab === 'Squad' && roomId && <RoomSquad key={roomId} roomId={roomId} onSignIn={onSignIn} />}
      {selectedTab === 'Scorecard' && roomId && <RoomScorecard key={roomId} roomId={roomId} />}
      {!roomId && (selectedTab === 'Scorecard' || selectedTab === 'Squad') && (
        <View style={styles.roomMessage}>
          {loadingRoom ? <ActivityIndicator color={themeColor.secondery} /> : (
            <Text style={styles.label}>{selectedTab} is unavailable for this room.</Text>
          )}
        </View>
      )}
    </View>
  );
};

export default RoomMatchCenter;

const createStyles = (theme: themeType, dark: boolean) => StyleSheet.create({
  container: { flex: 1 },
  row: { flexGrow: 0 },
  tabs: {
    gap: s(10),
    paddingHorizontal: s(14),
    paddingTop: 9,
    paddingBottom: 6,
  },
  tab: {
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: s(7),
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: dark ? '#181B1E' : theme.backgroundColor2,
  },
  selectedTab: { borderColor: theme.text },
  label: {
    color: dark ? '#90939F' : theme.lightBlack,
    fontFamily: fontFamily.boldfont,
    fontSize: ms(11),
  },
  selectedLabel: { color: theme.text },
  roomMessage: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 18 },
});

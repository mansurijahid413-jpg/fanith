
import React, { useMemo } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { playerPediaBoardData, teamPointTableData } from '@/utils/content.utils';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import UserRowItem from '../fanithComponent/UserRowItem';
import { useGetPlayerLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import { ms, s, vs } from '@/utils/responsive.utils';

const PlayerPediaList = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { data: playerLeaderboardData } = useGetPlayerLeaderboardQuery();


  return (
    <View style={styles.main}>
      <FlatList
        data={playerLeaderboardData || []}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
        ListHeaderComponent={
          <View style={styles.headerRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', width: '70%' }}>
              <Text style={[styles.headerText, { flex: 3 }]}>Rank</Text>
              <Text style={[styles.headerText, { flex: 10 }]}>Players</Text>
            </View>
            <Text style={styles.headerText}>Pts</Text>
          </View>
        }
        renderItem={({ item }) => (
          <UserRowItem
            isPlayer={true}
            item={item}
            mainStyle={{ backgroundColor: themeColor.primaryLight, height: vs(48), borderWidth: 0.6, borderColor: themeColor.lightBlack }}
            onPress={() => {
              navigate('TeamPediaDetailScreen', { playerId: item.id });
            }}
          />
        )}
      />
    </View>
  );
};

export default PlayerPediaList;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    main: {
      flex: 1,
      paddingHorizontal: 16,
      gap: 12,
    },
    title: {
      color: themeColor.text,
      fontSize: 20,
      fontFamily: fontFamily.boldfont,
    },
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 10,
      marginVertical: 15,
    },
    headerRow: {
      flexDirection: 'row',
      paddingVertical: vs(10),
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: s(4),
      backgroundColor: themeColor.primary,
    },
    headerText: {
      flex: 1,
      color: themeColor.text,
      fontSize: ms(13),
      fontWeight: '600',
      textAlign: 'center',
    },
  });

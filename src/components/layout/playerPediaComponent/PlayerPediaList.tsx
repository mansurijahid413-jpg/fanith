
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

const PlayerPediaList = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { data: playerLeaderboardData } = useGetPlayerLeaderboardQuery();
  

  return (
    <View style={styles.main}>
      <View style={styles.headerContainer}>

      </View>
      <FlatList
        data={playerLeaderboardData || []}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
        renderItem={({ item }) => (
          <UserRowItem
            isPlayer={true}
            item={item}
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
  });

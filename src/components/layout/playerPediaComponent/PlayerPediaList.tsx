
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

const PlayerPediaList = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  return (
    <View style={styles.main}>
      <View style={styles.headerContainer}>
        {/* <Text style={styles.title}>Choose your Player</Text> */}
        {/* <SearchIcon width={24} height={24} fill={themeColor.text} /> */}
      </View>
      <FlatList
        data={playerPediaBoardData}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
        renderItem={({ item }) => (
          <UserRowItem
            item={item}
            onPress={() => {
              navigate('TeamPediaDetailScreen', { teamId: item.id });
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

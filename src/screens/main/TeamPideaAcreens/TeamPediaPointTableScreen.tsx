import React, { useMemo } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import TeamPointRow from '@/components/layout/teamPediaComponent/TeamPointRow';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { TTeamPediaPointTableScreenStackProps } from '@/interface/navigation.type';



const TeamPediaPointTableScreen = ({ data }: TTeamPediaPointTableScreenStackProps | any) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  return (
    <View style={styles.main}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Choose your Team</Text>
        <SearchIcon width={24} height={24} fill={themeColor.text} />
      </View>
      <FlatList
        data={data}
        keyExtractor={item => item.teamId.toString()}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
        stickyHeaderIndices={[0]}
        ListHeaderComponent={
          <View style={styles.headerRow}>
            <Text style={styles.headerText}>Sr</Text>
            <Text style={[styles.headerText, { flex: 1.5 }]}>Team</Text>
            <Text style={styles.headerText}>M</Text>
            <Text style={styles.headerText}>W</Text>
            <Text style={styles.headerText}>L</Text>
            <Text style={styles.headerText}>NRR</Text>
            <Text style={styles.headerText}>Pts</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TeamPointRow
            item={item}
            onPress={() => {
              navigate('TeamPediaDetailScreen', { teamId: item.teamId });
            }}
          />
        )}
      />
    </View>
  );
};

export default TeamPediaPointTableScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    main: {
      flex: 1,
      paddingHorizontal: 16,
      gap: 12,
    },
    headerRow: {
      flexDirection: 'row',
      paddingVertical: 10,
      paddingHorizontal: 4,
      backgroundColor: themeColor.primary,
    },
    headerText: {
      flex: 1,
      color: themeColor.text,
      fontSize: 13,
      fontWeight: '600',
      textAlign: 'center',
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

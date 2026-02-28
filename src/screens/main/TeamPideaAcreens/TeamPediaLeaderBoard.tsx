import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet, Text, Image, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import TopThreeLeaderboard from '@/components/layout/teamPediaComponent/TopThreeLeaderboard';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import FastImage from '@d11/react-native-fast-image';

interface Team {
  id: string;
  externalTeamId: string;
  name: string;
  shortName: string;
  code: string;
  logoUrl: string;
  country: string | null;
  lifetimePoints: number;
  rank: number;
  followersCount: number;
}

interface Props {
  data: {
    teams: Team[];
  };
}

const TeamPediaLeaderBoard = ({ data }: Props) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const topThree = data?.teams?.slice(0, 3) ?? [];
  const bottomList = data?.teams?.slice(3) ?? [];

  const renderItem = ({ item }: { item: Team }) => (
    <TouchableOpacity style={styles.rowContainer} onPress={() => {
      navigate('TeamPediaDetailScreen', { teamId: item.externalTeamId, item: item });
    }}>
      <Text style={styles.rank}>{item.rank}</Text>

      <FastImage
        source={{ uri: item.logoUrl }}
        style={styles.logo}
      />

      <Text style={styles.teamName} numberOfLines={1}>
        {item.name}
      </Text>

      <Text style={styles.points}>
        {item.lifetimePoints} pts
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.podiumContainer}>
        <TopThreeLeaderboard data={topThree} />
      </View>

      <View style={styles.listContainer}>
        <FlatList
          data={bottomList}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          style={{
            // marginBottom: vs(140),
          }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default TeamPediaLeaderBoard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    podiumContainer: {
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    listContainer: {
      flex: 1,
      backgroundColor: themeColor.primaryLight,
      borderTopLeftRadius: s(32),
      borderTopRightRadius: s(32),
      paddingHorizontal: s(16),
      paddingTop: vs(20),
      borderWidth: 0.5,
      borderColor: themeColor.primaryLight,
    },
    rowContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primary,
      borderRadius: s(12),
      paddingVertical: vs(10),
      borderWidth: 1,
      borderColor: themeColor.lightBlack,
      paddingHorizontal: s(16),
      marginBottom: vs(12),
    },
    rank: {
      width: s(24),
      fontSize: ms(14),
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
    },
    logo: {
      width: s(32),
      height: s(32),
      resizeMode: 'contain',
      marginRight: s(12),
    },
    teamName: {
      flex: 1,
      fontSize: ms(14),
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      marginRight: s(8),
    },
    points: {
      fontSize: ms(14),
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      padding: s(5),
      paddingHorizontal: s(10),
      borderWidth: 2,
      borderColor: themeColor.secondery,
      borderRadius: s(20),
    },
  });


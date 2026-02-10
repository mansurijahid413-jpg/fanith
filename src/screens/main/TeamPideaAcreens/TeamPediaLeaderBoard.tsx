import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet, Text, Image, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import TopThreeLeaderboard from '@/components/layout/teamPediaComponent/TopThreeLeaderboard';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';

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

      <Image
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
      backgroundColor: themeColor.primary,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingHorizontal: 16,
      paddingTop: 20,
      borderWidth: 0.5,
      borderColor: themeColor.primaryLight,
    },
    rowContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primaryLight,
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    rank: {
      width: 24,
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
    },
    logo: {
      width: 32,
      height: 32,
      resizeMode: 'contain',
      marginRight: 12,
    },
    teamName: {
      flex: 1,
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      marginRight: 8,
    },
    points: {
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      padding: 5,
      paddingHorizontal: 10,
      borderWidth: 2,
      borderColor: themeColor.secondery,
      borderRadius: 20,
    },
  });

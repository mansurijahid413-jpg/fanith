import React, { useEffect, useMemo, useState } from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import TeamPointRow from '@/components/layout/teamPediaComponent/TeamPointRow';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { TTeamPediaPointTableScreenStackProps } from '@/interface/navigation.type';
import CustomTextInput from '@/components/input/CustomTextInput';
import { useLazySearchTeamsQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { BackArrow } from '@/assets/svg/AuthSvg';
import { useGetLeaguesQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { useGetTeamPediaStandingsQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';
import TeamPediaSkeleton from '@/components/skelotens/TeamPediaSkeleton';
import FastImage from '@d11/react-native-fast-image';
import { ms, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';


const TeamPediaPointTableScreen = ({ }: TTeamPediaPointTableScreenStackProps | any) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [triggerSearch, { data: searchResults, isLoading: isSearching, error: searchError }] = useLazySearchTeamsQuery();

  const { data: leaguesData, isLoading: isLeaguesLoading, isFetching: isLeaguesFetching } = useGetLeaguesQuery({ type: 'league' });
  const leagues = leaguesData?.data?.leagues || [];

  const [selectedLeagueId, setSelectedLeagueId] = useState<string | null>(null);

  useEffect(() => {
    if (leagues.length > 0 && !selectedLeagueId) {
      setSelectedLeagueId(leagues[0].leagueId || leagues[0].id);
    }
  }, [leagues, selectedLeagueId]);

  const selectedLeague = useMemo(
    () => leagues.find((league: any) => league.leagueId === selectedLeagueId || league.id === selectedLeagueId),
    [leagues, selectedLeagueId],
  );

  console.log("searchResults---->", searchResults);


  const seasonId =
    selectedLeague?.seasonId || undefined;

  const {
    data: standingsData,
    isLoading: isStandingsLoading,
    isFetching: isStandingsFetching,
  } = useGetTeamPediaStandingsQuery(seasonId, {
    skip: !seasonId,
  });

  const standings = standingsData?.standings || [];




  useEffect(() => {
    if (searchQuery.length > 1) {
      const timer = setTimeout(() => {
        triggerSearch({ query: searchQuery });
      }, 500);
      return () => {
        clearTimeout(timer);
      };
    }
  }, [searchQuery, triggerSearch]);

  const renderLeagueTabs = () => {
    if (isLeaguesLoading && !leagues.length) {
      return null;
    }

    return (
      <FlatList
        horizontal
        data={leagues}
        keyExtractor={item => item.id?.toString() || item.leagueId?.toString()}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.leagueListContainer}
        renderItem={({ item }) => {
          const isActive = item.leagueId === selectedLeagueId || item.id === selectedLeagueId;
          const logoUri = item.logoUrl || item.logo_url || item.logo;

          return (
            <TouchableOpacity
              style={[styles.leagueItem, isActive && styles.activeLeagueItem]}
              onPress={() => setSelectedLeagueId(item.leagueId || item.id)}
              activeOpacity={0.8}
            >
              <View style={[styles.leagueLogoWrapper, isActive && styles.activeLeagueLogoWrapper]}>
                {logoUri ? (
                  <FastImage source={{ uri: logoUri }} style={styles.leagueLogo} />
                ) : (
                  <Text style={styles.leagueLogoFallback}>
                    {(item.leagueShortName || item.leagueName || '?')?.[0]?.toUpperCase?.() || '?'}
                  </Text>
                )}
              </View>
              <Text
                style={[styles.leagueName, isActive && styles.activeLeagueName]}
                numberOfLines={1}
              >
                {item.leagueShortName || item.leagueName}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    );
  };

  const renderContent = () => {
    if ((isLeaguesLoading || isLeaguesFetching || isStandingsLoading || isStandingsFetching) && !isSearchVisible) {
      return <TeamPediaSkeleton />;
    }

    if (isSearchVisible) {
      return (
        <View style={{ flex: 1 }}>
          {isSearching ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color={themeColor.secondery} />
            </View>
          ) : (
            <FlatList
              data={searchResults || []}
              keyExtractor={item => item.id.toString()}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.searchResultItem}
                  onPress={() => {
                    navigate('TeamPediaDetailScreen', { teamId: item.externalTeamId });
                    setIsSearchVisible(false);
                    setSearchQuery('');
                  }}
                >
                  <Text style={styles.searchResultText}>{item.name}</Text>
                  <Text style={styles.searchResultSubText}>{item.code}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                searchQuery.length > 2 && !isSearching ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No teams found</Text>
                  </View>
                ) : null
              }
            />
          )}
        </View>
      );
    }

    return (
      <FlatList
        data={standings}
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
              navigate('TeamPediaDetailScreen', { teamId: item.teamId, item: item });
            }}
          />
        )}
      />
    );
  };

  return (
    <View style={styles.main}>
      <View style={styles.leagueTabsWrapper}>{renderLeagueTabs()}</View>
      {isSearchVisible ? (
        <View style={styles.searchHeaderContainer}>
          <TouchableOpacity onPress={() => setIsSearchVisible(false)} style={styles.backButton}>
            <BackArrow fill={themeColor.text} width={s(20)} height={s(20)} />
          </TouchableOpacity>
          <CustomTextInput
            placeholder="Search Team"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{ flex: 1 }}
          />
        </View>
      ) : (
        <TouchableOpacity
          style={styles.headerContainer}
          onPress={() => setIsSearchVisible(true)}
        >
          {/* <Text style={styles.title}>Choose your Team</Text> */}
          <SearchIcon width={s(24)} height={s(24)} fill={themeColor.text} />
        </TouchableOpacity>
      )}
      {renderContent()}
    </View>
  );
};

export default TeamPediaPointTableScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    main: {
      flex: 1,
      paddingHorizontal: s(16),
      gap: vs(12),
    },
    leagueTabsWrapper: {
      marginTop: vs(8),
      marginBottom: vs(12),
    },
    leagueListContainer: {
      paddingVertical: vs(4),
      paddingLeft: s(10),
      columnGap: s(18),
    },
    leagueItem: {
      alignItems: 'center',
      justifyContent: 'center',
      width: s(70),
    },
    activeLeagueItem: {},
    leagueLogoWrapper: {
      width: s(80),
      height: s(80),
      borderRadius: s(40),
      borderWidth: 2,
      borderColor: themeColor.lightBlack + '40',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: themeColor.white,
      marginBottom: vs(6),
    },
    activeLeagueLogoWrapper: {
      borderColor: themeColor.secondery,
      width: s(82),
      height: s(82),
      borderRadius: s(41),
      shadowColor: themeColor.secondery,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: s(6),
      elevation: 4,
    },
    leagueLogo: {
      width: s(45),
      height: s(45),
      resizeMode: 'contain',
    },
    leagueLogoFallback: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(18),
    },
    leagueName: {
      color: themeColor.lightBlack,
      fontSize: ms(11),
      textAlign: 'center',
      fontFamily: fontFamily.normalfont,
    },
    activeLeagueName: {
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
    },
    headerRow: {
      flexDirection: 'row',
      paddingVertical: vs(10),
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
    title: {
      color: themeColor.text,
      fontSize: ms(20),
      fontFamily: fontFamily.boldfont,
    },
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      columnGap: s(10),
      marginVertical: vs(15),
      marginRight: s(20),
    },
    searchHeaderContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: s(10),
      marginVertical: vs(10),
    },
    backButton: {
      padding: s(5),
    },
    loaderContainer: {
      padding: s(20),
      alignItems: 'center',
    },
    searchResultItem: {
      paddingVertical: vs(15),
      paddingHorizontal: s(10),
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack + '10',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    searchResultText: {
      fontSize: ms(16),
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
    },
    searchResultSubText: {
      fontSize: ms(14),
      color: themeColor.lightBlack,
      fontFamily: fontFamily.normalfont,
    },
    emptyContainer: {
      padding: s(20),
      alignItems: 'center',
    },
    emptyText: {
      color: themeColor.lightBlack,
      fontSize: ms(14),
      fontFamily: fontFamily.normalfont,
    },
  });


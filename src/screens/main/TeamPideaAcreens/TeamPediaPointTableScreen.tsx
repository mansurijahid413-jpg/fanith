import React, { useEffect, useMemo, useState } from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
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


const TeamPediaPointTableScreen = ({ data }: TTeamPediaPointTableScreenStackProps | any) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [triggerSearch, { data: searchResults, isLoading: isSearching, error: searchError }] = useLazySearchTeamsQuery();

  console.log("searchResults---->", searchResults);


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

  const renderContent = () => {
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
              navigate('TeamPediaDetailScreen', { teamId: item.teamId, item: item });
            }}
          />
        )}
      />
    );
  };

  return (
    <View style={styles.main}>
      {isSearchVisible ? (
        <View style={styles.searchHeaderContainer}>
          <TouchableOpacity onPress={() => setIsSearchVisible(false)} style={styles.backButton}>
            <BackArrow fill={themeColor.text} width={20} height={20} />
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
          <Text style={styles.title}>Choose your Team</Text>
          <SearchIcon width={24} height={24} fill={themeColor.text} />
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
    searchHeaderContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 10,
      marginVertical: 10,
    },
    backButton: {
      padding: 5,
    },
    loaderContainer: {
      padding: 20,
      alignItems: 'center',
    },
    searchResultItem: {
      paddingVertical: 15,
      paddingHorizontal: 10,
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack + '10',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    searchResultText: {
      fontSize: 16,
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
    },
    searchResultSubText: {
      fontSize: 14,
      color: themeColor.lightBlack,
      fontFamily: fontFamily.normalfont,
    },
    emptyContainer: {
      padding: 20,
      alignItems: 'center',
    },
    emptyText: {
      color: themeColor.lightBlack,
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
    },
  });

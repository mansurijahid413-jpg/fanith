import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Animated,
  Image,
  TouchableOpacity,
  ImageBackground,
  BackHandler,
} from 'react-native';
import React, { memo, useState, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useMemo } from 'react';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { TTeamPediaDetailScreenStackProps } from '@/interface/navigation.type';
import StackHeader from '@/components/headers/StackHeader';
import TeamDetailHeader from '@/components/headers/TeamDetailHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import ProfileFeedComponent from '@/components/layout/profileCopmponent/ProfileFeedComponent';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackArrow } from '@/assets/svg/AuthSvg';
import CustomButton from '@/components/buttons/CustomButton';
import { fontFamily } from '@/utils/fontIcon.utils';
import { teamDetailData } from '@/utils/content.utils';
import {
  useGetPlayerDetailQuery,
  useGetTeamDetailQuery,
  useFollowPlayerMutation,
  useUnfollowPlayerMutation,
  useFollowTeamMutation,
  useUnfollowTeamMutation,
  useGetPlayerPostsQuery,
  useGetTeamPostsQuery,
  useGetPlayerStatesQuery,
} from '@/service/rtkQuery/endpoints/commonENdpoints';
import { useGetTeamLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import TeamPediaLeaderBoard from './TeamPediaLeaderBoard';
import TeamPlayerDetailScreen from '@/components/layout/profileCopmponent/TeamPlayerDetailScreen';
import PlayerStatsScreen from '@/components/layout/profileCopmponent/PlayerStatsScreen';
import { skipToken } from '@reduxjs/toolkit/query';
import CommentBottomSheet from '@/components/modals/CommentBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import ProfileDetailSkeleton from '@/components/skelotens/ProfileDetailSkeleton';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import TeamTribeComponent from '@/components/layout/profileCopmponent/TeamTribeComponent';
import { HeaderNavBackIcon } from '@/assets/svg/MainSvg';

const tabsArray = ['PROFILE', 'BOARD', 'STATS'];
const teamTabsArray = ['PROFILE', 'BOARD', 'TRIBE'];
const STICKY_HEADER_THRESHOLD = 260;

/* ---------------- Sticky Header ---------------- */
const StickyHeader = memo(({ themeColor, navigation, styles, playerData, onFollow, isFollowing }: any) => (
  <Animated.View style={styles.stickyHeader}>
    <View style={styles.stickyHeaderContent}>
      <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: themeColor.primary, opacity: 0.9 }} />
      <View style={styles.stickyLeftSection}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            justifyContent: 'center',
            alignItems: 'flex-start',
            marginRight: 8,
            padding: 8,
            borderWidth: 1,
            borderRadius: 50,
            borderColor: themeColor.secondery,
          }}
          activeOpacity={0.7}
        >
          <HeaderNavBackIcon fill={themeColor.text} height={14} width={14} />

        </TouchableOpacity>

        <View style={styles.stickyProfileImageWrapper}>
          <Image
            source={playerData?.imageUrl ? { uri: playerData?.imageUrl } : teamDetailData.teamLogo}
            style={styles.stickyProfileImage}
            resizeMode="cover"
          />
        </View>

        <View style={styles.stickyNameWrapper}>
          <Text style={styles.stickyNameText} numberOfLines={1}>
            {playerData?.fullName || teamDetailData.shortName}
          </Text>
          <Text style={styles.stickyUsernameText} numberOfLines={1}>
            {playerData?.taggedPostCount !== undefined ? `${playerData?.taggedPostCount} Posts` : teamDetailData.fans}
          </Text>
        </View>
      </View>

      <CustomButton
        title={isFollowing ? "Following" : "Follow"}
        mainStyle={[styles.stickyFollowButton, isFollowing && { backgroundColor: themeColor.secondery, borderWidth: 1, borderColor: themeColor.secondery }]}
        textStyle={[styles.stickyFollowButtonText, isFollowing && { color: themeColor.white }]}
        onPress={onFollow}
      />
    </View>
  </Animated.View>
));

StickyHeader.displayName = 'StickyHeader';

/* ---------------- Sticky Tabs ---------------- */
const StickyTabs = memo(({ activeTab, setActiveTab, styles, tabs }: any) => (
  <Animated.View style={styles.stickyTabs}>
    <CustomTopTabs
      tabs={tabs}
      activeIndex={activeTab}
      onTabChange={setActiveTab}
    />
  </Animated.View>
));

StickyTabs.displayName = 'StickyTabs';

/* ---------------- Tab Content ---------------- */
const TabContent = memo(({ activeTab, themeColor, playerData, postsData, onCommentPress, onGuestAction, isGuest, isPostsLoading, playerStats, teamLeaderboardData, selectedPostTypeFilter, selectedEventTag, onPostTypeFilterChange, onEventTagChange }: any) => {
  if (activeTab === 0)
    return <TeamPlayerDetailScreen playerData={playerData} />;
  if (activeTab === 1) return <ProfileFeedComponent postsData={postsData} onCommentPress={onCommentPress} onGuestAction={onGuestAction} isGuest={isGuest} isLoading={isPostsLoading} selectedPostTypeFilter={selectedPostTypeFilter} selectedEventTag={selectedEventTag} onPostTypeFilterChange={onPostTypeFilterChange} onEventTagChange={onEventTagChange} />;
  if (activeTab === 2) {
    if (playerData?.isTeam) {
      return <TeamTribeComponent teamData={playerData} />
    }
    return <PlayerStatsScreen playerData={playerData} stats={playerStats} />;
  }
  return null;
});

TabContent.displayName = 'TabContent';

/* ---------------- Main Screen ---------------- */
const TeamPediaDetailScreen = ({
  navigation,
  route,
}: TTeamPediaDetailScreenStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const { isGuest } = useSelector((state: RootState) => state.AuthManager);
  const { playerId, teamId, item, isFromHome } = route.params || {};
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyle(themeColor, insets.top),
    [themeColor, insets.top],
  );

  const [activeTab, setActiveTab] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [showStickyHeader, setShowStickyHeader] = useState(false);

  const [selectedPostTypeFilter, setSelectedPostTypeFilter] = useState<any>('All Post');
  const [selectedEventTag, setSelectedEventTag] = useState<string | undefined>(undefined);
  const [selectedPostType, setSelectedPostType] = useState<string | undefined>(undefined);
  const [selectedFeedType, setSelectedFeedType] = useState<string | undefined>(undefined);

  const handlePostTypeFilterChange = useCallback((type: any) => {
      setSelectedPostTypeFilter(type);
      if (type === 'All Post') {
          setSelectedPostType(undefined);
          setSelectedFeedType(undefined);
      } else if (type === 'Memes') {
          setSelectedPostType('MEME');
          setSelectedFeedType('HOT');
      } else if (type === 'Polls') {
          setSelectedPostType('POLL');
          setSelectedFeedType(undefined);
      } else if (type === 'Trivia') {
          setSelectedPostType('TRIVIA');
          setSelectedFeedType(undefined);
      } else if (type === 'Trending') {
          setSelectedPostType(undefined);
          setSelectedFeedType('TRENDING');
      } else if (type === 'Stats') {
          setSelectedPostType('STATS');
          setSelectedFeedType(undefined);
      } else if (type === 'News') {
          setSelectedPostType('NEWS');
          setSelectedFeedType(undefined);
      } else if (type === 'Analysis') {
          setSelectedPostType('ANALYSIS');
          setSelectedFeedType(undefined);
      } else if (type === 'Images') {
          setSelectedPostType('IMAGES');
          setSelectedFeedType(undefined);
      } else if (type === 'Videos') {
          setSelectedPostType('VIDEOS');
          setSelectedFeedType(undefined);
      }
  }, []);

  const handleEventTagChange = useCallback((tag: string) => {
      setSelectedEventTag(tag === 'All Tag' ? undefined : tag);
  }, []);

  const { data: playerData, isLoading: isPlayerLoading } = useGetPlayerDetailQuery(playerId ? (playerId as string) : skipToken);
  const { data: teamData, isLoading: isTeamLoading } = useGetTeamDetailQuery(teamId ? (teamId as string) : skipToken);

  const { data: playerPostsResponse, isLoading: isPlayerPostsLoading } = useGetPlayerPostsQuery(playerId ? { playerId: playerId as string, postType: selectedPostType, feedType: selectedFeedType, eventTag: selectedEventTag } : skipToken);
  const { data: teamPostsResponse, isLoading: isTeamPostsLoading, refetch } = useGetTeamPostsQuery(teamId ? { teamId: teamId as string, postType: selectedPostType, feedType: selectedFeedType, eventTag: selectedEventTag } : skipToken);
  const { data: playerStatesResponse, isLoading: isPlayerStatesLoading } = useGetPlayerStatesQuery(playerId ? (playerId as string) : skipToken);
  const { data: teamLeaderboardData } = useGetTeamLeaderboardQuery(teamId ? undefined : skipToken);

  const currentTabs = useMemo(() => {
    return teamId ? teamTabsArray : tabsArray;
  }, [teamId]);



  const postsData = useMemo(() => {
    if (playerId) return playerPostsResponse?.data;
    if (teamId) return teamPostsResponse?.data;
    return undefined;
  }, [playerPostsResponse, teamPostsResponse, playerId, teamId]);

  const isPostsLoading = playerId ? isPlayerPostsLoading : (teamId ? isTeamPostsLoading : false);

  const [activePostId, setActivePostId] = useState<string | null>(null);
  const commentSheetRef = useRef<BottomSheet>(null);
  const guestAuthSheetRef = useRef<BottomSheet>(null);

  // Hardware back handler
  React.useEffect(() => {
    const backAction = () => {
      if (isFromHome) {
        navigation.navigate('DrawerStack', {
          screen: 'TabStack',
          params: { screen: 'FanPediaScreen' }
        } as any);
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [isFromHome, navigation, playerId]);

  const handleCommentPress = (postId: string) => {
    setActivePostId(postId);
    commentSheetRef.current?.expand();
  };

  const handleGuestAction = () => {
    guestAuthSheetRef.current?.expand();
  };

  const [followPlayer] = useFollowPlayerMutation();
  const [unfollowPlayer] = useUnfollowPlayerMutation();
  const [followTeam] = useFollowTeamMutation();
  const [unfollowTeam] = useUnfollowTeamMutation();


  const nData = useMemo(() => {
    if (playerId) return playerData?.data || playerData;
    if (teamId) return teamData?.data || teamData;
    return null;
  }, [playerData, teamData, playerId, teamId]);

  const isLoading = isPlayerLoading || isTeamLoading;

  // console.log("nData", nData);
  const playerHeaderData = useMemo(() => {
    if (!nData) return [];
    if (playerId) {
      return {
        ...teamDetailData,
        teamName: nData.fullName,
        teamLogo: { uri: nData.imageUrl },
        status: nData.currentTeamName,
        fans: nData.followersCount?.toString() || '0',
        posts: nData.taggedPostCount?.toString() || '0',
      };
    } else {
      // Team data mapping
      return {
        ...teamDetailData,
        teamName: nData.name,
        teamLogo: { uri: nData.logoUrl },
        status: nData.country?.name || '',
        fans: nData.followersCount?.toString() || '0',
        posts: nData.taggedPostCount?.toString() || '0',
      };
    }
  }, [nData, playerId]);

  const isFollowing = nData?.isFollowing || false;


  const handleFollowToggle = async () => {
    if (isGuest) {
      handleGuestAction();
      return;
    }
    try {
      if (playerId) {
        if (isFollowing) {
          await unfollowPlayer(playerId as string).unwrap();
        } else {
          const res = await followPlayer(playerId as string).unwrap();
          console.log("res", res);
        }
      } else if (teamId) {
        if (isFollowing) {
          await unfollowTeam(nData?.id as string).unwrap();
        } else {
          const res = await followTeam(nData?.id as string).unwrap();
        }
      }
    } catch (error) {
      console.error('Failed to toggle follow:', error);
    }
  };

  const handleTabChange = useCallback((index: number) => {
    setActiveTab(index);
  }, []);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        const shouldShow = offsetY > STICKY_HEADER_THRESHOLD;
        if (shouldShow !== showStickyHeader) {
          setShowStickyHeader(shouldShow);
        }
      },
    }
  );

  if (isLoading || !nData) {
    return (
      <SafeAreaWrapper
        useSafeArea
        StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
        style={styles.mainContainer}
        statusBarColor={themeColor.primary}
      >
        <StackHeader
          title={playerId ? "Player Pedia" : "Tribe Pedia"}
          titleStyle={{ textAlign: 'left' }}
          style={{ height: vs(45) }}
          titleColor={themeColor.text}
        />
        <ProfileDetailSkeleton />
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title={playerId ? "Player Pedia" : "Tribe Pedia"}
        titleStyle={{ textAlign: 'left' }}
        style={{ height: vs(45) }}
        onBackPress={() => {
          if (isFromHome) {
            navigation.navigate('DrawerStack', {
              screen: 'TabStack',
              params: { screen: 'FanPediaScreen' }
            } as any);
          } else {
            navigation.goBack();
          }
        }}
        titleColor={themeColor.text}
      />

      {showStickyHeader && (
        <StickyHeader
          themeColor={themeColor}
          navigation={navigation}
          styles={styles}
          playerData={playerId ? nData : {
            imageUrl: nData?.logoUrl,
            fullName: nData?.name,
            taggedPostCount: 0
          }}
          onFollow={handleFollowToggle}
          isFollowing={isFollowing}
        />
      )}

      {showStickyHeader && (
        <StickyTabs
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          styles={styles}
          tabs={currentTabs}
        />
      )}

      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          showStickyHeader && styles.contentContainerWithSticky,
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <TeamDetailHeader
          item={playerHeaderData}
          onFollow={handleFollowToggle}
          isFollowing={isFollowing}
        />

        {!showStickyHeader && (
          <CustomTopTabs
            tabs={currentTabs}
            activeIndex={activeTab}
            onTabChange={handleTabChange}
          />
        )}

        <TabContent
          activeTab={activeTab}
          themeColor={themeColor}
          playerData={playerId ? nData : { ...nData, isTeam: true }}
          postsData={postsData}
          onCommentPress={handleCommentPress}
          onGuestAction={handleGuestAction}
          isGuest={isGuest}
          isPostsLoading={isPostsLoading}
          playerStats={playerStatesResponse}
          teamLeaderboardData={teamLeaderboardData}
          selectedPostTypeFilter={selectedPostTypeFilter}
          selectedEventTag={selectedEventTag}
          onPostTypeFilterChange={handlePostTypeFilterChange}
          onEventTagChange={handleEventTagChange}
        />
      </ScrollView>
      <CommentBottomSheet ref={commentSheetRef} postId={activePostId || ''} />
      <GuestAuthBottomSheet ref={guestAuthSheetRef} />
    </SafeAreaWrapper>
  );
};

export default TeamPediaDetailScreen;

/* ---------------- Styles ---------------- */
const createStyle = (themeColor: themeType, safeAreaTop: number) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    container: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    contentContainer: {
      paddingTop: vs(16),
      paddingBottom: vs(20),
    },
    contentContainerWithSticky: {
      paddingTop: vs(0),
    },
    stickyHeader: {
      position: 'absolute',
      top: safeAreaTop,
      left: s(0),
      right: s(0),
      zIndex: 1000,
      backgroundColor: themeColor.primary,
      paddingVertical: vs(12),
    },
    stickyTabs: {
      position: 'absolute',
      top: safeAreaTop + vs(70),
      left: s(0),
      right: s(0),
      zIndex: 999,
      backgroundColor: themeColor.primary,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: s(0), height: vs(1) },
      shadowOpacity: 0.08,
      shadowRadius: s(2),
    },
    stickyHeaderContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: s(15),
      paddingVertical: vs(5)
    },
    stickyLeftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    stickyProfileImageWrapper: {
      width: s(44),
      height: s(44),
      borderRadius: s(22),
      overflow: 'hidden',
      borderWidth: 2,
      borderColor: themeColor.text,
      marginRight: s(10),
    },
    stickyProfileImage: {
      width: '100%',
      height: '100%',
    },
    stickyNameWrapper: {
      flex: 1,
      marginRight: s(10),
    },
    stickyNameText: {
      fontSize: ms(15),
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
    },
    stickyUsernameText: {
      fontSize: ms(12),
      fontFamily: fontFamily.normalfont,
      color: themeColor.lightBlack,
    },
    stickyFollowButton: {
      height: vs(38),
      borderRadius: s(10),
      paddingHorizontal: s(18),
      backgroundColor: themeColor.secondery,
      marginTop: vs(0)
    },
    stickyFollowButtonText: {
      fontSize: ms(14),
      fontFamily: fontFamily.mediumfont,
      color: themeColor.white,
    },
  });


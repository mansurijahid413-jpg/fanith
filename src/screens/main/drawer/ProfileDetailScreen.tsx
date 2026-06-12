import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Animated,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import React, { useState, useRef, useCallback, memo, useEffect } from 'react';
import ViewShot from 'react-native-view-shot';
import Share from 'react-native-share';
import { TProfileDetailScreenStackProps } from '@/interface/navigation.type';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { useMemo } from 'react';
import { RootState } from '@/store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import ProfileDetailHeader from '@/components/layout/profileCopmponent/ProfileDetailHeader';
import { staticUserdata } from '@/utils/content.utils';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import ProfileFanithComponent from '@/components/layout/profileCopmponent/ProfileFanithComponent';
import CustomButton from '@/components/buttons/CustomButton';
import { fontFamily } from '@/utils/fontIcon.utils';
import { BackArrow } from '@/assets/svg/AuthSvg';
import { SettingIcon } from '@/assets/svg/DrawerIcon';
import ProfileFeedComponent from '@/components/layout/profileCopmponent/ProfileFeedComponent';
import { navigate, navigateBack } from '@/utils/navigation.utils';
import { useGetUserPostsQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import CommentBottomSheet from '@/components/modals/CommentBottomSheet';
import LikesBottomSheet from '@/components/modals/LikesBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import ProfileDetailSkeleton from '@/components/skelotens/ProfileDetailSkeleton';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { HeaderNavBackIcon } from '@/assets/svg/MainSvg';
import { DEEP_LINK_URL } from '@/service/config';


const tabsArray = ['FANITH', 'BOARD', 'PEDIA'];
const STICKY_HEADER_THRESHOLD = 290;

const StickyHeader = memo(
  ({ themeColor, navigation, staticUserdata, styles, user, unreadMessagesCount, opacity, isFromHome, translateY, pointerEvents }: any) => (
    <Animated.View
      style={[
        styles.stickyHeader,
        {
          opacity,
          transform: [{ translateY }]
        }
      ]}
      pointerEvents={pointerEvents}
    >
      <View style={styles.stickyHeaderContent}>
        <View style={styles.stickyLeftSection}>
          <TouchableOpacity
            onPress={() => {
              if (isFromHome) {
                navigation.navigate('DrawerStack', {
                  screen: 'TabStack',
                  params: { screen: 'FanithScreen' }
                } as any);
              } else {
                navigation.goBack();
              }
            }}
            style={{ marginRight: 10 }}
            activeOpacity={0.7}
          >
            <HeaderNavBackIcon fill={themeColor.text} height={14} width={14} />

          </TouchableOpacity>
          <View style={(user as any)?.overallBadgeImageUrl ? styles.stickyBadgeWrapper : styles.stickyProfileImageWrapper}>
            {(user as any)?.overallBadgeImageUrl ? (
              <View style={styles.stickyBadgeContainer}>
                <Image
                  source={{ uri: (user as any).overallBadgeImageUrl }}
                  style={styles.stickyBadgeFrame}
                />
                <Image
                  source={user?.profilePhoto ? { uri: user.profilePhoto } : staticUserdata.teamLogo}
                  style={styles.stickyProfileImageInsideBadge}
                  resizeMode="cover"
                />
              </View>
            ) : (
              <Image
                source={user?.profilePhoto ? { uri: user.profilePhoto } : staticUserdata.teamLogo}
                style={styles.stickyProfileImage}
                resizeMode="cover"
              />
            )}
          </View>
          <View style={styles.stickyNameWrapper}>
            <View style={styles.stickyNameRow}>
              {(user as any)?.overallBadgeImageUrl && (
                <Image
                  source={{ uri: (user as any).overallBadgeImageUrl }}
                  style={styles.stickyNameBadge}
                />
              )}
              <View>
                <Text style={styles.stickyNameText} numberOfLines={1}>
                  {user?.fullName || user?.username || staticUserdata.teamName}
                </Text>
                <Text style={styles.stickyUsernameText} numberOfLines={1}>
                  {user?.followersCount || 0} Fans
                </Text>
              </View>
            </View>
          </View>
        </View>
        <CustomButton
          title={`Message ${unreadMessagesCount !== 0 ? `(${unreadMessagesCount})` : ''}`}
          mainStyle={styles.stickyMessageButton}
          textStyle={styles.stickyMessageButtonText}
          onPress={() => { navigate('AllMessageScreen') }}
        />
      </View>
    </Animated.View>
  ),
);

StickyHeader.displayName = 'StickyHeader';

// Memoized Sticky Tabs Component
const StickyTabs = memo(
  ({ activeTab, setActiveTab, tabsArray, styles, opacity, translateY, pointerEvents }: any) => (
    <Animated.View
      style={[
        styles.stickyTabs,
        {
          opacity,
          transform: [{ translateY }]
        }
      ]}
      pointerEvents={pointerEvents}
    >
      <CustomTopTabs
        tabs={tabsArray}
        activeIndex={activeTab}
        onTabChange={setActiveTab}
      />
    </Animated.View>
  ),
);

StickyTabs.displayName = 'StickyTabs';



// Memoized Tab Content Component
const TabContent = memo(({ activeTab, themeColor, postsData, mentionedPostsData, onCommentPress, onGuestAction, isGuest, userId, isPostsLoading, isMentionedPostsLoading, onLikesCountPress, selectedPostTypeFilter, selectedEventTag, onPostTypeFilterChange, onEventTagChange }: any) => {
  if (activeTab === 0) return <ProfileFanithComponent userId={userId} />;
  if (activeTab === 1) return <ProfileFeedComponent postsData={postsData} onCommentPress={onCommentPress} onGuestAction={onGuestAction} isGuest={isGuest} isLoading={isPostsLoading} onLikesCountPress={onLikesCountPress} showUploadButton={true} selectedPostTypeFilter={selectedPostTypeFilter} selectedEventTag={selectedEventTag} onPostTypeFilterChange={onPostTypeFilterChange} onEventTagChange={onEventTagChange} />;
  if (activeTab === 2)
    return <ProfileFeedComponent postsData={mentionedPostsData} onCommentPress={onCommentPress} onGuestAction={onGuestAction} isGuest={isGuest} isLoading={isMentionedPostsLoading} onLikesCountPress={onLikesCountPress} showUploadButton={true} selectedPostTypeFilter={selectedPostTypeFilter} selectedEventTag={selectedEventTag} onPostTypeFilterChange={onPostTypeFilterChange} onEventTagChange={onEventTagChange} />;
  return null;
});

TabContent.displayName = 'TabContent';

const ProfileDetailScreen = ({
  navigation,
  route,
}: TProfileDetailScreenStackProps) => {
  const { isFromHome } = route.params || {};
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyle(themeColor, insets.top),
    [themeColor, insets.top],
  );
  const [activeTab, setActiveTab] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;

  // Derive opacity and translate natively from scrollY
  const stickyOpacity = useMemo(() => scrollY.interpolate({
    inputRange: [STICKY_HEADER_THRESHOLD - 20, STICKY_HEADER_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  }), [scrollY]);

  const stickyTranslateY = useMemo(() => scrollY.interpolate({
    inputRange: [STICKY_HEADER_THRESHOLD - 30, STICKY_HEADER_THRESHOLD - 20, STICKY_HEADER_THRESHOLD],
    outputRange: [-600, -20, 0],
    extrapolate: 'clamp',
  }), [scrollY]);

  const staticTabsOpacity = useMemo(() => scrollY.interpolate({
    inputRange: [STICKY_HEADER_THRESHOLD - 10, STICKY_HEADER_THRESHOLD],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  }), [scrollY]);

  // Optimized scroll handler with native driver
  const handleScroll = useMemo(() => Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true }
  ), [scrollY]);
  const { user, isGuest, token } = useSelector((state: RootState) => state.AuthManager);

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

  const { data: postsResponse, isLoading: isPostsLoading } = useGetUserPostsQuery({ authorId: user?.id, postType: selectedPostType, feedType: selectedFeedType, eventTag: selectedEventTag }, { skip: !user?.id });
  const userPostsData = postsResponse?.data;
  const { data: userProfileData } = useGetUserQuery({ id: user?.id }, { skip: !user?.id })
  const unreadMessagesCount = userProfileData?.data?.unreadDmCountByPeople;

  const { data: mentionedPostsResponse, isLoading: isMentionedPostsLoading } = useGetUserPostsQuery({ authorId: user?.id, hasMentions: true, postType: selectedPostType, feedType: selectedFeedType, eventTag: selectedEventTag }, { skip: !user?.id });
  const userMentionedPostsData = mentionedPostsResponse?.data;

  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [selectedPostIdForLikes, setSelectedPostIdForLikes] = useState<string | null>(null);
  const commentSheetRef = useRef<BottomSheet>(null);
  const likesBottomSheetRef = useRef<BottomSheet>(null);
  const guestAuthSheetRef = useRef<BottomSheet>(null);
  const shareViewRef = useRef<ViewShot>(null);
  const [isSharing, setIsSharing] = useState(false);

  const handleShareProfile = useCallback(() => {
    setIsSharing(true);
    setTimeout(async () => {
      try {
        if (shareViewRef.current && shareViewRef.current.capture) {
          const uri = await shareViewRef.current.capture();
          const referralLink = user?.referralCode ? `${DEEP_LINK_URL}ref?code=${user.referralCode}` : 'https://fanith.com/app';
          const shareMessage = `Just leveled up my Fandom Score on Fanith! 🏆 Check out my latest badges and help me lead our tribe to the top of the leaderboard. 🏏 See you in the Game Room. ${referralLink}\n\nhttps://fanith.com/app`;
          await Share.open({ url: uri, message: shareMessage, failOnCancel: false });
        }
      } catch (err) {
        console.log('Error sharing profile', err);
      } finally {
        setIsSharing(false);
      }
    }, 1000); // wait for render and layout
  }, []);

  const handleCommentPress = (postId: string) => {
    setActivePostId(postId);
    commentSheetRef.current?.expand();
  };

  const handleLikesCountPress = (postId: string) => {
    setSelectedPostIdForLikes(postId);
    likesBottomSheetRef.current?.expand();
  };

  const handleGuestAction = useCallback(() => {
    guestAuthSheetRef.current?.expand();
  }, []);

  const handleStatsPress = (type: 'Fans' | 'Following' | 'Posts') => {
    if (type === 'Fans' || type === 'Following') {
      if (user?.id) {
        navigation.navigate('FollowList', {
          userId: user.id as string,
          initialTab: type === 'Fans' ? 0 : 1,
          username: user?.username || user?.fullName || 'Profile',
        });
      }
    }
  };

  // Memoize callback to prevent recreation
  const handleTabChange = useCallback((index: number) => {
    setActiveTab(index);
  }, []);

  if (!postsResponse) {
    return (
      <SafeAreaWrapper
        useSafeArea
        style={styles.mainContainer}
        statusBarColor={themeColor.primary}
      >
        <StackHeader
          title="My Profile"
          titleColor={themeColor.text}
          onBackPress={() => {
            navigateBack()
          }}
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
      {/* <StackHeader
        title="My Profile"
        titleColor={themeColor.text}
        titleStyle={{ textAlign: 'left' }}
        RightIcon={
          <SettingIcon
            fill={themeColor.text}
            width={24}
            height={24}
            stroke={themeColor.text}
          />
        }
      onRightIconPress={() => {
          navigation.navigate('SettingScreen');
        }}
      /> */}

      {/* Sticky Header - Always mounted but controlled natively */}
      <StickyHeader
        themeColor={themeColor}
        navigation={navigation}
        staticUserdata={staticUserdata}
        styles={styles}
        unreadMessagesCount={unreadMessagesCount}
        user={user}
        opacity={stickyOpacity}
        translateY={stickyTranslateY}
        pointerEvents="box-none"
        isFromHome={isFromHome}
      />

      {/* Sticky Tabs - Always mounted but controlled natively */}
      <StickyTabs
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        tabsArray={tabsArray}
        styles={styles}
        opacity={stickyOpacity}
        translateY={stickyTranslateY}
        pointerEvents="box-none"
      />

      <Animated.ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={1}
        removeClippedSubviews={true}
      >
        <ProfileDetailHeader
          item={staticUserdata}
          onStatsPress={handleStatsPress}
          unreadMessagesCount={unreadMessagesCount}
          onBackPress={() => {
            navigateBack()
          }}
          onSharePress={handleShareProfile}
        />
        <Animated.View
          style={{
            opacity: staticTabsOpacity,
            transform: [{
              translateY: scrollY.interpolate({
                inputRange: [STICKY_HEADER_THRESHOLD, STICKY_HEADER_THRESHOLD + 1],
                outputRange: [0, -1000],
                extrapolate: 'clamp'
              })
            }]
          }}
        >
          <CustomTopTabs
            tabs={tabsArray}
            activeIndex={activeTab}
            onTabChange={handleTabChange}
          />
        </Animated.View>
        <TabContent
          activeTab={activeTab}
          themeColor={themeColor}
          postsData={userPostsData}
          mentionedPostsData={userMentionedPostsData}
          onCommentPress={handleCommentPress}
          onGuestAction={handleGuestAction}
          isGuest={isGuest}
          userId={user?.id}
          isPostsLoading={isPostsLoading}
          isMentionedPostsLoading={isMentionedPostsLoading}
          onLikesCountPress={handleLikesCountPress}
          selectedPostTypeFilter={selectedPostTypeFilter}
          selectedEventTag={selectedEventTag}
          onPostTypeFilterChange={handlePostTypeFilterChange}
          onEventTagChange={handleEventTagChange}
        />
      </Animated.ScrollView>
      <CommentBottomSheet ref={commentSheetRef} postId={activePostId || ''} />
      <LikesBottomSheet ref={likesBottomSheetRef} postId={selectedPostIdForLikes || ''} />
      <GuestAuthBottomSheet ref={guestAuthSheetRef} />

      {/* Share View (Off-screen) */}
      {isSharing && (
        <View style={styles.offscreenShareView}>
          <ViewShot
            ref={shareViewRef}
            options={{ format: 'jpg', quality: 0.9 }}
            style={{ width: Dimensions.get('window').width, backgroundColor: themeColor.primary, paddingBottom: 20 }}
          >
            <ProfileDetailHeader
              item={staticUserdata}
              onStatsPress={handleStatsPress}
              unreadMessagesCount={unreadMessagesCount}
              isShareCard={true}
            />
            <ProfileFanithComponent userId={user?.id} disableAnimation={true} />
          </ViewShot>
        </View>
      )}
    </SafeAreaWrapper>
  );
};

export default ProfileDetailScreen;

const createStyle = (themeColor: themeType, safeAreaTop: number) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      // rowGap: 10,
    },
    container: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    contentContainer: {
      // paddingVertical: vs(16),
      // paddingTop: vs(20),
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
      paddingHorizontal: s(15),
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: s(0), height: vs(2) },
      shadowOpacity: 0.1,
      shadowRadius: 3,
    },
    offscreenShareView: {
      position: 'absolute',
      left: 10000,
      top: 10000,
    },
    stickyTabs: {
      position: 'absolute',
      top: safeAreaTop + 84,
      left: s(0),
      right: s(0),
      zIndex: 999,
      backgroundColor: themeColor.primary,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: s(0), height: vs(1) },
      shadowOpacity: 0.08,
      shadowRadius: 2,
    },
    stickyHeaderContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    stickyLeftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    stickyProfileImageWrapper: {
      width: s(50),
      height: vs(50),
      borderRadius: s(25),
      overflow: 'hidden',
      borderWidth: 2,
      borderColor: themeColor.text,
      backgroundColor: themeColor.primary,
      marginRight: 12,
    },
    stickyBadgeWrapper: {
      width: s(60),
      height: vs(60),
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 8,
    },
    stickyBadgeContainer: {
      width: s(60),
      height: vs(60),
      justifyContent: 'center',
      alignItems: 'center',
    },
    stickyBadgeFrame: {
      width: s(60),
      height: vs(60),
      position: 'absolute',
    },
    stickyProfileImageInsideBadge: {
      width: s(44),
      height: vs(44),
      borderRadius: s(22),
    },
    stickyProfileImage: {
      width: '100%',
      height: '100%',
    },
    stickyNameWrapper: {
      flex: 1,
      marginRight: 10,
    },
    stickyNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    stickyNameBadge: {
      width: s(24),
      height: vs(24),
    },
    stickyNameText: {
      fontSize: ms(16),
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: vs(2),
    },
    stickyUsernameText: {
      fontSize: ms(12),
      fontFamily: fontFamily.normalfont,
      color: themeColor.lightBlack,
    },
    stickyMessageButton: {
      height: vs(40),
      borderRadius: s(10),
      paddingHorizontal: s(20),
      minWidth: 100,
    },
    stickyMessageButtonText: {
      fontSize: ms(14),
      fontFamily: fontFamily.mediumfont,
      color: themeColor.white,
    },
  });

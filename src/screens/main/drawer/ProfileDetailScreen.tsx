import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Animated,
  Image,
  TouchableOpacity,
} from 'react-native';
import React, { useState, useRef, useCallback, memo } from 'react';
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
import { navigate } from '@/utils/navigation.utils';
import { useGetUserPostsQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import CommentBottomSheet from '@/components/modals/CommentBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import ProfileDetailSkeleton from '@/components/skelotens/ProfileDetailSkeleton';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';

const tabsArray = ['FANITH', 'FEED', 'MENTIONS'];
const STICKY_HEADER_THRESHOLD = 290;

const StickyHeader = memo(
  ({ themeColor, navigation, staticUserdata, styles, user, unreadMessagesCount }: any) => (
    <Animated.View style={styles.stickyHeader}>
      <View style={styles.stickyHeaderContent}>
        <View style={styles.stickyLeftSection}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{ marginRight: 10 }}
            activeOpacity={0.7}
          >
            <BackArrow fill={themeColor.text} />
          </TouchableOpacity>
          <View style={styles.stickyProfileImageWrapper}>
            <Image
              source={user?.profilePhoto ? { uri: user.profilePhoto } : staticUserdata.teamLogo}
              style={styles.stickyProfileImage}
              resizeMode="cover"
            />
          </View>
          <View style={styles.stickyNameWrapper}>
            <Text style={styles.stickyNameText} numberOfLines={1}>
              {user?.fullName || user?.username || staticUserdata.teamName}
            </Text>
            <Text style={styles.stickyUsernameText} numberOfLines={1}>
              {user?.followersCount || 0} Fans
            </Text>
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
  ({ activeTab, setActiveTab, tabsArray, styles }: any) => (
    <Animated.View style={styles.stickyTabs}>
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
const TabContent = memo(({ activeTab, themeColor, postsData, mentionedPostsData, onCommentPress, onGuestAction, isGuest, userId, isPostsLoading, isMentionedPostsLoading }: any) => {
  if (activeTab === 0) return <ProfileFanithComponent userId={userId} />;
  if (activeTab === 1) return <ProfileFeedComponent postsData={postsData} onCommentPress={onCommentPress} onGuestAction={onGuestAction} isGuest={isGuest} isLoading={isPostsLoading} />;
  if (activeTab === 2)
    return <ProfileFeedComponent postsData={mentionedPostsData} onCommentPress={onCommentPress} onGuestAction={onGuestAction} isGuest={isGuest} isLoading={isMentionedPostsLoading} />;
  return null;
});

TabContent.displayName = 'TabContent';

const ProfileDetailScreen = ({
  navigation,
}: TProfileDetailScreenStackProps) => {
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
  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const { user, isGuest } = useSelector((state: RootState) => state.AuthManager);
  const { data: postsResponse, isLoading: isPostsLoading } = useGetUserPostsQuery({ authorId: user?.id }, { skip: !user?.id });
  const userPostsData = postsResponse?.data;
  const { data: userProfileData } = useGetUserQuery({ id: user?.id }, { skip: !user?.id })
  const unreadMessagesCount = userProfileData?.data?.unreadDmCountByPeople;
  console.log("unreadMessagesCount----->", unreadMessagesCount);

  const { data: mentionedPostsResponse, isLoading: isMentionedPostsLoading } = useGetUserPostsQuery({ authorId: user?.id, hasMentions: true }, { skip: !user?.id });
  const userMentionedPostsData = mentionedPostsResponse?.data;

  const [activePostId, setActivePostId] = useState<string | null>(null);
  const commentSheetRef = useRef<BottomSheet>(null);
  const guestAuthSheetRef = useRef<BottomSheet>(null);

  const handleCommentPress = (postId: string) => {
    setActivePostId(postId);
    commentSheetRef.current?.expand();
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

  // Optimized scroll handler
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        const shouldShowSticky = offsetY > STICKY_HEADER_THRESHOLD;

        if (shouldShowSticky !== showStickyHeader) {
          setShowStickyHeader(shouldShowSticky);
        }
      },
    },
  );

  if (!postsResponse) {
    return (
      <SafeAreaWrapper
        useSafeArea
        style={styles.mainContainer}
        statusBarColor={themeColor.primary}
      >
        <StackHeader title="My Profile" titleColor={themeColor.text} />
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

      {/* Sticky Header */}
      {showStickyHeader && (
        <StickyHeader
          themeColor={themeColor}
          navigation={navigation}
          staticUserdata={staticUserdata}
          styles={styles}
          unreadMessagesCount={unreadMessagesCount}
          user={user}
        />
      )}

      {/* Sticky Tabs */}
      {showStickyHeader && (
        <StickyTabs
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          tabsArray={tabsArray}
          styles={styles}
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
        removeClippedSubviews={true}
      >
        <ProfileDetailHeader item={staticUserdata} onStatsPress={handleStatsPress} unreadMessagesCount={unreadMessagesCount} />
        {!showStickyHeader && (
          <CustomTopTabs
            tabs={tabsArray}
            activeIndex={activeTab}
            onTabChange={handleTabChange}
          />
        )}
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
        />
      </ScrollView>
      <CommentBottomSheet ref={commentSheetRef} postId={activePostId || ''} />
      <GuestAuthBottomSheet ref={guestAuthSheetRef} />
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
      paddingVertical: 16,
      paddingTop: 20,
    },
    contentContainerWithSticky: {
      paddingTop: 0,
    },
    stickyHeader: {
      position: 'absolute',
      top: safeAreaTop,
      left: 0,
      right: 0,
      zIndex: 1000,
      backgroundColor: themeColor.primary,
      paddingVertical: 12,
      paddingHorizontal: 15,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
    },
    stickyTabs: {
      position: 'absolute',
      top: safeAreaTop + 84,
      left: 0,
      right: 0,
      zIndex: 999,
      backgroundColor: themeColor.primary,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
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
      width: 50,
      height: 50,
      borderRadius: 25,
      overflow: 'hidden',
      borderWidth: 2,
      borderColor: themeColor.text,
      backgroundColor: themeColor.primary,
      marginRight: 12,
    },
    stickyProfileImage: {
      width: '100%',
      height: '100%',
    },
    stickyNameWrapper: {
      flex: 1,
      marginRight: 10,
    },
    stickyNameText: {
      fontSize: 16,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: 2,
    },
    stickyUsernameText: {
      fontSize: 12,
      fontFamily: fontFamily.normalfont,
      color: themeColor.lightBlack,
    },
    stickyMessageButton: {
      height: 40,
      borderRadius: 10,
      paddingHorizontal: 20,
      minWidth: 100,
    },
    stickyMessageButtonText: {
      fontSize: 14,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.white,
    },
  });

import { StyleSheet, View, FlatList, Text, ActivityIndicator } from 'react-native';
import React, { useMemo, useState, useRef } from 'react';
import { useFeedActions } from '@/hooks/useFeedActions';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';
import {
  PROFILE_FEED_CATEGORIES,
  profileFeedPosts,
  ProfilePost,
} from '@/utils/content.utils';
import { ScrollView, TouchableOpacity } from 'react-native';
import PostCard from './PostCard';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigateInMain } from '@/utils/navigation.utils';
import FeedFilterButtons from '@/components/layout/feedComponent/FeedFilterButtons';
import { PostTypeFilter } from '@/components/modals/FeedFilterDropdown';

const ProfileFeedComponent = ({
  postsData,
  onCommentPress,
  onGuestAction,
  isGuest,
  isLoading,
  onLikesCountPress,
  showUploadButton = false,
  selectedPostTypeFilter,
  selectedEventTag,
  onPostTypeFilterChange,
  onEventTagChange,
  onEndReached
}: {
  postsData?: any[],
  onCommentPress?: (postId: string) => void,
  onGuestAction?: () => void,
  isGuest?: boolean,
  isLoading?: boolean,
  onLikesCountPress?: (postId: string) => void,
  showUploadButton?: boolean,
  selectedPostTypeFilter?: PostTypeFilter,
  selectedEventTag?: string,
  onPostTypeFilterChange?: (type: PostTypeFilter) => void,
  onEventTagChange?: (tag: string) => void,
  onEndReached?: () => void
}) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // Fallback local state if props aren't provided
  const [localSelectedPostTypeFilter, setLocalSelectedPostTypeFilter] = useState<PostTypeFilter>('All Post');
  const [localSelectedEventTag, setLocalSelectedEventTag] = useState<string | undefined>(undefined);

  const posts = useMemo(() => postsData || (isLoading ? [] : profileFeedPosts), [postsData, isLoading]);

  const activePostTypeFilter = selectedPostTypeFilter !== undefined ? selectedPostTypeFilter : localSelectedPostTypeFilter;
  const activeEventTag = selectedEventTag !== undefined ? selectedEventTag : localSelectedEventTag;

  const handlePostTypeFilterChange = (type: PostTypeFilter) => {
    if (onPostTypeFilterChange) {
      onPostTypeFilterChange(type);
    } else {
      setLocalSelectedPostTypeFilter(type);
    }
  };

  const handleEventTagChange = (tag: string) => {
    if (onEventTagChange) {
      onEventTagChange(tag);
    } else {
      setLocalSelectedEventTag(tag === 'All Tag' ? undefined : tag);
    }
  };

  const { recordView } = useFeedActions();

  // const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
  // //   if (viewableItems.length > 0) {
  // //     const visiblePostIds = viewableItems.map((item: any) => item.item.id);
  // //     visiblePostIds.forEach((id: string) => {
  // //       recordView(id);
  // //     });
  // //   }
  // // }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50
  }).current;

  const handlePostPress = (postId: string) => {
    navigateInMain('PostDetailScreen', { postId });
  };


  const renderPost = ({ item }: { item: any }) => {
    return (
      <PostCard
        post={item}
        onCommentPress={onCommentPress}
        onGuestAction={onGuestAction}
        isGuest={isGuest}
        onPress={() => handlePostPress(item.id)}
        onLikesCountPress={onLikesCountPress}
      />
    );
  };

  return (
    <View style={styles.container}>
      <FeedFilterButtons
        selectedPostType={activePostTypeFilter}
        selectedEventTag={activeEventTag}
        onPostTypeChange={handlePostTypeFilterChange}
        onEventTagChange={handleEventTagChange}
        handleGuestAction={onGuestAction}
        showUploadButton={showUploadButton}
        excludedPostTypes={['Trending']}
      />
      {isLoading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator color={themeColor.secondery} size="large" />
        </View>
      ) : posts.length > 0 ? (
        <FlatList
          data={posts}
          renderItem={renderPost}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          // onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          onEndReached={onEndReached}
          onEndReachedThreshold={3}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No posts available</Text>
        </View>
      )}
    </View>
  );
};

export default ProfileFeedComponent;

const createStyle = (themeType: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    listContent: {
      paddingBottom: 20,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      height: 200
    },
    emptyText: {
      fontSize: fontSizes.FONT16,
      fontFamily: fontFamily.normalfont,
      color: themeType.text,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: themeType.primary,
    },
    categoriesContainer: {
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      flexDirection: 'row',
      width: '100%'
    },
    categoryTab: {
      paddingHorizontal: 15,
      paddingVertical: 7,
      borderRadius: 15,
      backgroundColor: themeType.primaryLight,
    },
    categoryTabActive: {
      backgroundColor: themeType.secondery,
    },
    categoryText: {
      color: themeType.lightBlack,
      fontSize: 14,
      fontWeight: '500',
    },
    categoryTextActive: {
      color: themeType.white,
      fontWeight: '600',
    },
  });

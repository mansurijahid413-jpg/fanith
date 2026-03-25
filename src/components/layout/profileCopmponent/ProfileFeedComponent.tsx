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

const ProfileFeedComponent = ({ postsData, onCommentPress, onGuestAction, isGuest, isLoading, onLikesCountPress, showUploadButton = false }: { postsData?: any[], onCommentPress?: (postId: string) => void, onGuestAction?: () => void, isGuest?: boolean, isLoading?: boolean, onLikesCountPress?: (postId: string) => void, showUploadButton?: boolean }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [selectedPostTypeFilter, setSelectedPostTypeFilter] = useState<PostTypeFilter>('All Post');
  const [selectedEventTag, setSelectedEventTag] = useState<string | undefined>(undefined);

  const posts = useMemo(() => postsData || (isLoading ? [] : profileFeedPosts), [postsData, isLoading]);

  const handlePostTypeFilterChange = (type: PostTypeFilter) => {
    setSelectedPostTypeFilter(type);
  };

  const handleEventTagChange = (tag: string) => {
    setSelectedEventTag(tag === 'All Tag' ? undefined : tag);
  };

  // Filter posts based on active filters
  const filteredPosts = useMemo(() => {
    if (!posts) return [];

    let filtered = posts;

    if (selectedPostTypeFilter !== 'All Post') {
      filtered = filtered.filter((post: any) => {
        if (selectedPostTypeFilter === 'Memes') return post.postType === 'MEME' || post.type === 'meme';
        if (selectedPostTypeFilter === 'Polls') return post.postType === 'POLL' || post.type === 'poll';
        if (selectedPostTypeFilter === 'Trivia') return post.postType === 'TRIVIA' || post.type === 'trivia';
        if (selectedPostTypeFilter === 'Stats') return post.postType === 'STATS' || post.type === 'stats';
        if (selectedPostTypeFilter === 'News') return post.postType === 'NEWS' || post.type === 'news';
        if (selectedPostTypeFilter === 'Analysis') return post.postType === 'ANALYSIS' || post.type === 'analysis';
        if (selectedPostTypeFilter === 'Image') return post.postType === 'IMAGE' || post.type === 'image';
        if (selectedPostTypeFilter === 'Video') return post.postType === 'VIDEO' || post.type === 'video';
        return true;
      });
    }

    if (selectedEventTag) {
      filtered = filtered.filter(post => {
        return post.eventTag?.name === selectedEventTag || post.eventTag === selectedEventTag;
      });
    }

    return filtered;
  }, [selectedPostTypeFilter, selectedEventTag, posts]);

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


  console.log(
    "filteredPosts------>", filteredPosts
  );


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
        selectedPostType={selectedPostTypeFilter}
        selectedEventTag={selectedEventTag}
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
      ) : filteredPosts.length > 0 ? (
        <FlatList
          data={filteredPosts}
          renderItem={renderPost}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          // onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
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

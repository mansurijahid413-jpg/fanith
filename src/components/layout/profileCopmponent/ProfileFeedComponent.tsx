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

const ProfileFeedComponent = ({ postsData, onCommentPress, onGuestAction, isGuest, isLoading }: { postsData?: any[], onCommentPress?: (postId: string) => void, onGuestAction?: () => void, isGuest?: boolean, isLoading?: boolean }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);

  const posts = useMemo(() => postsData || (isLoading ? [] : profileFeedPosts), [postsData, isLoading]);

  // Filter posts based on active tab
  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    switch (activeTab) {
      case 0: // All Feed
        return posts;
      case 1: // Photo Feed
        return posts.filter(post => (post.mediaType === 'IMAGE' || post.type === 'photo' || ((post.postType === 'REGULAR' || post.postType === 'MEME') && post.mediaType === 'IMAGE')));
      case 2: // Text Feed
        return posts.filter(post => (post.postType === 'REGULAR' && !post.mediaType && !post.mediaUrl) || post.type === 'text');
      case 3: // Video Feed
        return posts.filter(post => (post.mediaType === 'VIDEO' || post.type === 'video' || ((post.postType === 'REGULAR' || post.postType === 'MEME') && post.mediaType === 'VIDEO')));
      case 4: // Poll Feed
        return posts.filter(post => post.postType === 'POLL' || post.type === 'poll');
      default:
        return posts;
    }
  }, [activeTab, posts]);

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
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <FlatList
          data={PROFILE_FEED_CATEGORIES}
          renderItem={({ item: category }) => (
            <TouchableOpacity
              key={category.id}
              activeOpacity={0.7}
              style={[
                styles.categoryTab,
                activeTab === parseInt(category.id) && styles.categoryTabActive,
              ]}
              onPress={() => setActiveTab(parseInt(category.id))}
            >
              <Text
                style={[
                  styles.categoryText,
                  activeTab === parseInt(category.id) && styles.categoryTextActive,
                ]}
              >
                {category.label}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={category => category.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={[
            styles.categoriesContainer,
            { flexDirection: 'row', flexGrow: 1 }
          ]}
        />
      </View>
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

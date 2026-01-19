import { StyleSheet, View, FlatList, Text, ActivityIndicator } from 'react-native';
import React, { useMemo, useState, useRef } from 'react';
import { useFeedActions } from '@/hooks/useFeedActions';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';
import {
  profileFeedIcons,
  profileFeedPosts,
  ProfilePost,
} from '@/utils/content.utils';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import PostCard from './PostCard';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';

const ProfileFeedComponent = ({ postsData, onCommentPress, isLoading }: { postsData?: any[], onCommentPress?: (postId: string) => void, isLoading?: boolean }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);

  const posts = useMemo(() => postsData || (isLoading ? [] : profileFeedPosts), [postsData, isLoading]);

  // Filter posts based on active tab
  const filteredPosts = useMemo(() => {
    switch (activeTab) {
      case 0: // All Feed
        return posts;
      case 1: // Photo Feed
        return posts.filter(post => (post.type === 'photo' || post.mediaType === 'IMAGE'));
      case 2: // Text Feed
        return posts.filter(post => (post.type === 'text' || (!post.mediaUrl && !post.mediaType)));
      case 3: // Video Feed
        return posts.filter(post => (post.type === 'video' || post.mediaType === 'VIDEO'));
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

  const renderPost = ({ item }: { item: any }) => {
    return <PostCard post={item} onCommentPress={onCommentPress} />;
  };

  return (
    <View style={styles.container}>
      <CustomTopTabs
        tabs={profileFeedIcons}
        activeIndex={activeTab}
        onTabChange={setActiveTab}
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
  });

import { StyleSheet, View, FlatList } from 'react-native';
import React, { useMemo, useState } from 'react';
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

const ProfileFeedComponent = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);

  // Filter posts based on active tab
  const filteredPosts = useMemo(() => {
    switch (activeTab) {
      case 0: // All Feed
        return profileFeedPosts;
      case 1: // Photo Feed
        return profileFeedPosts.filter(post => post.type === 'photo');
      case 2: // Text Feed
        return profileFeedPosts.filter(post => post.type === 'text');
      case 3: // Video Feed
        return profileFeedPosts.filter(post => post.type === 'video');
      default:
        return profileFeedPosts;
    }
  }, [activeTab]);

  const renderPost = ({ item }: { item: ProfilePost }) => {
    return <PostCard post={item} />;
  };

  return (
    <View style={styles.container}>
      <CustomTopTabs
        tabs={profileFeedIcons}
        activeIndex={activeTab}
        onTabChange={setActiveTab}
      />
      <FlatList
        data={filteredPosts}
        renderItem={renderPost}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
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
  });

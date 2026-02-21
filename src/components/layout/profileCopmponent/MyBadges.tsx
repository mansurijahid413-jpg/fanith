import { FlatList, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { BadgeItem } from '@/utils/content.utils';
import FastImage from '@d11/react-native-fast-image';

interface MyBadgesProps {
  badges: BadgeItem[];
}

const MyBadges = ({ badges }: MyBadgesProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = createStyle(themeColor);
  // console.log("badges", badges);


  const renderBadgeItem = ({ item }: { item: BadgeItem }) => (
    <View style={styles.badgeContainer}>
      {item.currentBadgeImageUrl ? (
        <FastImage
          source={{ uri: item.currentBadgeImageUrl }}
          style={styles.badgeImage}
          resizeMode={FastImage.resizeMode.contain}
        />
      ) : (
        <View style={styles.badgeCircle}>
          <Text style={styles.badgeText}>{item.badgeText}</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Badges</Text>
      <FlatList
        data={badges}
        renderItem={renderBadgeItem}
        keyExtractor={item => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

export default MyBadges;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginTop: 20,
    },
    title: {
      fontSize: 18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: 15,
      paddingHorizontal: 15,
    },
    listContainer: {
      paddingHorizontal: 15,
      gap: 15,
    },
    badgeContainer: {
      alignItems: 'center',
    },
    badgeCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: '#B19777', // Bronze/Gold border
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
      elevation: 6,
    },
    badgeText: {
      fontSize: 12,
      fontFamily: fontFamily.semifont,
      color: '#FFFFFF',
      textAlign: 'center',
      paddingHorizontal: 5,
      textTransform: 'uppercase',
    },
    badgeImage: {
      width: 80,
      height: 80,
      borderRadius: 40,
      overflow: 'visible'
    },
  });

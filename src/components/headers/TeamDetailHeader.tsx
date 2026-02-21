import {
  Dimensions,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FollowIcon, UserIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import CustomButton from '../buttons/CustomButton';
import FastImage from '@d11/react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

const TeamDetailHeader = ({ item, onFollow, isFollowing }: { item?: any, onFollow?: () => void, isFollowing?: boolean }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  console.log("item", item);


  return (
    <View style={styles.container}>
      {/* <ImageBackground
        source={item.teamBackgroundImg}
        style={styles.bannerImage}
        resizeMode="cover"
      /> */}

      <View style={styles.logoContainer}>
        <LinearGradient
          colors={['#B38A2A', '#B38A2A', '#D7BF58', '#D7BF58', '#B38A2A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBorder}
        >
          <View style={styles.logoWrapper}>
            <FastImage
              source={item.teamLogo}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.teamName}>{item.teamName}</Text>
        <Text style={styles.statusText}>{item.status}</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.fans}</Text>
            <Text style={styles.statLabel}>Fans</Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.posts}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <CustomButton
            title={isFollowing ? "Following" : "Follow"}
            onPress={onFollow || (() => { })}
            mainStyle={[styles.followButton, isFollowing && { backgroundColor: themeColor.primaryLight, borderWidth: 1, borderColor: themeColor.secondery }]}
            textStyle={[styles.followButtonText, isFollowing && { color: themeColor.secondery }]}
            icon={!isFollowing && <FollowIcon width={16} height={16} fill={themeColor.white} />}
          />
        </View>
      </View>
    </View>
  );
};

export default TeamDetailHeader;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      backgroundColor: themeColor.primary,
    },
    bannerImage: {
      width: width,
      height: 100,
    },
    logoContainer: {
      alignItems: 'center',
    },
    gradientBorder: {
      width: 95,
      height: 95,
      borderRadius: 100,
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoWrapper: {
      width: 90,
      height: 90,
      borderRadius: 100,
      backgroundColor: themeColor.black,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    logo: {
      width: 90,
      height: 90,
      borderRadius: 100,
    },
    contentContainer: {
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    teamName: {
      fontSize: 16,
      color: themeColor.text,
      textAlign: 'center',
      fontFamily: fontFamily.semifont,
    },
    statusText: {
      fontSize: 14,
      color: themeColor.golderColor,
      textAlign: 'center',
      fontFamily: fontFamily.normalfont,
    },
    statsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: themeColor.primaryLight,
      borderRadius: 14,
      paddingVertical: 10,
      paddingHorizontal: 20,
      marginTop: 15,
      width: '100%',
    },
    statItem: {
      alignItems: 'center',
    },
    statValue: {
      fontSize: 18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
    },
    statLabel: {
      fontSize: 14,
      color: themeColor.text,
      textAlign: 'center',
      fontFamily: fontFamily.normalfont,
    },
    followButton: {
      width: '33%',
      height: 40,
      borderRadius: 10,
      justifyContent: 'center',
      marginTop: 0,
    },
    followButtonText: {
      color: themeColor.white,
      fontFamily: fontFamily.mediumfont,
      fontSize: 16,
    },
  });

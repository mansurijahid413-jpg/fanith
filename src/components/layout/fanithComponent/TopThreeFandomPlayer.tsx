import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import React, { useCallback, useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontSizes, width } from '@/utils/helper.utils';
import { BronzeMedal, GoldMedal, SilverMedal } from '@/assets/svg/FanithSvg';
import { navigate } from '@/utils/navigation.utils';
import { IMAGES } from '@/assets';
import { ms, s, vs } from '@/utils/responsive.utils';


interface PlayerProps {
  userId: string;
  username: string;
  points: number;
  rank: number;
  profileImage: string;
  currentBadgeImageUrl?: string;
}

interface TopThreeProps {
  data: PlayerProps[];
}

const TopThreeFandomPlayer = ({ data }: TopThreeProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { user } = useSelector((state: RootState) => state.AuthManager);

  const handleProfilePress = useCallback((userId: string) => {
    if (user?.id === userId) {
      navigate('ProfileDetailScreen');
    } else {
      navigate('OtherUserProfileDetail', { userId });
    }
  }, [user?.id]);

  const renderPlayer = (item: PlayerProps, rank: number) => {
    let size = s(70);
    let badgeSize = s(100);
    let avatarInsideBadgeSize = s(70);
    let MedalIcon = BronzeMedal;

    if (rank === 1) {
      MedalIcon = GoldMedal;
      size = s(90);
      badgeSize = s(130);
      avatarInsideBadgeSize = s(90);
    } else if (rank === 2) {
      MedalIcon = SilverMedal;
    }

    return (
      <TouchableOpacity
        style={[styles.playerContainer, rank === 1 && { paddingBottom: 20 }]}
        onPress={() => handleProfilePress(item.userId)}
      >
        <View style={styles.avatarWrapper}>
          {item.currentBadgeImageUrl ? (
            <View style={{ width: badgeSize, height: badgeSize, justifyContent: 'center', alignItems: 'center' }}>
              {/* Badge background */}
              <Image
                source={{ uri: item.currentBadgeImageUrl }}
                style={{ width: badgeSize, height: badgeSize, position: 'absolute' }}
              />

              {/* Profile on top */}
              <Image
                source={item.profileImage ? { uri: item.profileImage } : IMAGES.normalUser}
                style={{
                  width: avatarInsideBadgeSize,
                  height: avatarInsideBadgeSize,
                  borderRadius: avatarInsideBadgeSize / 2,
                }}
              />
            </View>
          ) : (
            <Image
              source={item.profileImage ? { uri: item.profileImage } : IMAGES.normalUser}
              style={[
                styles.avatar,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                },
              ]}
            />
          )}

          <View style={[styles.medalWrapper, item.currentBadgeImageUrl && { bottom: vs(-20) }]}>
            <MedalIcon width={32} height={32} />
          </View>
        </View>

        <Text style={styles.nameText} numberOfLines={1}>
          {item.username}
        </Text>
        <Text style={styles.pointsText}>{item.points} pts</Text>
      </TouchableOpacity>
    );
  };

  const rank1 = data.find(d => d.rank === 1) || data[0];
  const rank2 = data.find(d => d.rank === 2) || data[1];
  const rank3 = data.find(d => d.rank === 3) || data[2];

  return (
    <View style={styles.container}>
      {rank2 && renderPlayer(rank2, 2)}
      {rank1 && renderPlayer(rank1, 1)}
      {rank3 && renderPlayer(rank3, 3)}
    </View>
  );
};

export default TopThreeFandomPlayer;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'flex-end',
      paddingVertical: vs(20),
      paddingHorizontal: 10,
    },
    playerContainer: {
      alignItems: 'center',
      width: width * 0.28,
    },
    avatar: {
      marginBottom: 0,
      borderWidth: 2,
      borderColor: themeColor.secondery,
    },
    avatarWrapper: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    nameText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontWeight: '700',
      marginTop: 22,
      textAlign: 'center',
    },
    pointsText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT12,
      fontWeight: '400',
      textAlign: 'center',
      marginTop: 2,
      padding: 5,
      paddingHorizontal: 6,
      borderWidth: 2,
      borderColor: themeColor.secondery,
      borderRadius: 20,
    },
    medalWrapper: {
      position: 'absolute',
      alignSelf: 'center',
      bottom: -22,
    },
  });

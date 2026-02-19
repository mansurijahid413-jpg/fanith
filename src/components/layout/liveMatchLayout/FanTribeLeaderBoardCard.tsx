import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { ms, s, vs } from '@/utils/responsive.utils';

interface Team {
  id: string;
  name: string;
  logoUrl: string;
  lifetimePoints: number;
  externalTeamId?: string;
}

interface FanTribeLeaderBoardCardProps {
  item: Team;
}

const FanTribeLeaderBoardCard = ({ item }: FanTribeLeaderBoardCardProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // optional → show short name like SRH
  const shortName = item.name
    ?.split(' ')
    ?.map(w => w[0])
    ?.join('')
    ?.toUpperCase();

  return (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() =>
        navigate('TeamPediaDetailScreen', { teamId: item.externalTeamId, isFromHome: true })
      }
      activeOpacity={0.9}
    >
      {/* Logo Circle */}
      <View style={styles.logoWrapper}>
        <Image
          source={{ uri: item.logoUrl }}
          style={styles.teamLogo}
          resizeMode="contain"
        />
      </View>

      {/* Team Short Name */}
      <Text style={styles.teamName}>{shortName}</Text>

      {/* Points Pill */}
      <View style={styles.pointsPill}>
        <Text style={styles.pointsText}>{item.lifetimePoints} Pts</Text>
      </View>
    </TouchableOpacity>
  );
};

export default FanTribeLeaderBoardCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    cardContainer: {
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 18,
      backgroundColor: themeColor.primary,
    },

    /* ---------- Logo Circle ---------- */
    logoWrapper: {
      width: 80,
      height: 80,
      borderRadius: 60,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: themeColor.primary, // dark circle like screenshot
      borderWidth: 1,
      borderColor: themeColor.lightBlack,
      overflow: 'hidden',
    },

    teamLogo: {
      width: 60,
      height: 60,
    },

    /* ---------- Team Name ---------- */
    teamName: {
      fontSize: 18,
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      letterSpacing: 1.2,
    },

    /* ---------- Points Pill ---------- */
    pointsPill: {
      backgroundColor: themeColor.white,
      paddingHorizontal: s(10),
      paddingVertical: vs(2),
      borderRadius: 20,
    },

    pointsText: {
      fontSize: ms(14),
      color: themeColor.secondery,
      fontFamily: fontFamily.semifont,
    },
  });

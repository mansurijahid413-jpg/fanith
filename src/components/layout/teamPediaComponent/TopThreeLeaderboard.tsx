import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ms, s, vs } from '@/utils/responsive.utils';
import FastImage from '@d11/react-native-fast-image';
import { navigate } from '@/utils/navigation.utils';

interface Team {
  id: string;
  name: string;
  logoUrl: string;
  lifetimePoints: number;
  teamColor?: string; // secondary color
  externalTeamId: string;
  colorCode: string;
}

interface Props {
  data: Team[];
}

/**
 * Adds opacity to a hex color
 */
const withOpacity = (hex: string, opacity: number) => {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const TopThreeLeaderboard = ({ data }: Props) => {
  if (!data || data.length < 3) return null;
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);

  const [first, second, third] = data;

  const baseColor = first.teamColor || themeColor.secondery;

  return (
    <View style={styles.wrapper}>
      {/* 🥈 SECOND */}
      <TouchableOpacity style={styles.column} onPress={() => {
        navigate('TeamPediaDetailScreen', { teamId: second.externalTeamId, item: second });
      }}>
        <Text style={[styles.points, { color: themeColor.text }]}>
          2nd
        </Text>
        <View
          style={[
            styles.cardSmall,
            { backgroundColor: second?.colorCode || withOpacity(baseColor, 0.75) },
          ]}
        >
          <Text style={styles.points}>
            {second.lifetimePoints} Pts
          </Text>
          <FastImage source={{ uri: second.logoUrl }} style={styles.logoSmall} />

        </View>
      </TouchableOpacity>

      {/* 🥇 FIRST */}
      <TouchableOpacity style={styles.column} onPress={() => {
        navigate('TeamPediaDetailScreen', { teamId: first.externalTeamId, item: first });
      }}>
        <Text style={[styles.points, { color: themeColor.text }]}>
          1st
        </Text>
        <View
          style={[
            styles.cardLarge,
            { backgroundColor: first?.colorCode || baseColor },
          ]}
        >
          <Text style={styles.points}>
            {first.lifetimePoints} Pts
          </Text>
          <FastImage source={{ uri: first.logoUrl }} style={styles.logoLarge} />


        </View>
      </TouchableOpacity>

      {/* 🥉 THIRD */}
      <TouchableOpacity style={styles.column} onPress={() => {
        navigate('TeamPediaDetailScreen', { teamId: third.externalTeamId, item: third });
      }}>
        <Text style={[styles.points, { color: themeColor.text }]}>
          3rd
        </Text>
        <View
          style={[
            styles.cardMedium,
            { backgroundColor: third?.colorCode || withOpacity(baseColor, 0.55) },
          ]}
        >
          <Text style={styles.points}>
            {third.lifetimePoints} Pts
          </Text>
          <FastImage source={{ uri: third.logoUrl }} style={styles.logoSmall} />
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default TopThreeLeaderboard;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  column: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },

  /* 🥇 FIRST */
  cardLarge: {
    width: s(100),
    height: vs(130),
    borderTopLeftRadius: s(12),
    borderTopRightRadius: s(12),
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderLeftWidth: 1,
    borderColor: "#ffffff",
    shadowColor: '#facf57',
    shadowOffset: { width: 1, height: -2 },
    shadowOpacity: 4,
    shadowRadius: 2,
    elevation: 2,
  },
  logoLarge: {
    width: s(70),
    height: s(70),
    resizeMode: 'contain',
    marginBottom: vs(2),
  },

  /* 🥈 SECOND */
  cardSmall: {
    width: s(90),
    height: vs(100),
    borderTopLeftRadius: s(12),
    borderTopRightRadius: s(12),
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: vs(4),
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderLeftWidth: 1,
    borderColor: "#ffffff",
    shadowColor: '#facf57',
    shadowOffset: { width: 1, height: -2 },
    shadowOpacity: 4,
    shadowRadius: 2,
    elevation: 2,
  },

  /* 🥉 THIRD */
  cardMedium: {
    width: s(90),
    height: vs(80),
    borderTopLeftRadius: s(12),
    borderTopRightRadius: s(12),
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderLeftWidth: 1,
    borderColor: "#ffffff",
    shadowColor: '#facf57',
    shadowOffset: { width: 1, height: -2 },
    shadowOpacity: 4,
    shadowRadius: 2,
    elevation: 2,
  },
  logoSmall: {
    width: s(50),
    height: s(50),
    resizeMode: 'contain',
    // marginBottom: vs(2),
  },

  points: {
    color: '#fff',
    fontSize: ms(14),
    fontFamily: fontFamily.boldfont,
    marginTop: vs(4),
  },
});


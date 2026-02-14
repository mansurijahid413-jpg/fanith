import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ms, s, vs } from '@/utils/responsive.utils';

interface Team {
  id: string;
  name: string;
  logoUrl: string;
  lifetimePoints: number;
  teamColor?: string; // secondary color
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
      <View style={styles.column}>
        <Image source={{ uri: second.logoUrl }} style={styles.logoSmall} />
        <View
          style={[
            styles.cardSmall,
            { backgroundColor: second?.colorCode || withOpacity(baseColor, 0.75) },
          ]}
        >
          <Text style={styles.points}>
            {second.lifetimePoints} Pts
          </Text>
        </View>
      </View>

      {/* 🥇 FIRST */}
      <View style={styles.column}>
        <Image source={{ uri: first.logoUrl }} style={styles.logoLarge} />
        <View
          style={[
            styles.cardLarge,
            { backgroundColor: first?.colorCode || baseColor },
          ]}
        >
          <Text style={styles.points}>
            {first.lifetimePoints} Pts
          </Text>
        </View>
      </View>

      {/* 🥉 THIRD */}
      <View style={styles.column}>
        <Image source={{ uri: third.logoUrl }} style={styles.logoSmall} />
        <View
          style={[
            styles.cardMedium,
            { backgroundColor: third?.colorCode || withOpacity(baseColor, 0.55) },
          ]}
        >
          <Text style={styles.points}>
            {third.lifetimePoints} Pts
          </Text>
        </View>
      </View>
    </View>
  );
};

export default TopThreeLeaderboard;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: vs(12),
  },
  column: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },

  /* 🥇 FIRST */
  cardLarge: {
    width: s(100),
    height: vs(120),
    borderTopLeftRadius: s(12),
    borderTopRightRadius: s(12),
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: vs(10),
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
    height: vs(90),
    borderTopLeftRadius: s(12),
    borderTopRightRadius: s(12),
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: vs(10),
  },

  /* 🥉 THIRD */
  cardMedium: {
    width: s(90),
    height: vs(70),
    borderTopLeftRadius: s(12),
    borderTopRightRadius: s(12),
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: vs(10),
  },
  logoSmall: {
    width: s(50),
    height: s(50),
    resizeMode: 'contain',
    marginBottom: vs(2),
  },

  points: {
    color: '#fff',
    fontSize: ms(14),
    fontFamily: fontFamily.boldfont,
    marginTop: vs(4),
  },
});


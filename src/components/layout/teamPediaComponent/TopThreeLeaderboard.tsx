import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';

interface Props {
  data: any[];
}

const TopThreeLeaderboard = ({ data }: Props) => {
  if (data.length < 3) return null;

  const [first, second, third] = data;

  return (
    <View style={styles.wrapper}>
      <View style={styles.column}>
        <Image source={second.logo} style={styles.logoSmall} />
        <View
          style={[
            styles.cardSmall,
            { backgroundColor: second.teamColor || '#3A3A3A' },
          ]}
        >
          <Text style={styles.points}>{second.pts} Pts</Text>
        </View>
      </View>

      <View style={styles.column}>
        <Image source={first.logo} style={styles.logoLarge} />
        <View
          style={[
            styles.cardLarge,
            { backgroundColor: first.teamColor || '#3A3A3A' },
          ]}
        >
          <Text style={styles.points}>{first.pts} Pts</Text>
        </View>
      </View>

      <View style={styles.column}>
        <Image source={third.logo} style={styles.logoSmall} />
        <View
          style={[
            styles.cardMedium,
            { backgroundColor: third.teamColor || '#3A3A3A' },
          ]}
        >
          <Text style={styles.points}>{third.pts} Pts</Text>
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
  },
  column: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  /* CENTER (Rank 1) */
  cardLarge: {
    width: 100,
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
  },
  logoLarge: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
    marginBottom: 2,
  },

  /* LEFT (Rank 2) */
  cardSmall: {
    width: 90,
    height: 90,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
  },
  /* RIGHT (Rank 3) */
  cardMedium: {
    width: 90,
    height: 70,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
  },
  logoSmall: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
    marginBottom: 2,
  },

  points: {
    color: 'white',
    fontSize: 14,
    fontFamily: fontFamily.boldfont,
    marginTop: 4,
  },
});

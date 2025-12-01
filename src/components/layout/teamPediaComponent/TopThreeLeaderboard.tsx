import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

interface Props {
  data: any[];
}

const TopThreeLeaderboard = ({ data }: Props) => {
  if (data.length < 3) return null;

  const [first, second, third] = data;

  return (
    <View style={styles.wrapper}>
      {/* LEFT — 2nd */}
      <View
        style={[
          styles.cardSmall,
          { backgroundColor: second.teamColor || '#3A3A3A' },
        ]}
      >
        <Image source={second.logo} style={styles.logoSmall} />
        <Text style={styles.points}>{second.pts} pts</Text>
      </View>

      {/* CENTER — 1st */}
      <View
        style={[
          styles.cardLarge,
          { backgroundColor: first.teamColor || '#3A3A3A' },
        ]}
      >
        <Image source={first.logo} style={styles.logoLarge} />
        <Text style={styles.points}>{first.pts} pts</Text>
      </View>

      {/* RIGHT — 3rd */}
      <View
        style={[
          styles.cardSmall,
          { backgroundColor: third.teamColor || '#3A3A3A' },
        ]}
      >
        <Image source={third.logo} style={styles.logoSmall} />
        <Text style={styles.points}>{third.pts} pts</Text>
      </View>
    </View>
  );
};

export default TopThreeLeaderboard;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-end',
    marginBottom: 20,
  },

  /* CENTER (Rank 1) */
  cardLarge: {
    width: 110,
    height: 130,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoLarge: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },

  /* LEFT & RIGHT (Rank 2,3) */
  cardSmall: {
    width: 90,
    height: 100,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoSmall: {
    width: 45,
    height: 45,
    resizeMode: 'contain',
  },

  points: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
});

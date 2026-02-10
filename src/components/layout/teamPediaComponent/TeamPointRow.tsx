import React, { useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';

interface Props {
  item: any;
  onPress?: () => void;
}

const TeamPointRow: React.FC<Props> = ({ item, onPress }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(
    () => createStyle(themeColor, item.isSelected),
    [themeColor, item.isSelected],
  );

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.container}
    >
      {/* Sr */}
      <Text style={styles.sr}>{item.position}</Text>

      {/* Logo + Team */}
      <View style={styles.teamContainer}>
        <Image source={{ uri: item.teamLogo }} style={styles.logo} />
        <Text style={styles.teamShort}>{item.teamCode}</Text>
      </View>

      {/* M */}
      <Text style={[styles.text]}>{item.played}</Text>

      {/* W */}
      <Text style={styles.text}>{item.won}</Text>

      {/* L */}
      <Text style={styles.text}>{item.lost}</Text>

      {/* NRR */}
      <Text style={styles.text}>{item.netRunRate}</Text>

      {/* Pts */}
      <Text style={styles.pts}>{item.points} pts</Text>
    </TouchableOpacity>
  );
};

export default TeamPointRow;

const createStyle = (themeColor: themeType, isSelected: boolean) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 12,
      marginBottom: 10,
      backgroundColor: isSelected
        ? themeColor.secondery
        : themeColor.primaryLight,
    },
    sr: {
      width: 28,
      textAlign: 'center',
      color: themeColor.text,
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
    },
    teamContainer: {
      flex: 1.6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    logo: {
      width: 30,
      height: 30,
      resizeMode: 'contain',
    },
    teamShort: {
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
    },
    text: {
      flex: 1,
      textAlign: 'center',
      color: themeColor.text,
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
    },
    pts: {
      flex: 0.4,
      textAlign: 'center',
      color: themeColor.text,
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      borderWidth: 2,
      borderColor: themeColor.secondery,
      borderRadius: 20,
      marginLeft: 4,
      paddingVertical: 3,
      backgroundColor: themeColor.primary,
    },
  });

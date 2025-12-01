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
      <Text style={styles.sr}>{item.sr}</Text>

      {/* Logo + Team */}
      <View style={styles.teamContainer}>
        <Image source={item.logo} style={styles.logo} />
        <Text style={styles.teamShort}>{item.teamShort}</Text>
      </View>

      {/* M */}
      <Text style={[styles.text]}>{item.m}</Text>

      {/* W */}
      <Text style={styles.text}>{item.w}</Text>

      {/* L */}
      <Text style={styles.text}>{item.l}</Text>

      {/* NRR */}
      <Text style={styles.text}>{item.nrr}</Text>

      {/* Pts */}
      <Text style={styles.pts}>{item.pts} pts</Text>
    </TouchableOpacity>
  );
};

export default TeamPointRow;

const createStyle = (themeColor: themeType, isSelected: boolean) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 12,
      borderRadius: 12,
      marginBottom: 12,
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
      flex: 1,
      textAlign: 'center',
      color: themeColor.text,
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
    },
  });

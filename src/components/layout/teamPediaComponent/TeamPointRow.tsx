import React, { useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s, vs } from '@/utils/responsive.utils';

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

  console.log('item------>', item);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.container}
    >
      {/* Sr */}
      <Text style={styles.sr}>{item?.position}</Text>

      {/* Logo + Team */}
      <View style={styles.teamContainer}>
        <Image source={{ uri: item?.teamLogo }} style={styles.logo} />
        <Text style={styles.teamShort}>{item?.teamCode}</Text>
      </View>

      {/* M */}
      <Text style={[styles.text]}>{item?.played}</Text>

      {/* W */}
      <Text style={styles.text}>{item?.won}</Text>

      {/* L */}
      <Text style={styles.text}>{item?.lost}</Text>

      {/* NRR */}
      <Text style={styles.text}>{item?.netRunRate?.toFixed(2) || ''}</Text>

      {/* Pts */}
      <Text style={styles.pts}>{item?.points} pts</Text>
    </TouchableOpacity>
  );
};

export default TeamPointRow;

const createStyle = (themeColor: themeType, isSelected: boolean) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: vs(8),
      paddingLeft: s(12),
      paddingRight: s(5),
      borderWidth: 1,
      borderColor: themeColor.lightBlack,
      borderRadius: s(12),
      marginBottom: vs(10),
      backgroundColor: isSelected
        ? themeColor.secondery
        : themeColor.primaryLight,
    },
    sr: {
      width: s(28),
      textAlign: 'center',
      color: themeColor.text,
      fontSize: ms(14),
      fontFamily: fontFamily.normalfont,
    },
    teamContainer: {
      flex: 1.6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: s(8),
    },
    logo: {
      width: s(30),
      height: s(30),
      resizeMode: 'contain',
    },
    teamShort: {
      fontSize: ms(14),
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
    },
    text: {
      flex: 1,
      textAlign: 'center',
      color: themeColor.text,
      fontSize: ms(14),
      fontFamily: fontFamily.normalfont,
    },
    pts: {
      flex: 1.4,
      textAlign: 'center',
      textAlignVertical: 'center',
      color: themeColor.text,
      fontSize: ms(14),
      borderWidth: 2,
      borderColor: themeColor.secondery,
      borderRadius: s(20),
      marginLeft: s(4),
      paddingVertical: vs(3),
      backgroundColor: themeColor.primary,
    },
  });


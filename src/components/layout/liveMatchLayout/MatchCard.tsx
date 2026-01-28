import { IplBgImage } from '@/assets/svg/ConstantImagesSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes, width } from '@/utils/helper.utils';
import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';

import moment from 'moment';

interface TeamInfo {
  logo: any;
  runs: number;
  wickets: number;
  oversPlayed: string;
  shortName?: string;
}

interface MatchCardProps {
  teamA: TeamInfo;
  teamB: TeamInfo;
  leagueName: string;
  weekday: string;
  isLive?: boolean;
  startTime?: string;
  onPress?: () => void;
}

const MatchCard = ({
  teamA,
  teamB,
  leagueName,
  weekday,
  isLive = false,
  startTime,
  onPress,
}: MatchCardProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  console.log("teamA---->", teamA);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[StyleSheet.absoluteFillObject, { paddingVertical: 15 }]}>
        {/* <IplBgImage rectOpacity={isDarkTheme ? 0.09 : 0.2} /> */}
      </View>

      {isLive ? (
        <View style={styles.liveTag}>
          <Text style={styles.liveDot}>●</Text>
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      ) : (
        <View style={styles.liveTag}>
          <Text style={[styles.liveDot, { color: themeColor.secondery }]}>●</Text>
          <Text style={[styles.liveText, { color: themeColor.secondery }]}>UPCOMING</Text>
        </View>
      )}

      {/* MAIN CONTENT */}
      <View style={styles.row}>
        <View style={styles.teamContainer}>
          {teamA.logo && teamA.logo.uri && teamA.logo.uri.startsWith('https://cdn.sportmonks.com/') ? (
            <FastImage source={teamA.logo} style={styles.logo} />
          ) : (
            <Text style={styles.teamName}>{teamA?.shortName}</Text>
          )}
          {isLive && (
            <>
              <Text style={styles.score}>
                {teamA.runs}/{teamA.wickets}
              </Text>
              <Text style={styles.overs}>({teamA.oversPlayed})</Text>
            </>
          )}
        </View>

        <View style={styles.vsContainer}>
          <Text style={styles.vs}>V/s</Text>
        </View>

        <View style={styles.teamContainer}>
          {teamB.logo && teamB.logo.uri && teamB.logo.uri.startsWith('https://cdn.sportmonks.com/') ? (
            <FastImage source={teamB.logo} style={styles.logo} />
          ) : (
            <Text style={styles.teamName}>{teamB?.shortName}</Text>
          )}
          {isLive && (
            <>
              <Text style={styles.score}>{teamB.runs}</Text>
              <Text style={styles.overs}>({teamB.oversPlayed})</Text>
            </>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.league}>
          {isLive ? 'Enter Game Room' : `Starting at : ${moment(startTime).format('ddd, DD MMM - hh:mm A')}`}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default MatchCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    card: {
      backgroundColor: themeColor.cardBg,
      borderRadius: 15,
      marginRight: 20,
      position: 'relative',
      width: width - 50,
      borderWidth: 0,
      overflow: 'hidden',
      // minHeight: 150,
    },
    liveTag: {
      backgroundColor: '#D6D5D5',
      flexDirection: 'row',
      alignSelf: 'flex-end',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 4,
      marginBottom: 10,
      right: 10,
      top: 10,
    },
    liveDot: {
      color: themeColor.green,
      marginRight: 3,
      textAlignVertical: 'center',
      bottom: 2,
    },
    liveText: {
      color: themeColor.green,
      fontFamily: fontFamily.mediumfont,
      fontSize: 12,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'center',
      columnGap: 30,
      marginVertical: 15,
    },
    teamContainer: {
      alignItems: 'center',
    },
    logo: {
      width: 75,
      height: 55,
      resizeMode: 'contain',
      marginBottom: 4,
    },
    score: {
      color: themeColor.text,
      fontSize: 14,
      fontWeight: '700',
    },
    overs: {
      color: themeColor.text,
      fontSize: 12,
    },
    vsContainer: {
      justifyContent: 'center',
    },
    vs: {
      borderWidth: 1,
      borderColor: themeColor.text,
      paddingVertical: 2,
      paddingHorizontal: 10,
      fontFamily: fontFamily.semifont,
      fontSize: 16,
      color: themeColor.text,
      borderRadius: 8,
    },
    footer: {
      marginTop: 'auto',
      backgroundColor: themeColor.secondery,
      paddingVertical: 10,
      paddingHorizontal: 10,
    },
    league: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      lineHeight: 20,
    },
    weekday: {
      color: themeColor.white,
      marginTop: 2,
      fontFamily: fontFamily.semifont,
      fontSize: 12,
    },
    teamName: {
      fontSize: fontSizes.FONT18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text
    }
  });

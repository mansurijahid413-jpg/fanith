import { IplBgImage } from '@/assets/svg/ConstantImagesSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes } from '@/utils/helper.utils';
import { ms, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';
import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';

import moment from 'moment';
import { IMAGES } from '@/assets';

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
  status?: string;
  startTime?: string;
  isActive?: boolean;
  onPress?: () => void;
}

const MatchCard = ({
  teamA,
  teamB,
  leagueName,
  weekday,
  isLive = false,
  startTime,
  isActive = false,
  onPress,
  status,
}: MatchCardProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const cardContent = (
    <TouchableOpacity
      style={[styles.card, isActive && styles.cardActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={StyleSheet.absoluteFillObject}>
        <FastImage
          source={IMAGES.liveMatch}
          style={styles.bgImage}
          resizeMode={FastImage.resizeMode.cover}
        />
      </View>

      {/* HEADER SECTION */}
      <View style={styles.header}>
        <Text style={styles.headerText}>
          {teamA.shortName} vs {teamB.shortName} - {leagueName}
        </Text>
      </View>

      {/* MAIN CONTENT SECTION */}
      <View style={styles.contentRow}>
        {/* TEAM A */}
        <View style={styles.teamSide}>
          <View style={styles.logoCircle}>
            {teamA.logo && teamA.logo.uri ? (
              <FastImage source={teamA.logo} style={styles.logoInside} resizeMode="contain" />
            ) : (
              <Text style={styles.teamNamePlaceholder}>{teamA?.shortName}</Text>
            )}
          </View>
          <Text style={styles.scoreText}>
            {teamA.runs}/{teamA.wickets}
          </Text>
          <Text style={styles.oversText}>({teamA.oversPlayed})</Text>
        </View>

        {/* MIDDLE SECTION */}
        <View style={styles.middleCol}>
          {isLive ? (
            <View style={styles.liveBadge}>
              <Text style={styles.badgeText}>🔥 LIVE</Text>
            </View>
          ) : (
            <View style={styles.upcomingBadge}>
              <Text style={styles.badgeText}>🕒 UPCOMING</Text>
            </View>
          )}
          <View style={styles.vsBox}>
            <Text style={styles.vsText}>V/s</Text>
          </View>
        </View>

        {/* TEAM B */}
        <View style={styles.teamSide}>
          <View style={styles.logoCircle}>
            {teamB.logo && teamB.logo.uri ? (
              <FastImage source={teamB.logo} style={styles.logoInside} resizeMode="contain" />
            ) : (
              <Text style={styles.teamNamePlaceholder}>{teamB?.shortName}</Text>
            )}
          </View>
          <Text style={styles.scoreText}>
            {teamB.runs}/{teamB.wickets}
          </Text>
          <Text style={styles.oversText}>({teamB.oversPlayed})</Text>
        </View>
      </View>

      {/* STATUS MESSAGE */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>
          {isLive ? (status || ``) : (status || `Today at ${moment(startTime).format('h:mm a')}`)}
        </Text>
      </View>

      {/* ACTION BUTTON */}
      <View style={styles.buttonWrapper}>
        <TouchableOpacity style={styles.actionButton} onPress={onPress} activeOpacity={0.8}>
          <Text style={styles.actionButtonText}>
            {isLive ? 'Enter Fan Room' : `Starts in ${moment(startTime).fromNow(true)}`}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (isActive) {
    return (
      <View style={styles.glowWrapper}>
        <View style={styles.activeBorderWrapper}>
          {cardContent}
        </View>
      </View>
    );
  }

  return cardContent;
};

export default MatchCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    glowWrapper: {
      borderRadius: s(20),
      shadowColor: '#ff2d2d',
      shadowOffset: { width: 0, height: vs(4) },
      shadowOpacity: 0.3,
      shadowRadius: s(10),
      elevation: 0,
    },
    activeBorderWrapper: {
      borderRadius: s(17),
      padding: s(1),
      marginRight: s(20),
      borderWidth: 1.2,
      borderColor: 'rgba(255, 255, 255, 0.9)',
      overflow: 'hidden',
      backgroundColor: 'transparent',
      shadowColor: '#DC3545',
      shadowOffset: { width: 0, height: vs(1) },
      shadowOpacity: 0.8,
      shadowRadius: s(8),
      elevation: 5,
    },
    card: {
      backgroundColor: 'transparent',
      borderRadius: s(15),
      marginRight: s(20),
      position: 'relative',
      width: SCREEN_WIDTH - s(50),
      borderWidth: 0,
      overflow: 'hidden',
    },
    cardActive: {
      marginRight: 0,
    },
    bgImage: {
      width: '100%',
      height: '100%',
    },
    header: {
      alignItems: 'center',
      marginTop: vs(8),
      paddingHorizontal: s(10),
    },
    headerText: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
      textAlign: 'center',
      includeFontPadding: false,
    },
    contentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: vs(2),
      paddingHorizontal: s(5),
    },
    teamSide: {
      alignItems: 'center',
      flex: 1,
    },
    logoCircle: {
      width: s(42),
      height: s(42),
      borderRadius: s(25),
      backgroundColor: themeColor.white,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: vs(4),
      overflow: 'hidden',
    },
    logoInside: {
      width: '75%',
      height: '75%',
    },
    teamNamePlaceholder: {
      fontSize: ms(14),
      fontFamily: fontFamily.boldfont,
      color: themeColor.primary,
      includeFontPadding: false,
    },
    middleCol: {
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
    },
    liveBadge: {
      backgroundColor: '#FF0000',
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: s(8),
      paddingVertical: vs(2),
      borderRadius: s(10),
      marginBottom: vs(4),
    },
    upcomingBadge: {
      backgroundColor: '#FFB800',
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: s(8),
      paddingVertical: vs(2),
      borderRadius: s(10),
      marginBottom: vs(4),
    },
    badgeText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.boldfont,
      fontSize: ms(9),
      includeFontPadding: false,
    },
    vsBox: {
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.3)',
      borderRadius: s(6),
      paddingHorizontal: s(6),
      paddingVertical: vs(1),
    },
    vsText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(11),
      includeFontPadding: false,
    },
    scoreText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.boldfont,
      fontSize: ms(16),
      includeFontPadding: false,
    },
    oversText: {
      color: 'rgba(255,255,255,0.7)',
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(11),
      includeFontPadding: false,
    },
    statusContainer: {
      alignItems: 'center',
      marginTop: vs(4),
      marginBottom: vs(8),
    },
    statusText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(12),
      includeFontPadding: false,
    },
    buttonWrapper: {
      alignItems: 'center',
      marginBottom: vs(10),
    },
    actionButton: {
      backgroundColor: themeColor.secondery,
      borderRadius: s(9),
      height: vs(38),
      paddingHorizontal: s(25),
      width: '60%',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: vs(2) },
      shadowOpacity: 0.2,
      shadowRadius: s(2.5),
      elevation: 4,
    },
    actionButtonText: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
      includeFontPadding: false,
    },
  });


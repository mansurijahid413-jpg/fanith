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
      borderRadius: 20,
      shadowColor: '#ff2d2d',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 0,
    },
    activeBorderWrapper: {
      borderRadius: 17,
      padding: 1,
      marginRight: 20,
      borderWidth: 1.2,
      borderColor: 'rgba(255, 255, 255, 0.9)',
      overflow: 'hidden',
      backgroundColor: 'transparent',
      shadowColor: '#DC3545',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.8,
      shadowRadius: 8,
      elevation: 5,
    },
    card: {
      backgroundColor: 'transparent',
      borderRadius: 15,
      marginRight: 20,
      position: 'relative',
      width: width - 50,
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
      marginTop: 8,
      paddingHorizontal: 10,
    },
    headerText: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      textAlign: 'center',
      includeFontPadding: false,
    },
    contentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
      paddingHorizontal: 5,
    },
    teamSide: {
      alignItems: 'center',
      flex: 1,
    },
    logoCircle: {
      width: 42,
      height: 42,
      borderRadius: 25,
      backgroundColor: themeColor.white,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 4,
      overflow: 'hidden',
    },
    logoInside: {
      width: '75%',
      height: '75%',
    },
    teamNamePlaceholder: {
      fontSize: 14,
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
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 10,
      marginBottom: 4,
    },
    upcomingBadge: {
      backgroundColor: '#FFB800',
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 10,
      marginBottom: 4,
    },
    badgeText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.boldfont,
      fontSize: 9,
      includeFontPadding: false,
    },
    vsBox: {
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.3)',
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 1,
    },
    vsText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.mediumfont,
      fontSize: 11,
      includeFontPadding: false,
    },
    scoreText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.boldfont,
      fontSize: 16,
      includeFontPadding: false,
    },
    oversText: {
      color: 'rgba(255,255,255,0.7)',
      fontFamily: fontFamily.mediumfont,
      fontSize: 11,
      includeFontPadding: false,
    },
    statusContainer: {
      alignItems: 'center',
      marginTop: 4,
      marginBottom: 8,
    },
    statusText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.mediumfont,
      fontSize: 12,
      includeFontPadding: false,
    },
    buttonWrapper: {
      alignItems: 'center',
      marginBottom: 10,
    },
    actionButton: {
      backgroundColor: themeColor.secondery,
      borderRadius: 9,
      height: 38,
      paddingHorizontal: 25,
      width: '60%',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 2.5,
      elevation: 4,
    },
    actionButtonText: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      includeFontPadding: false,
    },
  });

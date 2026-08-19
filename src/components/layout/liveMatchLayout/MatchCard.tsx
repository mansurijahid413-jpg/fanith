import { LiveMatchRectangle } from '@/assets/svg/MainSvg';
import { VSIcon } from '@/assets/svg/GameRoomComponentSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';
import React, { useMemo, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import MaskedView from '@react-native-masked-view/masked-view';

import moment from 'moment';
import { IMAGES } from '@/assets';

import SponsorBanner, { Sponsor } from '../SponsorBanner';

interface TeamInfo {
  logo: any;
  score?: string;
  overs?: string;
  shortName?: string;
  color?: string;
}

interface MatchCardProps {
  teamA: TeamInfo;
  teamB: TeamInfo;
  leagueName: string;
  weekday: string;
  isLive?: boolean;
  status?: string;
  statusReason?: string;
  startTime?: string;
  isActive?: boolean;
  onPress?: () => void;
  activeSponsor?: Sponsor | null;
}

const MatchCard = ({
  teamA,
  teamB,
  leagueName,
  isLive = false,
  startTime,
  isActive = false,
  onPress,
  status,
  statusReason,
  activeSponsor,
}: MatchCardProps) => {
  const { themeColor } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const blinkAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isLive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(blinkAnim, {
            toValue: 0.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(blinkAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      blinkAnim.setValue(1);
    }
  }, [isLive, blinkAnim]);

  // Handle score display logic like GameRoomCard
  const showScore = isLive || status === 'ONGOING' || status === 'LIVE';
  const teamAColor = teamA.color || '#9E1D1D';
  const teamBColor = teamB.color || '#1E5AA8';

  return (
    <View style={styles.container}>
      <View style={[styles.glowWrapper, isActive && styles.glowActive]}>
        <View style={[styles.borderWrapper, isActive && styles.borderActive]}>
          <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
            <FastImage
              source={IMAGES.liveMatch}
              style={styles.bgImage}
              resizeMode={FastImage.resizeMode.cover}
            />
          </View>

          <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.7}
          >
            <View style={styles.teamPanelLayer} pointerEvents="none">
              <View style={styles.homeTeamPanel}>
                {teamA.logo && teamA.logo.uri ? (
                  <MaskedView
                    style={styles.teamLogoBackground}
                    maskElement={
                      <LiveMatchRectangle
                        width="100%"
                        height="100%"
                        preserveAspectRatio="none"
                        fill="#FFFFFF"
                        fillOpacity={1}
                      />
                    }
                  >
                    <FastImage
                      source={teamA.logo}
                      style={styles.teamLogoBackgroundImage}
                      resizeMode="contain"
                    />
                  </MaskedView>
                ) : null}
                <LiveMatchRectangle
                  width="90%"
                  height="100%"
                  preserveAspectRatio="none"
                  fill={teamAColor}
                  fillOpacity={0.38}
                />
              </View>
              <View style={styles.awayTeamPanel}>
                {teamB.logo && teamB.logo.uri ? (
                  <MaskedView
                    style={styles.teamLogoBackground}
                    maskElement={
                      <LiveMatchRectangle
                        width="100%"
                        height="100%"
                        preserveAspectRatio="none"
                        fill="#FFFFFF"
                        fillOpacity={1}
                      />
                    }
                  >
                    <FastImage
                      source={teamB.logo}
                      style={[
                        styles.teamLogoBackgroundImage,
                        styles.awayTeamLogoBackgroundImage,
                      ]}
                      resizeMode="contain"
                    />
                  </MaskedView>
                ) : null}
                <LiveMatchRectangle
                  width="90%"
                  height="100%"
                  preserveAspectRatio="none"
                  fill={teamBColor}
                  fillOpacity={0.38}
                />
              </View>
            </View>

            <View style={styles.header}>
              <Text style={styles.headerText} numberOfLines={1}>
                {teamA.shortName} vs {teamB.shortName} - {leagueName}
              </Text>
            </View>
            {activeSponsor && <SponsorBanner sponsor={activeSponsor} containerStyle={{
            }} />}

            <View style={styles.contentRow}>
              <View style={[styles.teamSide, styles.homeTeamSide]}>
                <View style={styles.logoCircle}>
                  {teamA.logo && teamA.logo.uri ? (
                    <FastImage source={teamA.logo} style={styles.logoInside} resizeMode="contain" />
                  ) : (
                    <Text style={styles.teamNamePlaceholder}>{teamA?.shortName}</Text>
                  )}
                </View>
                <Text style={styles.teamName} numberOfLines={1}>
                  {teamA.shortName}
                </Text>
                <View style={styles.scoreContainer}>
                  {showScore && (teamA.score || teamA.overs) && (
                    <>
                      <Text style={styles.scoreText}>
                        {teamA.score}
                      </Text>
                      <Text style={styles.oversText}>{teamA.overs}</Text>
                    </>
                  )}
                </View>
              </View>

              <View style={styles.middleCol}>
                <VSIcon
                  width={s(36)}
                  height={s(36)}
                  fill={themeColor.white}
                />
                {isLive ? (
                  <Animated.View style={[styles.liveStatus, { opacity: blinkAnim }]}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveStatusText}>LIVE</Text>
                  </Animated.View>
                ) : (
                  <View style={styles.upcomingStatus}>
                    <Text style={styles.upcomingStatusText}>UPCOMING</Text>
                  </View>
                )}

              </View>


              <View style={[styles.teamSide, styles.awayTeamSide]}>
                <View style={styles.logoCircle}>
                  {teamB.logo && teamB.logo.uri ? (
                    <FastImage source={teamB.logo} style={styles.logoInside} resizeMode="contain" />
                  ) : (
                    <Text style={styles.teamNamePlaceholder}>{teamB?.shortName}</Text>
                  )}
                </View>
                <Text style={styles.teamName} numberOfLines={1}>
                  {teamB.shortName}
                </Text>
                <View style={styles.scoreContainer}>
                  {showScore && (teamB.score || teamB.overs) && (
                    <>
                      <Text style={styles.scoreText}>
                        {teamB.score}
                      </Text>
                      <Text style={styles.oversText}>{teamB.overs}</Text>
                    </>
                  )}
                </View>
              </View>
            </View>


            <View style={styles.statusContainer}>
              <Text style={styles.statusText}>
                {statusReason ? statusReason : (isLive ? (status || ``) : (`${moment(startTime).format('DD MMM, h:mm a')}`))}
              </Text>
            </View>

            <View style={styles.buttonWrapper}>
              <View style={styles.actionButton}>
                <Text style={styles.actionButtonText}>
                  {isLive ? 'Enter Fan Room' : `Starts in ${moment(startTime).fromNow(true)}`}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default MatchCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      width: SCREEN_WIDTH - s(50),
      marginRight: s(20),
    },
    glowWrapper: {
      borderRadius: s(20),
      elevation: 0,
    },
    glowActive: {
      shadowColor: themeColor.text,
      borderColor: themeColor.text,
      shadowOffset: { width: 0, height: vs(4) },
      shadowOpacity: 0.5,
      shadowRadius: s(10),
    },
    borderWrapper: {
      borderRadius: s(17),
      borderWidth: 1,
      borderColor: 'transparent',
      overflow: 'hidden',
      backgroundColor: 'transparent',
    },
    borderActive: {
      borderColor: '#FFFFFF',
      shadowColor: '#DC3545',
      shadowOffset: { width: 0, height: vs(1) },
      shadowOpacity: 0.8,
      shadowRadius: s(8),
      elevation: 5,
    },
    card: {
      backgroundColor: 'transparent',
      borderRadius: s(15),
      position: 'relative',
      width: '100%',
      borderWidth: 0,
      overflow: 'hidden',
      paddingTop: vs(31),
    },
    teamPanelLayer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: vs(108),
    },
    homeTeamPanel: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '48%',
      height: '100%',
    },
    awayTeamPanel: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: '48%',
      height: '100%',
      transform: [{ scaleX: -1 }],
    },
    teamLogoBackground: {
      position: 'absolute',
      width: '90%',
      height: '100%',
      top: 0,
      left: 0,
      opacity: 0.28,
    },
    teamLogoBackgroundImage: {
      width: '100%',
      height: '115%',
    },
    awayTeamLogoBackgroundImage: {
      transform: [{ scaleX: -1 }],
    },
    bgImage: {
      width: '100%',
      height: '100%',
    },
    header: {
      position: 'absolute',
      top: vs(8),
      left: 0,
      right: 0,
      zIndex: 5,
      alignItems: 'center',
      paddingHorizontal: s(10),
    },
    headerText: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
      textAlign: 'center',
      includeFontPadding: false,
      marginBottom: vs(3)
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
      zIndex: 2,
      top: vs(20)
    },
    homeTeamSide: {
      transform: [{ translateX: s(48) }],
    },
    awayTeamSide: {
      transform: [{ translateX: -s(48)  }],
    },
    teamName: {
      color: '#FFFFFF',
      fontFamily: fontFamily.boldfont,
      fontSize: ms(12),
      includeFontPadding: false,
      marginBottom: vs(2),
    },
    scoreContainer: {
      minHeight: vs(25),
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoCircle: {
      width: s(38),
      height: s(38),
      borderRadius: s(25),
      backgroundColor: themeColor.white,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: vs(2),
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
    liveStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: vs(4),
    },
    liveDot: {
      width: s(7),
      height: s(7),
      borderRadius: s(4),
      backgroundColor: '#00B012',
      marginRight: s(4),
    },
    liveStatusText: {
      color: '#00B012',
      fontFamily: fontFamily.boldfont,
      fontSize: ms(12),
      includeFontPadding: false,
    },
    upcomingStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: vs(4),
    },
    upcomingStatusText: {
      color: '#FFB800',
      fontFamily: fontFamily.boldfont,
      fontSize: ms(10),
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
      width: '88%',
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

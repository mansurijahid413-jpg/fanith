import { LiveMatchRectangle, PredictionIcon } from '@/assets/svg/MainSvg';
import { VSIcon } from '@/assets/svg/GameRoomComponentSvg';
import { CalenderIcon, LockIcon } from '@/assets/svg/AuthSvg';
import { SING_SCREEN_SVG } from '@/assets/svg/SettingScreenSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';
import React, { useMemo, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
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
  isPredictionCtaVisible?: boolean;
  shouldAnimatePredictionCta?: boolean;
  onPress?: () => void;
  onPredictionPress?: () => void;
  activeSponsor?: Sponsor | null;
}

const PREDICTION_CTA_WINDOW_HOURS = 24;

const MatchCard = ({
  teamA,
  teamB,
  leagueName,
  isLive = false,
  startTime,
  isActive = false,
  isPredictionCtaVisible = false,
  shouldAnimatePredictionCta = true,
  onPress,
  onPredictionPress,
  status,
  statusReason,
  activeSponsor,
}: MatchCardProps) => {
  const { themeColor } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const blinkAnim = useRef(new Animated.Value(1)).current;
  const predictionCtaAnim = useRef(new Animated.Value(0)).current;
  const [isPredictionCtaMounted, setIsPredictionCtaMounted] = useState(false);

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
  const now = moment();
  const matchStartTime = moment(startTime);
  const isUpcomingWithinPredictionWindow =
    matchStartTime.isValid() &&
    matchStartTime.isAfter(now) &&
    matchStartTime.diff(now, 'hours', true) <= PREDICTION_CTA_WINDOW_HOURS;
  const showPredictionCta =
    !isLive && isPredictionCtaVisible && isUpcomingWithinPredictionWindow;

  useEffect(() => {
    if (showPredictionCta) {
      setIsPredictionCtaMounted(true);
    }

    if (showPredictionCta && !shouldAnimatePredictionCta) {
      predictionCtaAnim.setValue(1);
      return;
    }

    const animation = Animated.timing(predictionCtaAnim, {
      toValue: showPredictionCta ? 1 : 0,
      duration: showPredictionCta ? 260 : 180,
      easing: showPredictionCta
        ? Easing.out(Easing.cubic)
        : Easing.in(Easing.cubic),
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished && !showPredictionCta) {
        setIsPredictionCtaMounted(false);
      }
    });

    return () => animation.stop();
  }, [predictionCtaAnim, shouldAnimatePredictionCta, showPredictionCta]);

  const predictionCtaAnimatedStyle = {
    opacity: predictionCtaAnim,
    height: predictionCtaAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, vs(50)],
    }),
    transform: [{
      translateY: predictionCtaAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [vs(10), 0],
      }),
    }],
  };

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


            {isLive ? (
              <View style={styles.statusContainer}>
                <Text style={styles.statusText}>
                  {statusReason || status || ''}
                </Text>
              </View>
            ) : (
              <View style={styles.upcomingDateTimeContainer}>
                <View style={styles.upcomingDateTimeItem}>
                  <CalenderIcon
                    width={s(18)}
                    height={s(18)}
                    fill={themeColor.white}
                    fillOpacity={1}
                  />
                  <Text style={styles.upcomingDateTimeText}>
                    {moment(startTime).format('MMM Do')}
                  </Text>
                </View>
                <View style={styles.upcomingDateTimeItem}>
                  <SING_SCREEN_SVG.ClockIcon
                    width={s(18)}
                    height={s(18)}
                  />
                  <Text style={styles.upcomingDateTimeText}>
                    {moment(startTime).format('h.mm a')}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.buttonWrapper}>
              <View style={[styles.actionButton, !isLive && styles.upcomingActionButton]}>
                {!isLive && (
                  <View
                    style={styles.upcomingLockOverlay}
                    pointerEvents="none"
                  >
                    <LockIcon
                      width={s(24)}
                      height={s(24)}
                      fill="#C98F94"
                      fillOpacity={1}
                    />
                  </View>
                )}
                <Text style={[
                  styles.actionButtonText,
                  !isLive && styles.upcomingActionButtonText,
                ]}>
                  {isLive ? 'Enter Fan Room' : `Starts in ${moment(startTime).fromNow(true)}`}
                </Text>
              </View>
            </View>

            {isPredictionCtaMounted && (
              <Animated.View
                style={[
                  styles.predictionCtaAnimatedWrapper,
                  predictionCtaAnimatedStyle,
                ]}
              >
                <View style={styles.predictionRow}>
                  <View style={styles.predictionCopy}>
                    <PredictionIcon
                      width={s(31)}
                      height={s(31)}
                      style={styles.predictionIcon}
                    />
                    <View style={styles.predictionTextWrapper}>
                      <Text style={styles.predictionTitle}>Today&apos;s Prediction</Text>
                      <Text style={styles.predictionSubtitle} numberOfLines={1}>
                        Start your prediction · Win up to 60 FPts
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.predictButton}
                    onPress={onPredictionPress}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Start prediction"
                  >
                    <Text style={styles.predictButtonText}>Predict</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            )}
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
      transform: [{ translateX: -s(48) }],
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
      color: themeColor.black,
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
    upcomingDateTimeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: s(9),
      marginTop: vs(4),
      marginBottom: vs(8),
    },
    upcomingDateTimeItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    upcomingDateTimeText: {
      color: themeColor.white,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(13),
      fontStyle: 'italic',
      includeFontPadding: false,
      marginLeft: s(5),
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
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: vs(2) },
      shadowOpacity: 0.2,
      shadowRadius: s(2.5),
      elevation: 4,
    },
    upcomingActionButton: {
      backgroundColor: 'rgba(157, 28, 38, 0.56)',
      position: 'relative',
      shadowOpacity: 0,
      elevation: 0,
    },
    upcomingLockOverlay: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
    },
    actionButtonText: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
      includeFontPadding: false,
    },
    upcomingActionButtonText: {
      color: 'rgba(255, 255, 255, 0.32)',
    },
    predictionCtaAnimatedWrapper: {
      overflow: 'hidden',
    },
    predictionRow: {
      minHeight: vs(50),
      paddingHorizontal: s(12),
      paddingVertical: vs(8),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: s(10),
      backgroundColor: 'rgba(10, 12, 18, 0.88)',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: 'rgba(255, 255, 255, 0.16)',
    },
    predictionCopy: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
    },
    predictionIcon: {
      marginRight: s(9),
    },
    predictionTextWrapper: {
      flex: 1,
    },
    predictionTitle: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
      includeFontPadding: false,
    },
    predictionSubtitle: {
      color: 'rgba(255, 255, 255, 0.68)',
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(8),
      includeFontPadding: false,
      marginTop: vs(2),
    },
    predictButton: {
      minWidth: s(82),
      height: vs(35),
      borderRadius: s(20),
      backgroundColor: '#A51F27',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: s(16),
    },
    predictButtonText: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: ms(14),
      includeFontPadding: false,
    },
  });

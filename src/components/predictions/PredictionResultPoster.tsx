import { AppLogo } from '@/assets/svg/AuthSvg';
import type { MatchPredictionResultSet } from '@/service/rtkQuery/types/matchPrediction.type';
import {
  getPredictionOptionPresentation,
  getPredictionResultSharePresentation,
  getSortedPredictionQuestions,
  type PredictionShareVariant,
} from '@/utils/matchPrediction.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import React, { useMemo, useRef, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type ImageStyle,
  type LayoutChangeEvent,
  type StyleProp,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

export type PredictionShareIdentity = {
  label: string;
  avatarUrl?: string | null;
};

type PredictionResultPosterProps = {
  predictionResult: MatchPredictionResultSet;
  identity: PredictionShareIdentity;
  onAssetSettled?: (assetKey: string) => void;
  onLayoutReady?: () => void;
};

type PosterPalette = {
  accent: string;
  accentBright: string;
  accentDark: string;
  glow: string;
  surface: string;
};

const POSTER_WIDTH = 360;
const POSTER_HEIGHT = 640;

const PALETTES: Record<PredictionShareVariant, PosterPalette> = {
  perfect: {
    accent: '#F4C857',
    accentBright: '#FFF0A8',
    accentDark: '#6F4705',
    glow: '#D89614',
    surface: 'rgba(66, 46, 10, 0.78)',
  },
  mixed: {
    accent: '#FF375F',
    accentBright: '#FF9AAF',
    accentDark: '#690B21',
    glow: '#B6002B',
    surface: 'rgba(76, 10, 28, 0.72)',
  },
  zero: {
    accent: '#FF6B35',
    accentBright: '#FFC09A',
    accentDark: '#6A2108',
    glow: '#C43A08',
    surface: 'rgba(76, 28, 9, 0.74)',
  },
  no_result: {
    accent: '#A6B1C2',
    accentBright: '#EFF3F8',
    accentDark: '#3C4655',
    glow: '#657184',
    surface: 'rgba(47, 55, 68, 0.78)',
  },
};

const getInitials = (value: string): string => {
  const words = value.replace(/^@/, '').trim().split(/\s+/).filter(Boolean);
  return (
    words
      .slice(0, 2)
      .map(word => word[0]?.toUpperCase())
      .join('') || 'FF'
  );
};

const RemoteImage = ({
  assetKey,
  source,
  style,
  onAssetSettled,
}: {
  assetKey: string;
  source?: string | null;
  style: StyleProp<ImageStyle>;
  onAssetSettled?: (assetKey: string) => void;
}) => {
  const [hasLoaded, setHasLoaded] = useState(false);
  const hasSettledRef = useRef(false);

  if (!source) {
    return null;
  }

  const settle = () => {
    if (hasSettledRef.current) {
      return;
    }
    hasSettledRef.current = true;
    onAssetSettled?.(assetKey);
  };

  return (
    <Image
      source={{ uri: source }}
      resizeMode="contain"
      style={[style, !hasLoaded && styles.hiddenRemoteImage]}
      onLoad={() => setHasLoaded(true)}
      onError={() => setHasLoaded(false)}
      onLoadEnd={settle}
    />
  );
};

const PosterTexture = ({ palette }: { palette: PosterPalette }) => (
  <Svg
    pointerEvents="none"
    width="100%"
    height="100%"
    viewBox="0 0 360 640"
    preserveAspectRatio="none"
    style={StyleSheet.absoluteFill}
  >
    <Defs>
      <SvgLinearGradient id="posterGlow" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor={palette.accent} stopOpacity="0.42" />
        <Stop offset="0.5" stopColor={palette.glow} stopOpacity="0.08" />
        <Stop offset="1" stopColor="#07090E" stopOpacity="0" />
      </SvgLinearGradient>
    </Defs>
    <Circle cx="316" cy="88" r="126" fill="url(#posterGlow)" />
    <Circle
      cx="52"
      cy="344"
      r="112"
      fill="none"
      stroke={palette.accent}
      strokeOpacity="0.08"
      strokeWidth="30"
    />
    <Path
      d="M-44 244 L210 10 L246 10 L-8 244 Z"
      fill={palette.accent}
      opacity="0.045"
    />
    <Path
      d="M194 640 L360 486 L360 558 L270 640 Z"
      fill={palette.accent}
      opacity="0.1"
    />
    <G opacity="0.12" stroke={palette.accentBright} strokeWidth="1">
      <Line x1="248" y1="30" x2="356" y2="30" />
      <Line x1="266" y1="38" x2="356" y2="38" />
      <Line x1="284" y1="46" x2="356" y2="46" />
      <Line x1="4" y1="564" x2="96" y2="564" />
      <Line x1="4" y1="572" x2="78" y2="572" />
      <Line x1="4" y1="580" x2="60" y2="580" />
    </G>
    <G fill={palette.accentBright} opacity="0.12">
      <Circle cx="316" cy="300" r="1.2" />
      <Circle cx="326" cy="300" r="1.2" />
      <Circle cx="336" cy="300" r="1.2" />
      <Circle cx="316" cy="310" r="1.2" />
      <Circle cx="326" cy="310" r="1.2" />
      <Circle cx="336" cy="310" r="1.2" />
      <Circle cx="316" cy="320" r="1.2" />
      <Circle cx="326" cy="320" r="1.2" />
      <Circle cx="336" cy="320" r="1.2" />
    </G>
  </Svg>
);

const TeamMark = ({
  assetKey,
  logo,
  fallback,
  onAssetSettled,
}: {
  assetKey: string;
  logo?: string | null;
  fallback: string;
  onAssetSettled?: (assetKey: string) => void;
}) => (
  <View style={styles.teamMark}>
    <LinearGradient
      colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.025)']}
      style={styles.teamMarkSurface}
    >
      <Text style={styles.teamFallbackText}>{fallback.slice(0, 3)}</Text>
      <RemoteImage
        assetKey={assetKey}
        source={logo}
        style={styles.teamLogo}
        onAssetSettled={onAssetSettled}
      />
    </LinearGradient>
    <Text style={styles.teamCode} numberOfLines={1}>
      {fallback}
    </Text>
  </View>
);

const PredictionResultPoster = ({
  predictionResult,
  identity,
  onAssetSettled,
  onLayoutReady,
}: PredictionResultPosterProps) => {
  const [canvasScale, setCanvasScale] = useState(1);
  const presentation = getPredictionResultSharePresentation(predictionResult);
  const palette = PALETTES[presentation.variant];
  const paletteStyles = useMemo(
    () =>
      StyleSheet.create({
        correctPickBorder: {
          borderColor: `${palette.accent}52`,
        },
        correctPickAnswer: {
          color: palette.accentBright,
        },
        correctPickStatus: {
          backgroundColor: palette.accent,
        },
        correctPickStatusText: {
          color: '#090A0E',
        },
        correctPickPoints: {
          color: palette.accent,
        },
      }),
    [palette],
  );
  const displayedQuestions = useMemo(
    () =>
      presentation.variant === 'no_result'
        ? []
        : getSortedPredictionQuestions(predictionResult.questions).slice(0, 3),
    [predictionResult.questions, presentation.variant],
  );
  const hiddenQuestionCount = Math.max(
    0,
    predictionResult.questions.length - displayedQuestions.length,
  );
  const leagueLabel =
    [predictionResult.leagueName, predictionResult.matchFormat]
      .filter(Boolean)
      .join(' · ') || 'FANITH MATCH';
  const identityInitials = getInitials(identity.label);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextScale = event.nativeEvent.layout.width / POSTER_WIDTH;
    setCanvasScale(nextScale);
    requestAnimationFrame(() => onLayoutReady?.());
  };

  return (
    <View
      style={styles.posterViewport}
      onLayout={handleLayout}
      accessible
      accessibilityLabel={`${presentation.headline}. ${presentation.awardedPoints} Fanith points. ${presentation.correctCount} of ${presentation.questionCount} predictions correct for ${presentation.homeTeam} versus ${presentation.awayTeam}.`}
    >
      <LinearGradient
        colors={['#07090E', '#100C12', '#080A0F']}
        locations={[0, 0.52, 1]}
        style={[styles.posterCanvas, { transform: [{ scale: canvasScale }] }]}
      >
        <PosterTexture palette={palette} />

        <View style={styles.brandRow}>
          <View style={styles.brandLockup}>
            <AppLogo width={54} height={30} />
            <View>
              <Text style={styles.brandKicker}>FANITH</Text>
              <Text style={styles.brandSubline}>PREDICTION RESULT</Text>
            </View>
          </View>
          <View
            style={[
              styles.identityChip,
              { borderColor: `${palette.accent}66` },
            ]}
          >
            <View
              style={[styles.avatar, { backgroundColor: palette.accentDark }]}
            >
              <Text style={styles.avatarFallback}>{identityInitials}</Text>
              <RemoteImage
                assetKey="avatar"
                source={identity.avatarUrl}
                style={styles.avatarImage}
                onAssetSettled={onAssetSettled}
              />
            </View>
            <Text style={styles.identityLabel} numberOfLines={1}>
              {identity.label}
            </Text>
          </View>
        </View>

        <View style={styles.matchSection}>
          <View style={styles.leagueRow}>
            <View
              style={[styles.leagueRule, { backgroundColor: palette.accent }]}
            />
            <View style={styles.leagueLogoFallback}>
              <RemoteImage
                assetKey="league"
                source={predictionResult.leagueLogo}
                style={styles.leagueLogo}
                onAssetSettled={onAssetSettled}
              />
            </View>
            <Text style={styles.leagueText} numberOfLines={1}>
              {leagueLabel.toUpperCase()}
            </Text>
            <View
              style={[styles.leagueRule, { backgroundColor: palette.accent }]}
            />
          </View>

          <View style={styles.teamsRow}>
            <TeamMark
              assetKey="homeTeam"
              logo={predictionResult.homeTeamLogo}
              fallback={presentation.homeTeam}
              onAssetSettled={onAssetSettled}
            />
            <View style={styles.versusLockup}>
              <Text style={[styles.versus, { color: palette.accent }]}>VS</Text>
              <View
                style={[styles.versusRule, { backgroundColor: palette.accent }]}
              />
            </View>
            <TeamMark
              assetKey="awayTeam"
              logo={predictionResult.awayTeamLogo}
              fallback={presentation.awayTeam}
              onAssetSettled={onAssetSettled}
            />
          </View>
        </View>

        <View style={styles.heroSection}>
          <Text style={[styles.eyebrow, { color: palette.accent }]}>
            {presentation.eyebrow}
          </Text>
          <View style={styles.scoreRow}>
            <Text style={styles.score}>{presentation.awardedPoints}</Text>
            <View style={styles.scoreUnitLockup}>
              <Text style={[styles.scoreUnit, { color: palette.accent }]}>
                FP
              </Text>
              <Text style={styles.scoreUnitCaption}>EARNED</Text>
            </View>
          </View>
          <Text style={[styles.headline, { color: palette.accentBright }]}>
            {presentation.headline}
          </Text>
          <View style={styles.resultMetaRow}>
            <View
              style={[styles.resultBadge, { backgroundColor: palette.surface }]}
            >
              <Text
                style={[
                  styles.resultBadgeValue,
                  { color: palette.accentBright },
                ]}
              >
                {presentation.correctCount}/{presentation.questionCount}
              </Text>
              <Text style={styles.resultBadgeLabel}>CORRECT</Text>
            </View>
            <Text style={styles.supportingMessage} numberOfLines={2}>
              {presentation.supportingMessage}
            </Text>
          </View>
        </View>

        {presentation.variant === 'no_result' ? (
          <View
            style={[
              styles.noResultPanel,
              { borderColor: `${palette.accent}55` },
            ]}
          >
            <Text style={styles.noResultLabel}>OFFICIAL MATCH STATUS</Text>
            <Text style={styles.noResultMessage} numberOfLines={4}>
              {presentation.supportingMessage}
            </Text>
          </View>
        ) : (
          <View style={styles.picksSection}>
            <View style={styles.picksHeader}>
              <Text style={styles.picksTitle}>MY PICKS</Text>
              <Text style={[styles.picksScore, { color: palette.accent }]}>
                {presentation.correctCount}/{presentation.questionCount} HIT
              </Text>
            </View>
            {displayedQuestions.map((question, index) => {
              const selectedOption = question.options.find(
                option => option.key === question.selectedOptionKey,
              );
              const selectedPresentation = selectedOption
                ? getPredictionOptionPresentation(
                    question,
                    selectedOption,
                    predictionResult,
                  )
                : { label: 'No pick' };
              const isCorrect = question.outcome === 'CORRECT';

              return (
                <View
                  key={question.id}
                  style={[
                    styles.pickRow,
                    isCorrect
                      ? paletteStyles.correctPickBorder
                      : styles.incorrectPickBorder,
                  ]}
                >
                  <View
                    style={[
                      styles.pickIndex,
                      { backgroundColor: palette.surface },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pickIndexText,
                        { color: palette.accentBright },
                      ]}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </Text>
                  </View>
                  <View style={styles.pickCopy}>
                    <Text style={styles.pickQuestion} numberOfLines={1}>
                      {question.questionText}
                    </Text>
                    <Text
                      style={[
                        styles.pickAnswer,
                        isCorrect && paletteStyles.correctPickAnswer,
                      ]}
                      numberOfLines={1}
                    >
                      {selectedPresentation.label}
                    </Text>
                  </View>
                  <View style={styles.pickResult}>
                    <View
                      style={[
                        styles.pickStatus,
                        isCorrect
                          ? paletteStyles.correctPickStatus
                          : styles.incorrectPickStatus,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pickStatusText,
                          isCorrect
                            ? paletteStyles.correctPickStatusText
                            : styles.incorrectPickStatusText,
                        ]}
                      >
                        {isCorrect ? '✓' : '×'}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.pickPoints,
                        isCorrect && paletteStyles.correctPickPoints,
                      ]}
                    >
                      {question.pointsAwarded} FP
                    </Text>
                  </View>
                </View>
              );
            })}
            {hiddenQuestionCount > 0 ? (
              <Text style={styles.morePicks}>
                +{hiddenQuestionCount} MORE PICKS
              </Text>
            ) : null}
          </View>
        )}

        <View style={styles.ctaSection}>
          <LinearGradient
            colors={[palette.accentDark, '#171017']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.ctaSurface, { borderColor: `${palette.accent}88` }]}
          >
            <View>
              <Text
                style={[styles.ctaHeadline, { color: palette.accentBright }]}
              >
                {presentation.challengeText}
              </Text>
              <Text style={styles.ctaSubline}>
                Make your next call on Fanith
              </Text>
            </View>
            <View
              style={[styles.ctaArrow, { backgroundColor: palette.accent }]}
            >
              <Text style={styles.ctaArrowText}>→</Text>
            </View>
          </LinearGradient>
          <Text style={styles.footerMeta}>
            FANITH.COM/APP · PLAY THE MOMENT
          </Text>
        </View>
      </LinearGradient>
      <View
        pointerEvents="none"
        style={[
          styles.responsiveBorder,
          { borderColor: `${palette.accent}5C` },
        ]}
      />
    </View>
  );
};

export default PredictionResultPoster;

const styles = StyleSheet.create({
  posterViewport: {
    width: '100%',
    aspectRatio: 9 / 16,
    overflow: 'hidden',
    backgroundColor: '#07090E',
  },
  responsiveBorder: {
    position: 'absolute',
    top: 10,
    right: 10,
    bottom: 10,
    left: 10,
    borderWidth: 1,
    borderRadius: 20,
  },
  posterCanvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: POSTER_WIDTH,
    height: POSTER_HEIGHT,
    transformOrigin: 'top left',
    paddingHorizontal: 24,
    paddingTop: 34,
    paddingBottom: 32,
  },
  hiddenRemoteImage: {
    opacity: 0,
  },
  brandRow: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 10,
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 3,
  },
  brandKicker: {
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 10,
    letterSpacing: 2.2,
    includeFontPadding: false,
  },
  brandSubline: {
    color: 'rgba(255,255,255,0.46)',
    fontFamily: fontFamily.mediumfont,
    fontSize: 6.5,
    letterSpacing: 0.9,
    marginTop: 2,
    includeFontPadding: false,
  },
  identityChip: {
    maxWidth: 126,
    minHeight: 31,
    borderWidth: 1,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.055)',
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 7,
    paddingLeft: 3,
    paddingRight: 9,
  },
  avatar: {
    width: 25,
    height: 25,
    borderRadius: 13,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallback: {
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 8,
    includeFontPadding: false,
  },
  avatarImage: {
    ...StyleSheet.absoluteFillObject,
    width: 25,
    height: 25,
    borderRadius: 13,
  },
  identityLabel: {
    flexShrink: 1,
    color: '#FFFFFF',
    fontFamily: fontFamily.semifont,
    fontSize: 8.5,
    includeFontPadding: false,
  },
  matchSection: {
    marginTop: 14,
  },
  leagueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 7,
  },
  leagueRule: {
    width: 18,
    height: 1,
    opacity: 0.7,
  },
  leagueLogoFallback: {
    width: 13,
    height: 13,
  },
  leagueLogo: {
    width: 13,
    height: 13,
  },
  leagueText: {
    maxWidth: 210,
    color: 'rgba(255,255,255,0.62)',
    fontFamily: fontFamily.semifont,
    fontSize: 7.5,
    letterSpacing: 1.4,
    includeFontPadding: false,
  },
  teamsRow: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 22,
    marginTop: 6,
  },
  teamMark: {
    width: 76,
    alignItems: 'center',
  },
  teamMarkSurface: {
    width: 45,
    height: 45,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamLogo: {
    ...StyleSheet.absoluteFillObject,
    width: 45,
    height: 45,
  },
  teamFallbackText: {
    color: 'rgba(255,255,255,0.8)',
    fontFamily: fontFamily.boldfont,
    fontSize: 10,
    includeFontPadding: false,
  },
  teamCode: {
    maxWidth: 74,
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 9,
    letterSpacing: 0.7,
    marginTop: 3,
    includeFontPadding: false,
  },
  versusLockup: {
    alignItems: 'center',
  },
  versus: {
    fontFamily: fontFamily.boldfont,
    fontSize: 17,
    fontStyle: 'italic',
    includeFontPadding: false,
  },
  versusRule: {
    width: 18,
    height: 2,
    marginTop: 2,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 5,
  },
  eyebrow: {
    fontFamily: fontFamily.boldfont,
    fontSize: 7.5,
    letterSpacing: 2.8,
    includeFontPadding: false,
  },
  scoreRow: {
    height: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 70,
    lineHeight: 76,
    letterSpacing: -4,
    includeFontPadding: false,
  },
  scoreUnitLockup: {
    alignItems: 'flex-start',
    marginLeft: 8,
    marginTop: 13,
  },
  scoreUnit: {
    fontFamily: fontFamily.boldfont,
    fontSize: 25,
    lineHeight: 27,
    includeFontPadding: false,
  },
  scoreUnitCaption: {
    color: 'rgba(255,255,255,0.4)',
    fontFamily: fontFamily.boldfont,
    fontSize: 6.5,
    letterSpacing: 1.5,
    includeFontPadding: false,
  },
  headline: {
    fontFamily: fontFamily.boldfont,
    fontSize: 20,
    letterSpacing: 0.5,
    textAlign: 'center',
    includeFontPadding: false,
  },
  resultMetaRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 10,
    marginTop: 6,
  },
  resultBadge: {
    minWidth: 64,
    height: 27,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 4,
    paddingHorizontal: 8,
  },
  resultBadgeValue: {
    fontFamily: fontFamily.boldfont,
    fontSize: 10,
    includeFontPadding: false,
  },
  resultBadgeLabel: {
    color: 'rgba(255,255,255,0.55)',
    fontFamily: fontFamily.semifont,
    fontSize: 6.5,
    letterSpacing: 0.6,
    includeFontPadding: false,
  },
  supportingMessage: {
    maxWidth: 174,
    color: 'rgba(255,255,255,0.66)',
    fontFamily: fontFamily.mediumfont,
    fontSize: 8.5,
    lineHeight: 12,
    includeFontPadding: false,
  },
  picksSection: {
    marginTop: 13,
  },
  picksHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  picksTitle: {
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 8,
    letterSpacing: 1.7,
    includeFontPadding: false,
  },
  picksScore: {
    fontFamily: fontFamily.boldfont,
    fontSize: 7,
    letterSpacing: 0.8,
    includeFontPadding: false,
  },
  pickRow: {
    minHeight: 42,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.045)',
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
    marginBottom: 5,
    paddingVertical: 6,
    paddingHorizontal: 7,
  },
  incorrectPickBorder: {
    borderColor: 'rgba(255,255,255,0.1)',
  },
  pickIndex: {
    width: 27,
    height: 27,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickIndexText: {
    fontFamily: fontFamily.boldfont,
    fontSize: 9,
    includeFontPadding: false,
  },
  pickCopy: {
    flex: 1,
  },
  pickQuestion: {
    color: 'rgba(255,255,255,0.47)',
    fontFamily: fontFamily.mediumfont,
    fontSize: 7,
    includeFontPadding: false,
  },
  pickAnswer: {
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 10,
    marginTop: 2,
    includeFontPadding: false,
  },
  pickResult: {
    minWidth: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    columnGap: 4,
  },
  pickStatus: {
    width: 17,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  incorrectPickStatus: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  pickStatusText: {
    fontFamily: fontFamily.boldfont,
    fontSize: 10,
    lineHeight: 12,
    includeFontPadding: false,
  },
  incorrectPickStatusText: {
    color: '#FFFFFF',
  },
  pickPoints: {
    color: 'rgba(255,255,255,0.43)',
    fontFamily: fontFamily.boldfont,
    fontSize: 7.5,
    includeFontPadding: false,
  },
  morePicks: {
    color: 'rgba(255,255,255,0.44)',
    fontFamily: fontFamily.boldfont,
    fontSize: 6.5,
    letterSpacing: 1,
    textAlign: 'right',
    marginTop: 1,
    includeFontPadding: false,
  },
  noResultPanel: {
    minHeight: 144,
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.045)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    padding: 22,
  },
  noResultLabel: {
    color: 'rgba(255,255,255,0.44)',
    fontFamily: fontFamily.boldfont,
    fontSize: 7.5,
    letterSpacing: 1.6,
    includeFontPadding: false,
  },
  noResultMessage: {
    color: '#FFFFFF',
    fontFamily: fontFamily.semifont,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 12,
    includeFontPadding: false,
  },
  ctaSection: {
    marginTop: 'auto',
  },
  ctaSurface: {
    minHeight: 49,
    borderWidth: 1,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  ctaHeadline: {
    fontFamily: fontFamily.boldfont,
    fontSize: 10,
    letterSpacing: 0.8,
    includeFontPadding: false,
  },
  ctaSubline: {
    color: 'rgba(255,255,255,0.58)',
    fontFamily: fontFamily.mediumfont,
    fontSize: 7.5,
    marginTop: 3,
    includeFontPadding: false,
  },
  ctaArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaArrowText: {
    color: '#090A0E',
    fontFamily: fontFamily.boldfont,
    fontSize: 16,
    lineHeight: 18,
    includeFontPadding: false,
  },
  footerMeta: {
    color: 'rgba(255,255,255,0.32)',
    fontFamily: fontFamily.semifont,
    fontSize: 6,
    letterSpacing: 1.2,
    textAlign: 'center',
    marginTop: 7,
    includeFontPadding: false,
  },
});

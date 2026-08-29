import type { themeType } from '@/interface/theme.type';
import { VSIcon } from '@/assets/svg/GameRoomComponentSvg';
import NeonBorder from '@/components/common/NeonBorder';
import type { MatchPredictionResultSet } from '@/service/rtkQuery/types/matchPrediction.type';
import type { PredictionCountdown } from '@/utils/matchPrediction.utils';
import {
  getPredictionResultPresentation,
  getSortedPredictionQuestions,
} from '@/utils/matchPrediction.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type PredictionResultCardProps = {
  predictionResult: MatchPredictionResultSet;
  expiryCountdown: PredictionCountdown;
  isSharing: boolean;
  onShare: () => void;
  themeColor: themeType;
};

const TeamLogo = ({
  source,
  fallback,
}: {
  source?: string | null;
  fallback: string;
}) =>
  source ? (
    <Image
      source={{ uri: source }}
      style={styles.teamLogo}
      resizeMode="contain"
    />
  ) : (
    <View style={styles.teamFallback}>
      <Text style={styles.teamFallbackText}>{fallback.slice(0, 3)}</Text>
    </View>
  );

const PredictionResultCard = ({
  predictionResult,
  expiryCountdown,
  isSharing,
  onShare,
  themeColor,
}: PredictionResultCardProps) => {
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const presentation = getPredictionResultPresentation(predictionResult);
  const questions = getSortedPredictionQuestions(predictionResult.questions);
  const homeTeam =
    predictionResult.homeTeamShortCode ||
    predictionResult.homeTeamName ||
    'Home';
  const awayTeam =
    predictionResult.awayTeamShortCode ||
    predictionResult.awayTeamName ||
    'Away';
  const questionCount = questions.length;
  const summaryMessage = presentation.isNoResult
    ? presentation.message
    : predictionResult.correctCount === 0
      ? 'No correct predictions this time. The next match is yours.'
      : `You got ${predictionResult.correctCount} of ${questionCount} predictions correct!\nGreat job!`;
  const matchResultMessage =
    predictionResult.settlementNote || presentation.message;

  return (
    <View style={styles.cardShell}>
      <View style={styles.card}>
        <NeonBorder
          borderColor={themeColor.white}
          borderRadius={22}
          glow='medium'
        />
        <View style={styles.cardContent}>
          <View style={styles.expiryRow}>
            <Text style={styles.expiryLabel}>
              {expiryCountdown.isLocked
                ? 'Results expired'
                : 'Results disappear in'}
            </Text>
            <Text
              style={[
                styles.expiryClock,
                expiryCountdown.isLocked && styles.expiryClockLocked,
              ]}
            >
              {expiryCountdown.isLocked ? 'CLOSED' : expiryCountdown.label}
            </Text>
          </View>

          <View style={styles.teamsRow}>
            <View style={styles.team}>
              <TeamLogo
                source={predictionResult.homeTeamLogo}
                fallback={homeTeam}
              />
            </View>
            <VSIcon width={40} height={40} fill={themeColor.white} />
            <View style={styles.team}>
              <TeamLogo
                source={predictionResult.awayTeamLogo}
                fallback={awayTeam}
              />
            </View>
          </View>

          <View style={styles.resultCopy}>
            <Text
              style={[
                styles.resultTitle,
                presentation.isNoResult
                  ? styles.noResultTitle
                  : styles.settledTitle,
              ]}
            >
              {presentation.isNoResult ? presentation.title : 'Match ended'}
            </Text>
            <Text style={styles.resultMessage}>{matchResultMessage}</Text>
          </View>

          {!presentation.isNoResult ? (
            <>
              <View style={styles.divider} />
              <View style={styles.questionsHeader}>
                <Text style={styles.questionsHeaderText}>
                  Questions for the match
                </Text>
                <Text style={styles.questionsHeaderText}>My Predictions</Text>
              </View>
              <View style={styles.questions}>
                {questions.map((question, index) => {
                  const selectedOption = question.options.find(
                    option => option.key === question.selectedOptionKey,
                  );
                  const isCorrect = question.outcome === 'CORRECT';
                  return (
                    <View key={question.id} style={styles.questionRow}>
                      <Text style={styles.questionText} numberOfLines={2}>
                        {index + 1}. {question.questionText}
                      </Text>
                      <View style={styles.answerColumn}>
                        <View style={styles.answerPill}>
                          <NeonBorder
                            borderColor={isCorrect ? '#ffffffff' : '#ffffffff'}
                            borderRadius={18}
                            borderWidth={2}
                            glow="medium"
                            isGreen={isCorrect}
                          />
                          <Text style={styles.answerText} numberOfLines={1}>
                            {selectedOption?.meta?.shortCode ||
                              selectedOption?.label ||
                              '—'}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.awardedPoints,
                            isCorrect
                              ? styles.correctPoints
                              : styles.incorrectPoints,
                          ]}
                        >
                          {question.pointsAwarded} FP
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </>
          ) : null}

          <View style={styles.summaryRow}>
            <Text style={styles.totalPoints}>
              {presentation.awardedPoints} FP
            </Text>
            <Text style={styles.summaryMessage}>{summaryMessage}</Text>
          </View>
          <TouchableOpacity
            disabled={isSharing}
            onPress={onShare}
            style={[
              styles.shareButton,
              isSharing && styles.shareButtonDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Share prediction result"
          >
            {isSharing ? (
              <ActivityIndicator color={themeColor.white} />
            ) : (
              <Text style={styles.shareButtonText}>Share</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default PredictionResultCard;

const styles = StyleSheet.create({
  teamLogo: {
    width: 78,
    height: 78,
  },
  teamFallback: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2E3138',
  },
  teamFallbackText: {
    color: '#FFFFFF',
    fontFamily: fontFamily.semifont,
    fontSize: 13,
    includeFontPadding: false,
  },
});

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    cardShell: {
      padding: 12,
    },
    card: {
      position: 'relative',
      borderRadius: 22,
      backgroundColor: theme.cardBg,
      overflow: 'visible',
      paddingHorizontal: 20,
      paddingVertical: 10
    },
    cardContent: {
      position: 'relative',
      zIndex: 2,
    },
    expiryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 8,
    },
    expiryLabel: {
      color: theme.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: 15,
      includeFontPadding: false,
    },
    expiryClock: {
      color: theme.white,
      fontFamily: fontFamily.dseg7ClassicRegular,
      fontSize: 22,
      textShadowColor: 'rgba(255, 20, 48, 1)',
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 12,
      includeFontPadding: false,
    },
    expiryClockLocked: {
      color: theme.lightText,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      textShadowColor: 'transparent',
      textShadowRadius: 0,
    },
    teamsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: 10,
      // marginTop: 16,
    },
    team: {
      flex: 1,
      alignItems: 'center',
    },
    resultCopy: {
      alignItems: 'center',
      rowGap: 6,
      // marginTop: 12,
    },
    resultTitle: {
      fontFamily: fontFamily.boldfont,
      fontSize: 18,
      textAlign: 'center',
      includeFontPadding: false,
    },
    settledTitle: {
      color: theme.green,
    },
    noResultTitle: {
      color: theme.red,
    },
    resultMessage: {
      color: theme.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 21,
      includeFontPadding: false,
    },
    divider: {
      height: 1,
      backgroundColor: theme.borderColor,
      marginVertical: 10,
    },
    questionsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    questionsHeaderText: {
      flex: 1,
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      includeFontPadding: false,
    },
    questions: {
      rowGap: 14,
      marginTop: 10,
    },
    questionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 10,
    },
    questionText: {
      flex: 1,
      color: theme.text,
      fontFamily: fontFamily.normalfont,
      fontSize: 13,
      fontStyle: 'italic',
      lineHeight: 19,
      includeFontPadding: false,
    },
    answerColumn: {
      width: 118,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      columnGap: 7,
    },
    answerPill: {
      position: 'relative',
      maxWidth: 92,
      minWidth: 72,
      minHeight: 34,
      borderRadius: 18,
      paddingHorizontal: 10,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'visible',
    },
    answerText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 12,
      zIndex: 2,
      includeFontPadding: false,
    },
    awardedPoints: {
      width: 36,
      fontFamily: fontFamily.semifont,
      fontSize: 12,
      includeFontPadding: false,
    },
    correctPoints: {
      color: theme.green,
    },
    incorrectPoints: {
      color: theme.red,
    },
    summaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 14,
      borderTopWidth: 1,
      borderTopColor: theme.borderColor,
      marginTop: 18,
      paddingTop: 16,
    },
    totalPoints: {
      minWidth: 64,
      color: theme.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: 26,
      includeFontPadding: false,
    },
    summaryMessage: {
      flex: 1,
      color: theme.golderColor,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      fontStyle: 'italic',
      textAlign: 'center',
      lineHeight: 20,
      includeFontPadding: false,
    },
    shareButton: {
      minHeight: 52,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.secondery,
      marginTop: 18,
    },
    shareButtonDisabled: {
      opacity: 0.7,
    },
    shareButtonText: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: 18,
      includeFontPadding: false,
    },
  });

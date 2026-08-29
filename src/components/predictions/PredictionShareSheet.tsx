import type { themeType } from '@/interface/theme.type';
import type {
  PredictionQuestion,
  UpcomingPredictionSet,
} from '@/service/rtkQuery/types/matchPrediction.type';
import { formatPredictionDateTime, getQuestionSelection } from '@/utils/matchPrediction.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fontSizes } from '@/utils/helper.utils';
import { PredictionIcon } from '@/assets/svg/MainSvg';
import { VSIcon } from '@/assets/svg/GameRoomComponentSvg';

type PredictionShareSheetProps = {
  visible: boolean;
  predictionSet: UpcomingPredictionSet | null;
  draftAnswers: Record<string, string> | undefined;
  onClose: () => void;
  onShare: () => void;
  isSharing: boolean;
  themeColor: themeType;
};

const getAnswerLabel = (
  question: PredictionQuestion,
  draftAnswers: Record<string, string> | undefined,
): string => {
  const selectedOptionKey = getQuestionSelection(question, draftAnswers);
  const option = question.options.find(item => item.key === selectedOptionKey);
  return option?.meta?.shortCode || option?.label || '—';
};

const TeamLogo = ({
  logo,
  fallback,
  styles,
}: {
  logo?: string | null;
  fallback: string;
  styles: ReturnType<typeof createStyles>;
}) => {
  const [hasImageError, setHasImageError] = useState(false);

  if (!logo || hasImageError) {
    return (
      <View style={styles.teamLogoFallback}>
        <Text style={styles.teamLogoFallbackText}>{fallback.slice(0, 3)}</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: logo }}
      style={styles.teamLogo}
      resizeMode="contain"
      onError={() => setHasImageError(true)}
      accessibilityLabel={`${fallback} logo`}
    />
  );
};

const PredictionShareSheet = ({
  visible,
  predictionSet,
  draftAnswers,
  onClose,
  onShare,
  isSharing,
  themeColor,
}: PredictionShareSheetProps) => {
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);

  if (!predictionSet) {
    return null;
  }

  const homeTeam = predictionSet.homeTeamShortCode || predictionSet.homeTeamName || 'Home';
  const awayTeam = predictionSet.awayTeamShortCode || predictionSet.awayTeamName || 'Away';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={isSharing ? undefined : onClose}
    >
      <Pressable style={styles.backdrop} onPress={isSharing ? undefined : onClose}>
        <Pressable
          style={styles.sheet}
          onPress={event => event.stopPropagation()}
          accessibilityViewIsModal
        >
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <PredictionIcon />
              <Text style={styles.title}>My Predictions</Text>
            </View>

            <TouchableOpacity
              disabled={isSharing}
              onPress={onClose}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Close prediction share sheet"
            >
              <Text style={styles.close}>×</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>Think you can outpredict your friends? Share your prediction!</Text>

          <View style={styles.shareCard}>
            <View style={styles.matchTeamsRow}>
              <TeamLogo
                logo={predictionSet.homeTeamLogo}
                fallback={homeTeam}
                styles={styles}
              />
              <VSIcon width={42} height={42} fill={themeColor.text} />
              <TeamLogo
                logo={predictionSet.awayTeamLogo}
                fallback={awayTeam}
                styles={styles}
              />
            </View>
            <Text style={styles.matchDate}>{formatPredictionDateTime(predictionSet.scheduledStartTime)}</Text>
            <View style={styles.answersDivider} />
            {predictionSet.questions.map((question, index) => (
              <View key={question.id} style={styles.answerRow}>
                <Text style={styles.answerQuestion} numberOfLines={2}>
                  {index + 1}. {question.questionText}
                </Text>
                <Text style={styles.answerValue}>
                  {getAnswerLabel(question, draftAnswers)}
                </Text>
              </View>
            ))}
          </View>

          <Text style={styles.challenge}>I’ve made my predictions! Can you beat it?</Text>
          <TouchableOpacity
            disabled={isSharing}
            onPress={onShare}
            style={[styles.shareButton, isSharing && styles.shareButtonDisabled]}
            accessibilityRole="button"
            accessibilityLabel="Share and challenge friends"
          >
            {isSharing ? (
              <ActivityIndicator color={themeColor.white} />
            ) : (
              <Text style={styles.shareButtonText}>Share & Challenge</Text>
            )}
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default PredictionShareSheet;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      padding: 18,
    },
    sheet: {
      width: '100%',
      maxWidth: 390,
      maxHeight: '88%',
      borderWidth: 1,
      borderColor: theme.lightBlack,
      borderRadius: 20,
      backgroundColor: theme.primary,
      padding: 20,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 8,
    },
    title: {
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: fontSizes.FONT20,
      includeFontPadding: false,
    },
    close: {
      color: theme.text,
      fontFamily: fontFamily.lightfont,
      fontSize: 42,
      lineHeight: 42,
      includeFontPadding: false,
    },
    subtitle: {
      color: theme.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: 16,
      fontStyle: 'italic',
      lineHeight: 24,
      marginTop: 12,
      includeFontPadding: false,
    },
    shareCard: {
      borderWidth: 1,
      borderColor: theme.lightBlack,
      borderRadius: 16,
      backgroundColor: theme.primary,
      padding: 18,
      marginTop: 22,
      rowGap: 12,
    },
    matchTeamsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 22,
    },
    teamLogo: {
      width: 76,
      height: 76,
    },
    teamLogoFallback: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: theme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    teamLogoFallbackText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      includeFontPadding: false,
    },
    matchDate: {
      color: theme.lightText,
      fontFamily: fontFamily.mediumfont,
      fontSize: 13,
      textAlign: 'center',
      includeFontPadding: false,
    },
    answersDivider: {
      height: 1,
      backgroundColor: theme.lightBlack,
    },
    answerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 10,
    },
    answerQuestion: {
      flex: 1,
      color: theme.text,
      fontFamily: fontFamily.normalfont,
      fontSize: 13,
      includeFontPadding: false,
    },
    answerValue: {
      maxWidth: '27%',
      color: theme.white,
      fontFamily: fontFamily.semifont,
      borderWidth: 1,
      borderColor: theme.text,
      paddingHorizontal: 10,
      borderRadius: 10,
      paddingVertical: 6,
      fontSize: 13,
      textAlign: 'right',
      includeFontPadding: false,
    },
    challenge: {
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 20,
      textAlign: 'center',
      lineHeight: 26,
      marginTop: 22,
      includeFontPadding: false,
    },
    shareButton: {
      minHeight: 52,
      borderRadius: 14,
      backgroundColor: theme.secondery,
      alignItems: 'center',
      justifyContent: 'center',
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

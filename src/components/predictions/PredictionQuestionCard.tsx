import type { themeType } from '@/interface/theme.type';
import type {
  PredictionMatchSummary,
  PredictionOption,
  PredictionQuestion,
} from '@/service/rtkQuery/types/matchPrediction.type';
import { getPredictionOptionPresentation } from '@/utils/matchPrediction.utils';
import React, { useMemo } from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes } from '@/utils/helper.utils';

const QUESTION_ILLUSTRATIONS: Partial<
  Record<PredictionQuestion['questionType'], ImageSourcePropType>
> = {
  MATCH_WINNER: require('@/assets/images/questionImg/matchWinner.png'),
  FIRST_INNINGS_RUNS: require('@/assets/images/questionImg/firstInning.png'),
  TOTAL_MATCH_WICKETS: require('@/assets/images/questionImg/totalWicket.png'),
};

type PredictionQuestionCardProps = {
  question: PredictionQuestion;
  match?: PredictionMatchSummary;
  selectedOptionKey?: string;
  disabled: boolean;
  onSelectOption: (questionId: string, optionKey: string) => void;
  themeColor: themeType;
};

const OptionContent = ({
  option,
  question,
  match,
}: {
  option: PredictionOption;
  question: PredictionQuestion;
  match?: PredictionMatchSummary;
}) => {
  const presentation = getPredictionOptionPresentation(question, option, match);

  return (
    <View style={styles.optionContent}>
      {presentation.logo ? (
        <Image
          source={{ uri: presentation.logo }}
          style={styles.optionLogo}
          resizeMode="contain"
        />
      ) : null}
      <Text style={styles.optionText} numberOfLines={2}>
        {presentation.label}
      </Text>
    </View>
  );
};

const PredictionQuestionCard = ({
  question,
  match,
  selectedOptionKey,
  disabled,
  onSelectOption,
  themeColor,
}: PredictionQuestionCardProps) => {
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const questionIllustration = QUESTION_ILLUSTRATIONS[question.questionType];

  return (
    <View style={styles.card}>
      <View
        style={
          questionIllustration ? styles.cardContentWithIllustration : undefined
        }
      >
        {questionIllustration ? (
          <Image
            source={questionIllustration}
            style={styles.questionIllustration}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        ) : null}
        <View style={styles.questionContent}>
          <View style={styles.headingRow}>
            <Text style={styles.question}>{question.questionText}</Text>
            <Text style={styles.points}>{question.points} FP</Text>
          </View>
          <View style={styles.options}>
            {question.options.map(option => {
              const isSelected = option.key === selectedOptionKey;
              return (
                <TouchableOpacity
                  key={option.key}
                  disabled={disabled}
                  activeOpacity={0.82}
                  onPress={() => onSelectOption(question.id, option.key)}
                  style={[
                    styles.option,
                    isSelected && styles.selectedOption,
                    disabled && styles.disabledOption,
                  ]}
                  accessibilityRole="radio"
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected: isSelected, disabled }}
                >
                  <OptionContent
                    option={option}
                    question={question}
                    match={match}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
};

export default PredictionQuestionCard;

const styles = StyleSheet.create({
  optionContent: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
  },
  optionLogo: {
    width: 28,
    height: 28,
    flexShrink: 0,
  },
  optionText: {
    flexShrink: 1,
    color: '#FFFFFF',
    fontFamily: fontFamily.semifont,
    fontSize: fontSizes.FONT12,
    textAlign: 'center',
    includeFontPadding: false,
  },
});

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    card: {
      borderWidth: 0.7,
      borderRadius: 16,
      borderColor: theme.lightGray,
      backgroundColor: theme.primary,
      padding: 12,
      rowGap: 12,
    },
    cardContentWithIllustration: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 8,
    },
    questionIllustration: {
      width: 64,
      height: 74,
    },
    questionContent: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      rowGap: 12,
    },
    headingRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      minWidth: 0,
      columnGap: 12,
    },
    question: {
      flex: 1,
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: fontSizes.FONT12,
      includeFontPadding: false,
    },
    points: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: 13,
      includeFontPadding: false,
    },
    options: {
      width: '100%',
      minWidth: 0,
      flexDirection: 'row',
      gap: 10,
    },
    option: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      minHeight: 40,
      borderWidth: 0.4,
      borderColor: theme.gray,
      borderRadius: 12,
      paddingHorizontal: 6,
      paddingVertical: 6,
      justifyContent: 'center',
      overflow: 'hidden',
    },
    selectedOption: {
      borderColor: theme.text,
      borderWidth: 1,

      backgroundColor: theme.primaryLight,
    },
    disabledOption: {
      opacity: 0.7,
    },
  });

import type { themeType } from '@/interface/theme.type';
import type { PredictionCountdown as PredictionCountdownValue } from '@/utils/matchPrediction.utils';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';

type PredictionCountdownProps = {
  countdown: PredictionCountdownValue;
  themeColor: themeType;
};

const PredictionCountdown = ({
  countdown,
  themeColor,
}: PredictionCountdownProps) => {
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);

  return (
    <View
      style={styles.container}
      accessibilityRole="text"
      accessibilityLabel={
        countdown.isLocked
          ? 'Predictions closed'
          : `Prediction closes in ${countdown.label}`
      }
    >
      <Text style={styles.label}>
        {countdown.isLocked ? 'Predictions Closed' : 'Prediction Closes In'}
      </Text>
      <Text style={[styles.clock, countdown.isLocked && styles.clockLocked]}>
        {countdown.isLocked ? 'CLOSED' : countdown.label}
      </Text>
    </View>
  );
};

export default PredictionCountdown;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    container: {
      minHeight: 68,
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: 14,
      backgroundColor: theme.cardBg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 12,
      paddingHorizontal: 16,
    },
    label: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 16,
      includeFontPadding: false,
    },
    clock: {
      color: theme.white,
      fontFamily: fontFamily.dseg7ClassicRegular,
      fontSize: 24,
    textShadowColor: 'rgba(255, 20, 48, 1)',
      textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
      includeFontPadding: false,
    },
    clockLocked: {
      color: theme.lightText,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      textShadowColor: 'transparent',
      textShadowRadius: 0,
    },
  });

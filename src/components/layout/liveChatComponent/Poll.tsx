import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PollOption, { PollOptionsGrid } from './PollOption';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface OptionType {
  id: string;
  label: string;
  votes: number;
}

interface PollProps {
  title: string;
  subtitle: string;
  timeLeft: number;
  footer: string;
  options: OptionType[];
}

const Poll: React.FC<PollProps> = ({
  title,
  subtitle,
  timeLeft,
  footer,
  options,
}) => {
  const [remainingTime, setRemainingTime] = useState(timeLeft);
  const [revealed, setRevealed] = useState(false);
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // Countdown timer
  useEffect(() => {
    if (remainingTime <= 0) return;

    const timer = setInterval(() => {
      setRemainingTime(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingTime]);

  const totalVotes = options.reduce((sum, item) => sum + item.votes, 0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚨 {title} 🚨</Text>

      <Text style={styles.subtitle}>{subtitle}</Text>

      <Text style={styles.timer}>⏱ {remainingTime}s left</Text>

      <View style={{ marginTop: 15 }}>
        <PollOptionsGrid>
          {options.map(option => (
            <PollOption
              key={option.id}
              label={option.label}
              votes={option.votes}
              percent={(option.votes / totalVotes) * 100}
              revealed={revealed}
              onPress={() => setRevealed(true)}
            />
          ))}
        </PollOptionsGrid>
      </View>

      <Text style={styles.footer}>{footer}</Text>
    </View>
  );
};

export default Poll;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      padding: 16,
      borderRadius: 18,
      backgroundColor: themeColor.primaryLight,
      margin: 16,
      borderWidth: 1,
      borderColor: themeColor.gray,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: themeColor.text,
    },
    subtitle: {
      fontSize: 14,
      color: themeColor.lightBlack,
      marginTop: 6,
    },
    timer: {
      fontSize: 14,
      color: themeColor.text,
      marginTop: 6,
      fontWeight: '600',
    },
    footer: {
      color: themeColor.lightBlack,
      textAlign: 'center',
      marginTop: 16,
      fontSize: 13,
    },
  });

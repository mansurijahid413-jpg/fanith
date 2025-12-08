import React, { useEffect, useMemo, useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';

interface PollOptionProps {
  label: string;
  percent: number;
  votes: number;
  revealed: boolean;
  onPress: () => void;
}

const PollOption: React.FC<PollOptionProps> = ({
  label,
  percent,
  votes,
  revealed,
  onPress,
}) => {
  const animWidth = useRef(new Animated.Value(0)).current;

  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // 🔥 FIXED — Interpolation for percentage width
  const widthAnimation = animWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  useEffect(() => {
    if (revealed) {
      Animated.timing(animWidth, {
        toValue: percent,
        duration: 600,
        useNativeDriver: false,
      }).start();
    }
  }, [revealed]);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.row}>
        <View style={styles.flex}>
          <Text style={styles.label}>{label}</Text>

          {revealed ? (
            <Text style={styles.percentText}>({percent.toFixed(0)}%)</Text>
          ) : null}
        </View>
      </View>

      {revealed && (
        <Animated.View style={[styles.progress, { width: widthAnimation }]} />
      )}
    </TouchableOpacity>
  );
};

export default PollOption;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      backgroundColor: themeColor.primary,
      padding: 14,
      borderRadius: 14,
      marginBottom: 12,
      overflow: 'hidden',
    },
    row: { flexDirection: 'row' },
    flex: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      columnGap: 5,
      width: '100%',
    },
    label: {
      color: themeColor.lightBlack,
      fontSize: 16,
      fontWeight: '500',
      zIndex: 1,
    },
    percentText: {
      color: themeColor.lightBlack,
      fontSize: 16,
      fontWeight: '600',
      zIndex: 1,
    },
    progress: {
      backgroundColor: themeColor.secondery,
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      borderRadius: 14,
    },
  });

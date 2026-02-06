import React, { useEffect, useMemo, useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';

interface PollOptionProps {
  label: string;
  percent: number;
  votes: number;
  revealed: boolean;
  onPress: () => void;
  isCorrect?: boolean;
  isIncorrect?: boolean;
}

const POLL_GRADIENT = [
  '#FFD54F',
  '#FFB74D',
  '#F4511E',
  '#B71C1C',
];

const PollOption: React.FC<PollOptionProps> = ({
  label,
  percent,
  revealed,
  onPress,
  isCorrect = false,
  isIncorrect = false,
}) => {
  const animWidth = useRef(new Animated.Value(0)).current;

  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const widthAnimation = animWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  console.log("revealed----->", revealed, "percent----->", percent);

  useEffect(() => {
    if (revealed) {
      Animated.spring(animWidth, {
        toValue: percent,
        useNativeDriver: false,
        friction: 8,
        tension: 40,
      }).start();
    } else {
      animWidth.setValue(0);
    }
  }, [revealed, percent]);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={revealed}
    >
      {/* Animated gradient progress */}
      {revealed && (
        <Animated.View
          style={[styles.progressWrapper, { width: widthAnimation }]}
        >
          <LinearGradient
            colors={POLL_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          />
        </Animated.View>
      )}

      {/* Content */}
      <View style={styles.contentWrapper}>
        <Text style={[styles.label, revealed && styles.revealedText]}>
          {label}
        </Text>

        {revealed && (
          <Text style={[styles.percentText, styles.revealedText]}>
            ({percent.toFixed(0)}%)
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default PollOption;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      backgroundColor: themeColor.primaryLight,
      padding: 16,
      borderRadius: 12,
      marginBottom: 10,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '20',
      justifyContent: 'center',
      width: '100%',
    },

    progressWrapper: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      borderRadius: 12,
      overflow: 'hidden',
      zIndex: 1,
    },

    gradient: {
      width: '100%',
      height: '100%',
      borderRadius: 12,
    },

    contentWrapper: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      columnGap: 10,
      zIndex: 2,
      width: '100%',
    },

    label: {
      color: themeColor.lightBlack,
      fontSize: 16,
      fontFamily: fontFamily.mediumfont,
    },

    percentText: {
      color: themeColor.lightBlack,
      fontSize: 16,
      fontFamily: fontFamily.normalfont,
    },

    revealedText: {
      color: themeColor.text,
    },
  });

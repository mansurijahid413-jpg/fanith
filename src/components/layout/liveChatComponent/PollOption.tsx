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
import { vs } from '@/utils/responsive.utils';

interface PollOptionProps {
  label: string;
  percent: number;
  votes?: any;
  revealed: boolean;
  onPress: () => void;
}

interface PollOptionsGridProps {
  children: React.ReactNode;
}

const POLL_GRADIENT = ['#FFD54F', '#FFB74D', '#F4511E', '#B71C1C'];

const PollOption: React.FC<PollOptionProps> = ({
  label,
  percent,
  revealed,
  onPress,
}) => {
  const progress = useRef(new Animated.Value(0)).current;

  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // 🔥 Animate scale instead of width
  useEffect(() => {
    Animated.timing(progress, {
      toValue: revealed ? percent / 100 : 0,
      duration: 500,
      useNativeDriver: true, // GPU FAST
    }).start();
  }, [revealed, percent, progress]);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      disabled={revealed}
      activeOpacity={0.8}
    >
      {/* ALWAYS mounted */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.progressWrapper,
          {
            transform: [{ scaleX: progress }],
            opacity: revealed ? 1 : 0,
          },
        ]}
      >
        <LinearGradient
          colors={POLL_GRADIENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        />
      </Animated.View>

      <View style={styles.contentWrapper}>
        <Text style={[styles.label, revealed && styles.revealedText]}>
          {label}
        </Text>

        {revealed && (
          <Text style={[styles.percentText, styles.revealedText]}>
            {percent.toFixed(0)}%
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

export const PollOptionsGrid: React.FC<PollOptionsGridProps> = ({ children }) => {
  const options = React.Children.toArray(children);
  const rows = options.reduce<React.ReactNode[][]>((result, option, index) => {
    const rowIndex = Math.floor(index / 2);
    result[rowIndex] ??= [];
    result[rowIndex].push(option);
    return result;
  }, []);

  return (
    <View style={gridStyles.container}>
      {rows.map((row, rowIndex) => (
        <View
          key={`poll-row-${rowIndex}`}
          style={[
            gridStyles.row,
            rowIndex < rows.length - 1 && gridStyles.rowSpacing,
          ]}
        >
          {row.map((option, optionIndex) => (
            <View
              key={`poll-option-${rowIndex}-${optionIndex}`}
              style={[
                gridStyles.optionCell,
                row.length === 1 && gridStyles.singleOptionCell,
              ]}
            >
              {option}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
};

export default React.memo(PollOption);

const gridStyles = StyleSheet.create({
  container: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    columnGap: 10,
  },
  rowSpacing: {
    marginBottom: 10,
  },
  optionCell: {
    flex: 1,
    minWidth: 0,
  },
  singleOptionCell: {
    flexGrow: 0,
    flexBasis: '50%',
  },
});

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      backgroundColor: themeColor.primaryLight,
      height: vs(40),
      borderRadius: 99,
      overflow: 'hidden',
      justifyContent: 'center',
      width: '100%',
    },

    progressWrapper: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 999,
      overflow: 'hidden',
      zIndex: 1,

      // important for scale animation origin
      transform: [{ scaleX: 0 }],
      transformOrigin: 'left',
    },

    gradient: {
      width: '100%',
      height: '100%',
    },

    contentWrapper: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      columnGap: 10,
      zIndex: 2,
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

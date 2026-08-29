import { InfoIcon } from '@/assets/svg/MainSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes } from '@/utils/helper.utils';
import { SCREEN_WIDTH } from '@/utils/responsive.utils';
import React, { useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';

interface PredictionMatchSelectorProps {
  onTooltipVisibilityChange?: (isVisible: boolean) => void;
}

const PREDICTION_RULES = [
  'Answer every question before locking your prediction',
  'Fanith points are shown on each question',
  'Predictions lock at the time shown for the match',
  'Locked predictions cannot be changed or deleted',
];

const TOOLTIP_WIDTH = SCREEN_WIDTH * 0.9;
const TOOLTIP_LEFT = (SCREEN_WIDTH - TOOLTIP_WIDTH) / 2;

const PredictionMatchSelector = ({
  onTooltipVisibilityChange,
}: PredictionMatchSelectorProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const infoButtonRef = useRef<View>(null);
  const [tooltipPosition, setTooltipPosition] = useState({
    left: TOOLTIP_LEFT,
    top: 0,
  });

  const setTooltipVisibility = (isVisible: boolean) => {
    setIsTooltipVisible(isVisible);
    onTooltipVisibilityChange?.(isVisible);
  };

  const showTooltip = () => {
    infoButtonRef.current?.measureInWindow((_x, y, _width, height) => {
      setTooltipPosition({
        left: TOOLTIP_LEFT,
        top: y + height + 45,
      });
      setTooltipVisibility(true);
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Text style={styles.heading}>Select Match to Predict</Text>
        <View
          ref={infoButtonRef}
          collapsable={false}
          style={styles.infoButtonWrapper}
        >
          <TouchableOpacity
            onPress={showTooltip}
            style={styles.infoButton}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="How prediction slip works"
          >
            <InfoIcon width={15} height={15} />
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={isTooltipVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setTooltipVisibility(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setTooltipVisibility(false)}
        >
          <Pressable
            style={[styles.tooltipContent, tooltipPosition]}
            onPress={event => event.stopPropagation()}
            accessibilityViewIsModal
          >
            <Text style={styles.tooltipTitle}>How prediction slip works</Text>
            {PREDICTION_RULES.map(rule => (
              <View key={rule} style={styles.ruleRow}>
                <View style={styles.ruleBullet} />
                <Text style={styles.ruleText}>{rule}</Text>
              </View>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default PredictionMatchSelector;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginTop: 36,
    },
    headingRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    heading: {
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontSize: fontSizes.FONT12,
      includeFontPadding: false,
    },
    infoButtonWrapper: {
      marginLeft: 5,
    },
    infoButton: {
      alignSelf: 'center',
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    tooltipContent: {
      position: 'absolute',
      width: TOOLTIP_WIDTH,
      borderWidth: 1,
      borderColor: themeColor.lightBlack,
      borderRadius: 14,
      backgroundColor: themeColor.primary,
      paddingHorizontal: 18,
      paddingVertical: 16,
    },
    tooltipTitle: {
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontSize: fontSizes.FONT12,
      includeFontPadding: false,
      marginBottom: 4,
    },
    ruleRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 9,
    },
    ruleBullet: {
      width: 6,
      height: 6,
      borderRadius: 4,
      backgroundColor: themeColor.secondery,
      marginTop: 4,
      marginRight: 10,
    },
    ruleText: {
      flex: 1,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      fontSize: fontSizes.FONT10,
      // lineHeight: 18,
      includeFontPadding: false,
    },
  });

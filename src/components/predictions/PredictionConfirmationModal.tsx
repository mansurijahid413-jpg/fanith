import type { themeType } from '@/interface/theme.type';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';

type PredictionConfirmationModalProps = {
  visible: boolean;
  variant: 'submit' | 'discard';
  isConfirming?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  themeColor: themeType;
};

const COPY = {
  submit: {
    symbol: '?',
    title: 'Lock this prediction?',
    body: 'Once locked, your answers cannot be changed. Results will be revealed after the match ends.',
    cancelLabel: 'Cancel',
    confirmLabel: 'Confirm',
  },
  discard: {
    symbol: '!',
    title: 'Discard your predictions?',
    body: 'Your answers have not been saved. If you discard now, all unsaved predictions will be lost.',
    cancelLabel: 'Keep Predicting',
    confirmLabel: 'Discard',
  },
} as const;

const PredictionConfirmationModal = ({
  visible,
  variant,
  isConfirming = false,
  onCancel,
  onConfirm,
  themeColor,
}: PredictionConfirmationModalProps) => {
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const copy = COPY[variant];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={isConfirming ? undefined : onCancel}
    >
      <Pressable style={styles.backdrop} onPress={isConfirming ? undefined : onCancel}>
        <Pressable
          style={styles.modal}
          onPress={event => event.stopPropagation()}
          accessibilityViewIsModal
        >
          <View style={styles.symbolCircle}>
            <Text style={styles.symbol}>{copy.symbol}</Text>
          </View>
          <Text style={styles.title}>{copy.title}</Text>
          <Text style={styles.body}>{copy.body}</Text>
          <View style={styles.actions}>
            <TouchableOpacity
              disabled={isConfirming}
              onPress={onCancel}
              style={[styles.button, styles.secondaryButton]}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryButtonText}>{copy.cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={isConfirming}
              onPress={onConfirm}
              style={[styles.button, styles.primaryButton]}
              accessibilityRole="button"
            >
              {isConfirming ? (
                <ActivityIndicator color={themeColor.white} />
              ) : (
                <Text style={styles.primaryButtonText}>{copy.confirmLabel}</Text>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default PredictionConfirmationModal;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      padding: 24,
    },
    modal: {
      width: '100%',
      maxWidth: 360,
      borderWidth: 0.4,
      borderColor: theme.lightGray,
      borderRadius: 18,
      backgroundColor: theme.primary,
      padding: 24,
      alignItems: 'center',
    },
    symbolCircle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      borderWidth: 1,
      borderColor: theme.white,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    symbol: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: 32,
      includeFontPadding: false,
    },
    title: {
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 20,
      textAlign: 'center',
      includeFontPadding: false,
    },
    body: {
      color: theme.lightText,
      fontFamily: fontFamily.normalfont,
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 20,
      marginTop: 12,
      includeFontPadding: false,
    },
    actions: {
      flexDirection: 'row',
      columnGap: 10,
      marginTop: 24,
    },
    button: {
      flex: 1,
      minHeight: 46,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    secondaryButton: {
      borderWidth: 1,
      borderColor: theme.lightBlack,
    },
    primaryButton: {
      backgroundColor: theme.secondery,
    },
    secondaryButtonText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      includeFontPadding: false,
    },
    primaryButtonText: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      includeFontPadding: false,
    },
  });

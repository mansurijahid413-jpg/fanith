import React from 'react';
import { StyleSheet, View } from 'react-native';
import type {
  ColorValue,
  StyleProp,
  ViewProps,
  ViewStyle,
} from 'react-native';

export type NeonGlow = 'subtle' | 'medium' | 'strong';

type NeonBorderProps = Omit<ViewProps, 'children' | 'style'> & {
  borderColor?: ColorValue;
  borderRadius?: number;
  borderWidth?: number;
  glow?: NeonGlow;
  isGreen?: boolean;
  style?: StyleProp<ViewStyle>;
};

const GLOW_SHADOWS: Record<NeonGlow, string> = {
  subtle:
    'inset 0 0 6px 0px rgba(255, 31, 56, 0.18), 0 0 4px 0px rgba(255, 82, 98, 0.5), 0 0 10px 2px rgba(255, 31, 56, 0.28)',
  medium:
    'inset 0 0 12px 1px rgba(255, 31, 56, 0.34), 0 0 5px 1px rgba(255, 82, 98, 0.72), 0 0 13px 3px rgba(255, 31, 56, 0.48)',
  strong:
    'inset 0 0 18px 2px rgba(255, 31, 56, 0.5), 0 0 7px 1px rgba(255, 69, 88, 0.95), 0 0 18px 5px rgba(255, 31, 56, 0.72)',
};

const GREEN_GLOW_SHADOWS: Record<NeonGlow, string> = {
  subtle:
    'inset 0 0 6px 0px rgba(62, 255, 123, 0.18), 0 0 4px 0px rgba(108, 255, 154, 0.5), 0 0 10px 2px rgba(62, 255, 123, 0.28)',
  medium:
    'inset 0 0 12px 1px rgba(62, 255, 123, 0.34), 0 0 5px 1px rgba(108, 255, 154, 0.72), 0 0 13px 3px rgba(62, 255, 123, 0.48)',
  strong:
    'inset 0 0 18px 2px rgba(62, 255, 123, 0.5), 0 0 7px 1px rgba(108, 255, 154, 0.95), 0 0 18px 5px rgba(62, 255, 123, 0.72)',
};

const getGlowStyle = (glow: NeonGlow, isGreen: boolean): ViewStyle => ({
  boxShadow: (isGreen ? GREEN_GLOW_SHADOWS : GLOW_SHADOWS)[glow],
});

const NeonBorder = ({
  borderColor,
  borderRadius = 16,
  borderWidth = 2,
  glow = 'medium',
  isGreen = false,
  style,
  ...viewProps
}: NeonBorderProps) => (
  <View
    {...viewProps}
    pointerEvents="none"
    style={[
      styles.border,
      { borderColor: borderColor ?? (isGreen ? '#6CFF9A' : '#FFFFFF'), borderRadius, borderWidth },
      getGlowStyle(glow, isGreen),
      style,
    ]}
  />
);

export default NeonBorder;

const styles = StyleSheet.create({
  border: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    borderColor: '#FFFFFF',
    borderWidth: 2,
    overflow: 'visible',
    zIndex: 1,
  },
});

import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Tooltip from 'react-native-walkthrough-tooltip';
import { useSelector } from 'react-redux';

import type { themeType } from '@/interface/theme.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s } from '@/utils/responsive.utils';

const features = [
  {
    title: 'Live tribe chat',
    detail: 'Chat with fans backing your tribe while the match is on.',
    iconPath: 'M21 11.5a8.5 8.5 0 0 1-12 7.7L3 21l1.8-5A8.5 8.5 0 1 1 21 11.5Z',
  },
  {
    title: 'Fanith Points',
    detail: 'Every post and reaction earns points for you and your tribe.',
    iconPath: null,
  },
  {
    title: 'Polls & Trivia',
    detail: 'Quick live questions during the match — answer to earn more.',
    iconPath: 'M6 18v-7m6 7V6m6 12v-5',
  },
  {
    title: 'First Shout',
    detail: 'Be one of the first to post when a fan room opens to earn the badge.',
    iconPath: 'M4 10h4l5-4v12l-5-4H4Zm13-2a5 5 0 0 1 0 8',
  },
];

const GameRoomHelp = () => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const [isVisible, setIsVisible] = useState(false);
  const [triggerWidth, setTriggerWidth] = useState(0);
  const { width } = useWindowDimensions();
  const { top, right, bottom, left } = useSafeAreaInsets();
  const horizontalInset = Math.max(s(16), left, right, (width - 440) / 2);
  const panelWidth = width - horizontalInset * 2;
  const pointerWidth = s(24);
  const pointerHeight = s(11);
  const panelOutline = isDarkTheme ? '#B7B6BA' : '#726F74';

  return (
    <View style={[styles.anchorRow, { width: panelWidth }]}>
      <Tooltip
        isVisible={isVisible}
        onClose={() => setIsVisible(false)}
        placement="bottom"
        arrowSize={{ width: pointerWidth, height: pointerHeight }}
        arrowStyle={styles.hiddenArrow}
        childContentSpacing={0}
        topAdjustment={Platform.OS === 'android' ? -top : 0}
        displayInsets={{ top, right: horizontalInset, bottom: bottom + s(12), left: horizontalInset }}
        backgroundColor="transparent"
        contentStyle={[styles.panel, { width: panelWidth, borderColor: panelOutline }]}
        closeOnContentInteraction={false}
        showChildInTooltip={false}
        disableShadow
        accessible={false}
        content={
          <View style={styles.panelLayout}>
            <ScrollView style={styles.scroll}>
              <Pressable accessible={false} onPress={event => event.stopPropagation()} style={styles.content}>
                <View style={styles.intro}>
                  <Text accessibilityRole="header" style={styles.heading}>About Fan Room</Text>
                  <Text style={styles.detail}>Everything happening in this room, in one place.</Text>
                </View>

                {features.map(feature => (
                  <View key={feature.title} style={styles.feature}>
                    <View style={styles.iconSlot} accessible={false} importantForAccessibility="no-hide-descendants">
                      {feature.iconPath ? (
                        <Svg width={s(22)} height={s(22)} viewBox="0 0 24 24" fill="none">
                          <Path d={feature.iconPath} stroke={themeColor.text} strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round" />
                        </Svg>
                      ) : (
                        <Text style={styles.pointsIcon}>FP</Text>
                      )}
                    </View>
                    <View style={styles.featureCopy}>
                      <Text accessibilityRole="header" style={styles.featureTitle}>{feature.title}</Text>
                      <Text style={styles.detail}>{feature.detail}</Text>
                    </View>
                  </View>
                ))}
              </Pressable>
            </ScrollView>
            <Svg
              accessible={false}
              pointerEvents="none"
              width={pointerWidth}
              height={pointerHeight}
              viewBox="0 0 24 12"
              style={[styles.pointer, { top: -pointerHeight + StyleSheet.hairlineWidth, right: s(13) + (triggerWidth - pointerWidth) / 2 }]}
            >
              <Path d="M1 12 9 3Q12 0 15 3L23 12" fill={themeColor.primary} stroke={panelOutline} strokeWidth={0.7} />
            </Svg>
          </View>
        }
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isVisible }}
          onLayout={event => setTriggerWidth(event.nativeEvent.layout.width)}
          onPress={() => {
            if (__DEV__) console.debug('[GameRoomHelp] help_opened');
            setIsVisible(true);
          }}
          style={styles.trigger}
        >
          <Text style={styles.triggerLabel}>How it works?</Text>
        </Pressable>
      </Tooltip>
    </View>
  );
};

export default GameRoomHelp;

const createStyles = (theme: themeType, isDarkTheme: boolean) => StyleSheet.create({
  anchorRow: {
    alignSelf: 'center',
    alignItems: 'flex-end',
    paddingRight: s(13),
  },
  trigger: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: s(5),
  },
  triggerLabel: {
    color: isDarkTheme ? '#E27173' : theme.secondery,
    fontFamily: fontFamily.boldfont,
    fontSize: ms(12),
    textDecorationLine: 'underline',
  },
  panel: {
    padding: 0,
    backgroundColor: theme.primary,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: s(7),
    overflow: 'visible',
  },
  panelLayout: {
    flexShrink: 1,
  },
  hiddenArrow: {
    opacity: 0,
  },
  pointer: {
    position: 'absolute',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    padding: s(17),
    rowGap: s(14),
  },
  intro: {
    rowGap: s(4),
    marginBottom: s(3),
  },
  heading: {
    color: theme.text,
    fontFamily: fontFamily.boldfont,
    fontSize: ms(19),
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    columnGap: s(12),
  },
  iconSlot: {
    width: s(38),
    height: s(38),
    borderRadius: s(19),
    backgroundColor: isDarkTheme ? '#27292D' : '#E9E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointsIcon: {
    color: theme.text,
    fontFamily: fontFamily.mediumfont,
    fontSize: ms(14),
  },
  featureCopy: {
    flex: 1,
    minWidth: 0,
    rowGap: s(3),
  },
  featureTitle: {
    color: theme.text,
    fontFamily: fontFamily.boldfont,
    fontSize: ms(13),
  },
  detail: {
    color: isDarkTheme ? '#A8A7B1' : '#54515B',
    fontFamily: fontFamily.normalfont,
    fontSize: ms(11),
    lineHeight: ms(16),
  },
});

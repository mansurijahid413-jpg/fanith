import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  memo,
  useCallback,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { width } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms } from '@/utils/responsive.utils';

/* ----------------------------- ✅ UPDATED TAB TYPE ---------------------------- */
export type TabItem =
  | string
  | {
    label?: string;
    Icon?: React.ComponentType<any>;
  };

interface Props {
  tabs: TabItem[];
  onTabChange?: (index: number) => void;
  initialIndex?: number;
  activeIndex?: number;
  style?: ViewStyle;
  deviceWidth?: number;
  tabButtonStyles?: ViewStyle;
}

/* ----------------------------- ✅ TAB BUTTON ---------------------------- */
const TabButton = memo(
  ({
    tab,
    idx,
    isActive,
    onPress,
    activeColor,
    inactiveColor,
    tabButtonStyles,
  }: {
    tab: TabItem;
    idx: number;
    isActive: boolean;
    onPress: () => void;
    activeColor: string;
    inactiveColor: string;
    tabButtonStyles?: ViewStyle;
  }) => {
    const color = isActive ? activeColor : inactiveColor;

    return (
      <TouchableOpacity
        key={idx}
        onPress={onPress}
        style={[styles.tabButton, tabButtonStyles]}
        activeOpacity={0.7}
      >
        {/* ✅ If tab is a string */}
        {typeof tab === 'string' ? (
          <Text style={[styles.tabText, { color }]}>{tab}</Text>
        ) : (
          <View style={{ alignItems: 'center' }}>
            {/* ✅ If Icon Exists */}
            {tab.Icon && <tab.Icon width={22} height={22} fill={color} />}

            {/* ✅ If Label Exists */}
            {tab.label && (
              <Text style={[styles.tabText, { color, marginTop: 4 }]}>
                {tab.label}
              </Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  },
);

TabButton.displayName = 'TabButton';

/* ----------------------------- ✅ MAIN COMPONENT ---------------------------- */
const CustomTopTabs: React.FC<Props> = ({
  tabs,
  onTabChange,
  initialIndex = 0,
  activeIndex: controlledActiveIndex,
  style,
  tabButtonStyles,
  deviceWidth = width,
}) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);

  const themedStyles = useMemo(() => createStyle(themeColor), [themeColor]);

  const [internalActiveIndex, setInternalActiveIndex] = useState(initialIndex);

  const activeIndex =
    controlledActiveIndex !== undefined
      ? controlledActiveIndex
      : internalActiveIndex;

  const isControlled = controlledActiveIndex !== undefined;

  const underlineAnim = useRef(new Animated.Value(initialIndex)).current;

  const tabWidth = useMemo(
    () => deviceWidth / tabs.length,
    [deviceWidth, tabs.length],
  );

  useEffect(() => {
    // Set value immediately to remove animation delay
    underlineAnim.setValue(activeIndex);
  }, [activeIndex, underlineAnim]);

  useEffect(() => {
    if (!isControlled) {
      onTabChange?.(activeIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabPress = useCallback(
    (idx: number) => {
      if (idx === activeIndex) return;
      if (isControlled) {
        onTabChange?.(idx);
      } else {
        setInternalActiveIndex(idx);
        onTabChange?.(idx);
      }
    },
    [activeIndex, isControlled, onTabChange],
  );

  const translateX = useMemo(
    () =>
      underlineAnim.interpolate({
        inputRange: [0, Math.max(1, tabs.length - 1)],
        outputRange: [0, Math.max(0, (tabs.length - 1) * tabWidth)],
      }),
    [underlineAnim, tabs.length, tabWidth],
  );

  return (
    <View
      style={[
        themedStyles.container,
        style,
        { borderBottomColor: themeColor.primaryLight },
      ]}
    >
      <View style={themedStyles.tabsRow}>
        {tabs.map((tab, idx) => (
          <TabButton
            key={idx}
            tab={tab}
            idx={idx}
            tabButtonStyles={tabButtonStyles}
            isActive={activeIndex === idx}
            onPress={() => handleTabPress(idx)}
            activeColor={themeColor.text}
            inactiveColor={themeColor.extraLightText}
          />
        ))}
      </View>

      {/* ✅ UNDERLINE */}
      <Animated.View
        style={[
          themedStyles.underline,
          {
            backgroundColor: themeColor.text,
            width: tabWidth,
            transform: [{ translateX }],
          },
        ]}
      />
    </View>
  );
};

export default memo(CustomTopTabs);

/* ----------------------------- ✅ THEME STYLES ---------------------------- */

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      borderBottomWidth: 1,
    },
    tabsRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
    },
    tabButton: {
      paddingVertical: 12,
      flex: 1,
      alignItems: 'center',
    },
    tabText: {
      fontSize: 14,
      fontFamily: fontFamily.semifont,
    },
    underline: {
      height: 3,
      borderRadius: 20,
      zIndex: 1,
    },
  });

/* ----------------------------- ✅ BASE STYLES ---------------------------- */

const styles = StyleSheet.create({
  tabButton: {
    paddingVertical: 12,
    flex: 1,
    alignItems: 'center',
  },
  tabText: {
    fontSize: ms(14),
    fontFamily: fontFamily.semifont,
  },
});

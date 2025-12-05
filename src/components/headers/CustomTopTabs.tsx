import React, { useEffect, useMemo, useRef, useState, memo, useCallback } from 'react';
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

interface Props {
  tabs: string[];
  onTabChange?: (index: number) => void;
  initialIndex?: number;
  activeIndex?: number;
  style?: ViewStyle;
  deviceWidth?: any;
}

const TabButton = memo(({ 
  tab, 
  idx, 
  isActive, 
  onPress, 
  activeColor, 
  inactiveColor 
}: any) => (
  <TouchableOpacity
    key={idx}
    onPress={onPress}
    style={styles.tabButton}
    activeOpacity={0.7}
  >
    <Text
      style={[
        styles.tabText,
        { color: isActive ? activeColor : inactiveColor },
      ]}
    >
      {tab}
    </Text>
  </TouchableOpacity>
));

TabButton.displayName = 'TabButton';

const CustomTopTabs: React.FC<Props> = ({
  tabs,
  onTabChange,
  initialIndex = 0,
  activeIndex: controlledActiveIndex,
  style,
  deviceWidth = width,
}) => {
  const { themeColor } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [internalActiveIndex, setInternalActiveIndex] = useState(initialIndex);
  const activeIndex = controlledActiveIndex !== undefined ? controlledActiveIndex : internalActiveIndex;
  const isControlled = controlledActiveIndex !== undefined;
  const underlineAnim = useRef(new Animated.Value(initialIndex)).current;

  // Memoize tab width calculation
  const tabWidth = useMemo(() => deviceWidth / tabs.length, [deviceWidth, tabs.length]);

  // Memoize animation config
  const animConfig = useMemo(
    () => ({
      toValue: activeIndex,
      useNativeDriver: true,
      tension: 68,
      friction: 12,
    }),
    [activeIndex],
  );

  // Animate underline when active index changes
  useEffect(() => {
    Animated.spring(underlineAnim, animConfig).start();
    
    if (!isControlled) {
      onTabChange?.(activeIndex);
    }
  }, [activeIndex, animConfig, isControlled, onTabChange, underlineAnim]);

  // Handle controlled mode updates
  useEffect(() => {
    if (isControlled && controlledActiveIndex !== undefined) {
      Animated.spring(underlineAnim, {
        toValue: controlledActiveIndex,
        useNativeDriver: true,
        tension: 68,
        friction: 12,
      }).start();
    }
  }, [controlledActiveIndex, isControlled, underlineAnim]);

  // Memoize tab press handler
  const handleTabPress = useCallback(
    (idx: number) => {
      if (isControlled) {
        onTabChange?.(idx);
      } else {
        setInternalActiveIndex(idx);
      }
    },
    [isControlled, onTabChange],
  );

  // Memoize interpolation range
  const translateX = useMemo(
    () =>
      underlineAnim.interpolate({
        inputRange: [0, tabs.length - 1],
        outputRange: [0, (tabs.length - 1) * tabWidth],
      }),
    [underlineAnim, tabs.length, tabWidth],
  );

  return (
    <View
      style={[
        styles.container,
        style,
        { borderBottomColor: themeColor.primaryLight },
      ]}
    >
      <View style={styles.tabsRow}>
        {tabs.map((tab, idx) => (
          <TabButton
            key={idx}
            tab={tab}
            idx={idx}
            isActive={activeIndex === idx}
            onPress={() => handleTabPress(idx)}
            activeColor={themeColor.text}
            inactiveColor={themeColor.extraLightText}
          />
        ))}
      </View>
      {/* Underline */}
      <Animated.View
        style={[
          styles.underline,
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
      fontSize: 17,
      fontFamily: fontFamily.semifont,
    },
    underline: {
      height: 3,
      borderRadius: 20,
      zIndex: 1,
    },
  });

const styles = StyleSheet.create({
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
    fontSize: 17,
  },
  underline: {
    height: 3,
    borderRadius: 20,
    zIndex: 1,
  },
});
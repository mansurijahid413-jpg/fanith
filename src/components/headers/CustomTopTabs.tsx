import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  style?: ViewStyle;
  deviceWidth?: any;
}

const CustomTopTabs: React.FC<Props> = ({
  tabs,
  onTabChange,
  initialIndex = 0,
  style,
  deviceWidth = width,
}) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const underlineAnim = useRef(new Animated.Value(initialIndex)).current;

  useEffect(() => {
    Animated.spring(underlineAnim, {
      toValue: activeIndex,
      useNativeDriver: true,
    }).start();
    onTabChange && onTabChange(activeIndex);
  }, [activeIndex]);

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
          <TouchableOpacity
            key={idx}
            onPress={() => setActiveIndex(idx)}
            style={styles.tabButton}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeIndex === idx
                      ? themeColor.text
                      : themeColor.extraLightText,
                },
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* underline */}
      <Animated.View
        style={[
          styles.underline,
          {
            backgroundColor: themeColor.text,
            width: deviceWidth / tabs.length,
            transform: [
              {
                translateX: underlineAnim.interpolate({
                  inputRange: [0, tabs.length - 1],
                  outputRange: [
                    0,
                    (tabs.length - 1) * (deviceWidth / tabs.length),
                  ],
                }),
              },
            ],
          },
        ]}
      />
    </View>
  );
};

export default CustomTopTabs;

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

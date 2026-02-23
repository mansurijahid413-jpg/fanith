import React, { useState } from 'react';
import { View, StyleSheet, LayoutChangeEvent, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useFrameCallback,
} from 'react-native-reanimated';

const MeasureElement = ({ onLayout, children }: any) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={styles.hidden}
    pointerEvents="box-none"
  >
    <View onLayout={(ev: LayoutChangeEvent) => onLayout(ev.nativeEvent.layout.width)}>
      {children}
    </View>
  </ScrollView>
);

const TranslatedElement = ({ index, offset, childrenWidth, children }: any) => {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: index * childrenWidth + offset.value },
      ],
    };
  });

  return (
    <Animated.View style={[styles.absolute, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

const ChildrenScroller = ({ speed, childrenWidth, parentWidth, children }: any) => {
  const offset = useSharedValue(0);

  useFrameCallback((i) => {
    if (speed <= 0) return;
    // Calculate distance based on speed (pixels per second)
    const delta = (speed * (i.timeSincePreviousFrame ?? 1)) / 1000;
    offset.value -= delta;
    offset.value = offset.value % childrenWidth;
  }, true);

  // Add 2 to count to ensure enough clones cover the screen and screen edges
  const count = Math.max(2, Math.round(parentWidth / childrenWidth) + 2);

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <TranslatedElement
          key={`clone-${index}`}
          index={index}
          offset={offset}
          childrenWidth={childrenWidth}
        >
          {children}
        </TranslatedElement>
      ))}
    </>
  );
};

export interface MarqueeProps {
  speed?: number; // speed in pixels per second
  style?: any;
  children: React.ReactNode;
  spacing?: number; // spacing between repeated children
}

const Marquee: React.FC<MarqueeProps> = ({ speed = 50, style, children, spacing = 40 }) => {
  const [parentWidth, setParentWidth] = useState(0);
  const [childrenWidth, setChildrenWidth] = useState(0);

  return (
    <View
      style={[style, { overflow: 'hidden' }]}
      onLayout={(ev: LayoutChangeEvent) => {
        setParentWidth(ev.nativeEvent.layout.width);
      }}
      pointerEvents="box-none"
    >
      <View style={styles.row} pointerEvents="box-none">
        <MeasureElement onLayout={setChildrenWidth}>
          <View style={{ flexDirection: 'row', paddingRight: spacing }}>
            {children}
          </View>
        </MeasureElement>

        {childrenWidth > 0 && parentWidth > 0 && (
          <ChildrenScroller
            speed={speed}
            parentWidth={parentWidth}
            childrenWidth={childrenWidth}
          >
             <View style={{ flexDirection: 'row', paddingRight: spacing }}>
              {children}
            </View>
          </ChildrenScroller>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  hidden: {
    opacity: 0,
    zIndex: -1,
    position: 'absolute',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    width: '100%',
  },
  absolute: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default React.memo(Marquee);

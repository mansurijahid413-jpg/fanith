import { StyleSheet, View, Animated } from 'react-native'
import React, { useEffect, useRef } from 'react'
import { AppLogo } from '@/assets/svg/AuthSvg'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'

const SplashScreen = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: themeColor.primary }]}>
      <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
        <AppLogo width={120} height={80} />
      </Animated.View>
    </View>
  )
}

export default SplashScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
})
import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import { useSelector } from 'react-redux';

import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ProgressBarData } from '@/utils/content.utils';
import FastImage from '@d11/react-native-fast-image';
import { ms, vs } from '@/utils/responsive.utils';

interface ProgressBarComponentProps {
  data: ProgressBarData;
  dynamicData?: any;
}

const SIZE = 110;
const STROKE = 6;
const RADIUS = (SIZE - STROKE) / 2.1;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const ProgressBarComponent = ({
  data,
  dynamicData,
}: ProgressBarComponentProps) => {
  const { themeColor } = useSelector(
    (state: RootState) => state.ThemeManager,
  );

  const { user } = useSelector(
    (state: RootState) => state.AuthManager,
  );

  const styles = createStyle(themeColor);

  /* -------------------------
     DATA
  -------------------------- */

  const displayPoints = dynamicData
    ? dynamicData.lifetimePoints
    : data.currentPoints;

  const nextLevelPoints = dynamicData
    ? dynamicData.nextTier?.minPoints
    : data.nextLevelPoints;

  const progressPercentage = dynamicData
    ? dynamicData.progressPercentage
    : (data.currentPoints / data.nextLevelPoints) * 100;

  const safeProgress = Math.min(progressPercentage, 100);

  const levelText = dynamicData
    ? dynamicData.currentBadgeName
    : data.level;

  const profileImage =
    dynamicData?.profileImage || user?.profileImage;

  const currentBadge =
    dynamicData?.currentBadgeImageUrl;

  const nextBadge =
    dynamicData?.nextTier?.badgeImageUrl;

  /* -------------------------
     CIRCLE PROGRESS CALC
  -------------------------- */

  const strokeDashoffset =
    CIRCUMFERENCE -
    (CIRCUMFERENCE * safeProgress) / 100;

  /* -------------------------
     UI
  -------------------------- */

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Progression bar</Text>
      <View style={styles.card}>
        {/* ================= USER SIDE ================= */}
        <View style={styles.leftSection}>
          {/* Circle Progress */}
          <View>
            <Svg width={SIZE} height={SIZE}>
              <Circle
                stroke="#3A3D44"
                fill="none"
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                strokeWidth={STROKE}
              />

              <Circle
                stroke={themeColor.secondery}
                fill="none"
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                strokeWidth={STROKE}
                strokeDasharray={`${CIRCUMFERENCE}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                rotation="90"
                origin={`${SIZE / 2}, ${SIZE / 2}`}
              />
            </Svg>

            <Image
              source={{ uri: profileImage }}
              style={styles.userImage}
            />

            {/* level tag */}
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>
                {levelText}
              </Text>
            </View>
          </View>
        </View>

        {/* ================= RIGHT SIDE ================= */}
        <View style={styles.rightSection}>
          <Text style={styles.username}>
            {dynamicData?.username || user?.username}
          </Text>

          <Text style={styles.levelText}>
            {levelText}
          </Text>

          {/* -------- HORIZONTAL PROGRESS -------- */}
          <View style={styles.barWrapper}>
            <View style={styles.barContainer}>
              <LinearGradient
                colors={[
                  '#FFD54F',
                  '#FFB74D',
                  '#F4511E',
                  '#B71C1C',
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.barFill,
                  { width: `${safeProgress}%` },
                ]}
              />
            </View>

            {/* Current badge on progress */}
            {currentBadge && (
              // <View style={styles.currentBadge}>
              <FastImage
                source={{ uri: currentBadge }}
                style={[
                  styles.currentBadge,
                  { left: `${safeProgress - 6}%` },
                ]}
              />
              // </View>
            )}

            {/* Next badge at end */}
            {nextBadge && (
              <Image
                source={{ uri: nextBadge }}
                style={styles.nextBadge}
              />
            )}
          </View>

          {/* points */}
          <Text style={styles.pointsText}>
            {displayPoints.toLocaleString()} /{' '}
            {nextLevelPoints?.toLocaleString()} pts
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ProgressBarComponent;

/* =====================================================
   STYLES
===================================================== */

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 15,
      marginVertical: 15,
    },

    heading: {
      fontSize: ms(18),
      fontFamily: fontFamily.semifont,
      color: themeColor.text,
      marginBottom: 12,
    },

    card: {
      flexDirection: 'row',
      backgroundColor: themeColor.primaryLight,
      borderRadius: 20,
      padding: 18,
      alignItems: 'center',
    },

    leftSection: {
      marginRight: 16,
    },

    userImage: {
      position: 'absolute',
      width: 96,
      height: 96,
      borderRadius: 48,
      top: 7,
      left: 7,
    },

    levelBadge: {
      position: 'absolute',
      bottom: vs(-10),
      alignSelf: 'center',
      backgroundColor: '#111',
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 12,
    },

    levelBadgeText: {
      color: '#FFF',
      fontSize: 12,
      fontFamily: fontFamily.mediumfont,
      textAlign: 'center'
    },

    rightSection: {
      flex: 1,
    },

    username: {
      fontSize: ms(16),
      fontFamily: fontFamily.semifont,
      color: themeColor.text,
    },

    levelText: {
      color: themeColor.text,
      marginBottom: ms(12),
    },

    barWrapper: {
      justifyContent: 'center',
      height: 30,
    },

    barContainer: {
      height: 18,
      backgroundColor: themeColor.primary,
      borderRadius: 12,
      overflow: 'hidden',
    },

    barFill: {
      height: '100%',
      borderRadius: 12,
    },

    currentBadge: {
      position: 'absolute',
      width: 32,
      height: 32,
      top: 0,
      borderWidth: 3,
      backgroundColor: '#F4511E',
      borderRadius: 16,
      borderColor: '#F4511E',
    },
    currentBadge2: {
      width: 3,
      height: 32,
    },
    nextBadge: {
      position: 'absolute',
      right: -5,
      width: 32,
      height: 32,
    },

    pointsText: {
      marginTop: 10,
      fontSize: 16,
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
    },
  });

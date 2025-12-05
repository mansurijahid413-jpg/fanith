import { Image, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ProgressBarData } from '@/utils/content.utils';

interface ProgressBarComponentProps {
  data: ProgressBarData;
}

const ProgressBarComponent = ({ data }: ProgressBarComponentProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = createStyle(themeColor);

  const progressPercentage = (data.currentPoints / data.nextLevelPoints) * 100;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Progression bar</Text>

      <View style={styles.card}>
        {/* User Info */}
        <View style={styles.userInfo}>
          <Image source={data.userImage} style={styles.userImage} />
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{data.userName}</Text>
            <Text style={styles.userLevel}>{data.level}</Text>
          </View>
        </View>

        {/* Points Section */}
        <View style={styles.pointsSection}>
          <View style={styles.pointsHeader}>
            <Text style={styles.pointsLabel}>Fandom Points</Text>
            <Text style={styles.pointsValue}>
              {data.currentPoints.toLocaleString()} pts
            </Text>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercentage}%` },
              ]}
            />
          </View>

          {/* Next Level */}
          <Text style={styles.nextLevelText}>
            Next Level : {data.nextLevelPoints.toLocaleString()} pts
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ProgressBarComponent;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginTop: 25,
      paddingHorizontal: 15,
    },
    title: {
      fontSize: 18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: 15,
    },
    card: {
      backgroundColor: themeColor.primaryLight,
      borderRadius: 12,
      padding: 15,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 15,
    },
    userImage: {
      width: 50,
      height: 50,
      borderRadius: 25,
      marginRight: 12,
    },
    userDetails: {
      flex: 1,
    },
    userName: {
      fontSize: 16,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: 2,
    },
    userLevel: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      color: themeColor.lightBlack,
    },
    pointsSection: {
      marginTop: 10,
    },
    pointsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    pointsLabel: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      color: themeColor.text,
    },
    pointsValue: {
      fontSize: 16,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
    },
    progressBarContainer: {
      height: 8,
      backgroundColor: themeColor.primary,
      borderRadius: 4,
      overflow: 'hidden',
      marginBottom: 8,
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: '#E63946',
      borderRadius: 4,
    },
    nextLevelText: {
      fontSize: 12,
      fontFamily: fontFamily.normalfont,
      color: themeColor.lightBlack,
      textAlign: 'right',
    },
  });

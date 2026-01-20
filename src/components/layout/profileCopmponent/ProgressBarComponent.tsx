import { Image, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ProgressBarData } from '@/utils/content.utils';

interface ProgressBarComponentProps {
  data: ProgressBarData;
  dynamicData?: any;
}

const ProgressBarComponent = ({ data, dynamicData }: ProgressBarComponentProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const styles = createStyle(themeColor);

  const displayPoints = dynamicData ? dynamicData.lifetimePoints : data.currentPoints;
  const nextLevelPoints = dynamicData ? dynamicData.nextTier?.minPoints : data.nextLevelPoints;
  const progressPercentage = dynamicData ? dynamicData.progressPercentage : (data.currentPoints / data.nextLevelPoints) * 100;
  const levelText = dynamicData ? dynamicData.currentBadgeName : data.level;




  return (
    <View style={styles.container}>
      <Text style={styles.title}>Progression bar</Text>

      <View style={styles.card}>
        {/* User Info */}
        <View style={styles.userInfo}>
          <Image
            source={dynamicData?.profileImage ? { uri: dynamicData.profileImage } : user?.profileImage}
            style={styles.userImage}
          />
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{dynamicData?.username || user?.username}</Text>
            <Text style={styles.userLevel}>{levelText}</Text>
          </View>
        </View>

        {/* Points Section */}
        <View style={styles.pointsSection}>
          <View style={styles.pointsHeader}>
            <Text style={styles.pointsLabel}>Fandom Points</Text>
            <Text style={styles.pointsValue}>
              {displayPoints.toLocaleString()} pts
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
            {dynamicData ? `Points to next tier: ${dynamicData.pointsToNextTier.toLocaleString()} pts` : `Next Level : ${data.nextLevelPoints.toLocaleString()} pts`}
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
      backgroundColor: '#2C2E33', // Darker gray as per UI
      borderRadius: 16,
      padding: 16,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    userImage: {
      width: 60,
      height: 60,
      borderRadius: 30,
      marginRight: 12,
      backgroundColor: themeColor.primary,
    },
    userDetails: {
      flex: 1,
    },
    userName: {
      fontSize: 20,
      fontFamily: fontFamily.semifont,
      color: themeColor.white,
      marginBottom: 2,
    },
    userLevel: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      color: '#CBD5E1',
    },
    pointsSection: {
      marginTop: 5,
    },
    pointsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    pointsLabel: {
      fontSize: 16,
      fontFamily: fontFamily.mediumfont,
      color: '#F8FAFC',
    },
    pointsValue: {
      fontSize: 18,
      fontFamily: fontFamily.semifont,
      color: '#F8FAFC',
    },
    progressBarContainer: {
      height: 10,
      backgroundColor: '#4A4C52',
      borderRadius: 5,
      overflow: 'hidden',
      marginBottom: 8,
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: '#9E1D1D', // Specific red from UI
      borderRadius: 5,
    },
    nextLevelText: {
      fontSize: 14,
      fontFamily: fontFamily.mediumfont,
      color: '#94A3B8',
      textAlign: 'right',
      marginTop: 2,
    },
  });

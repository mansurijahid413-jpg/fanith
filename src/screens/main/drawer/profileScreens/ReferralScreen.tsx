import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { themeType } from '@/interface/theme.type';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { s, vs, ms } from '@/utils/responsive.utils';
import { TReferralScreenStackProps } from '@/interface/navigation.type';

const ReferralScreen = ({ navigation }: TReferralScreenStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const { user } = useSelector((state: RootState) => state.AuthManager);

  const referrals = user?.referrals || [];
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderReferralItem = ({ item }: { item: any }) => {
    return (
      <View style={styles.card}>
        <View style={styles.userInfoRow}>
          {item.profilePhoto ? (
            <Image
              source={{ uri: item.profilePhoto }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderText}>
                {item.fullName?.charAt(0) || '?'}
              </Text>
            </View>
          )}
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{item.fullName}</Text>
            <Text style={styles.joinedAt}>Joined: {formatDate(item.joinedAt)}</Text>
          </View>
          {/* <View style={[
            styles.statusBadge, 
            { backgroundColor: item.rewardStatus === 'awarded' ? '#22C55E20' : '#EAB30820' }
          ]}>
            <Text style={[
              styles.statusText,
              { color: item.rewardStatus === 'awarded' ? '#22C55E' : '#EAB308' }
            ]}>
              {item.rewardStatus.charAt(0).toUpperCase() + item.rewardStatus.slice(1)}
            </Text>
          </View> */}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaWrapper
      useSafeArea={true}
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader title="Successful Referrals" titleColor={themeColor.text} />

      <FlatList
        data={referrals}
        keyExtractor={(item) => item.userId}
        renderItem={renderReferralItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyTitle}>No Referrals Yet</Text>
            <Text style={styles.emptySubtitle}>
              Share your referral code with friends and earn rewards when they join!
            </Text>
          </View>
        }
      />
    </SafeAreaWrapper>
  );
};

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    listContent: {
      padding: s(16),
      flexGrow: 1,
    },
    card: {
      backgroundColor: themeColor.primaryLight || themeColor.primary,
      borderRadius: s(12),
      padding: s(10),
      marginBottom: vs(10),
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '20',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    userInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatar: {
      width: s(50),
      height: s(50),
      borderRadius: s(25),
      backgroundColor: themeColor.lightBlack + '10',
    },
    avatarPlaceholder: {
      width: s(50),
      height: s(50),
      borderRadius: s(25),
      backgroundColor: themeColor.secondery + '20',
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarPlaceholderText: {
      color: themeColor.secondery,
      fontSize: fontSizes.FONT18,
      fontFamily: fontFamily.boldfont,
    },
    userDetails: {
      flex: 1,
      marginLeft: s(12),
    },
    userName: {
      color: themeColor.text,
      fontSize: fontSizes.FONT16,
      fontFamily: fontFamily.semifont,
    },
    joinedAt: {
      color: themeColor.lightBlack,
      fontSize: fontSizes.FONT12,
      fontFamily: fontFamily.normalfont,
      marginTop: vs(2),
    },
    statusBadge: {
      paddingHorizontal: s(8),
      paddingVertical: vs(4),
      borderRadius: s(6),
    },
    statusText: {
      fontSize: fontSizes.FONT10,
      fontFamily: fontFamily.boldfont,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: vs(100),
    },
    emptyIcon: {
      fontSize: ms(60),
      marginBottom: vs(16),
    },
    emptyTitle: {
      color: themeColor.text,
      fontSize: fontSizes.FONT20,
      fontFamily: fontFamily.boldfont,
      marginBottom: vs(8),
    },
    emptySubtitle: {
      color: themeColor.lightBlack,
      fontSize: fontSizes.FONT14,
      fontFamily: fontFamily.normalfont,
      textAlign: 'center',
      paddingHorizontal: s(40),
      lineHeight: ms(20),
    },
  });

export default ReferralScreen;

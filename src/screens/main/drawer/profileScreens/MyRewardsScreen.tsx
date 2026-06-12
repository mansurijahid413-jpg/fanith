import React, { useMemo, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Clipboard,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { themeType } from '@/interface/theme.type';
import { fontSizes } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { s, vs, ms } from '@/utils/responsive.utils';
import { useGetMyRewardsQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import { CopyIcon, CheckIconCopy } from '@/assets/svg/AuthSvg';

interface Reward {
  id: string;
  couponCode: string;
  offerDescription: string;
  expiryDate: string;
  isExpired: boolean;
  imageUrl: string;
  brandName: string;
  brandImageUrl: string;
  roomId: string;
  rank: number;
  awardedAt: string;
}

const MyRewardsScreen = ({ navigation }: any) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [page] = useState(1);

  const { data, isLoading, isFetching, refetch } = useGetMyRewardsQuery({ page, limit: 20 });

  const rewards: Reward[] = data?.data?.data || [];
  console.log("data------>", data);

  const total: number = data?.data?.meta?.total || 0;

  const handleCopyCode = useCallback(
    (reward: Reward) => {
      if (reward.isExpired) return;
      Clipboard.setString(reward.couponCode);
      setCopiedId(reward.id);
      setTimeout(() => setCopiedId(null), 2500);
    },
    [],
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getRankLabel = (rank: number) => {
    if (rank === 1) return '🥇 1st';
    if (rank === 2) return '🥈 2nd';
    if (rank === 3) return '🥉 3rd';
    return `#${rank}`;
  };

  const renderRewardItem = ({ item }: { item: Reward }) => {
    const expired = item.isExpired;
    const isCopied = copiedId === item.id;

    return (
      <View
        style={[
          styles.card,
          expired && styles.cardExpired,
        ]}
      >
        {/* TOP ROW — Brand info + Rank */}
        <View style={styles.cardHeader}>
          <View style={styles.brandRow}>
            {(item.imageUrl || item.brandImageUrl) ? (
              <Image
                source={{ uri: item.imageUrl || item.brandImageUrl }}
                style={[styles.brandLogo, expired && styles.dimmed]}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.brandLogoPlaceholder, expired && styles.dimmed]}>
                <Text style={styles.brandLogoPlaceholderText}>
                  {item.brandName?.charAt(0) || 'B'}
                </Text>
              </View>
            )}
            <Text style={[styles.brandName, expired && styles.textDimmed]}>
              {item.brandName}
            </Text>
          </View>
          {/* Rank badge */}
          <View style={[styles.rankBadge, expired && styles.rankBadgeExpired]}>
            <Text style={[styles.rankText, expired && styles.rankTextExpired]}>
              {getRankLabel(item.rank)}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, expired && styles.dividerDimmed]} />

        {/* OFFER DESCRIPTION */}
        <Text style={[styles.offerDescription, expired && styles.textDimmed]}>
          {item.offerDescription}
        </Text>

        {/* COUPON CODE ROW */}
        <TouchableOpacity
          style={[styles.couponCodeRow, expired && styles.couponCodeRowExpired]}
          onPress={() => handleCopyCode(item)}
          activeOpacity={expired ? 1 : 0.7}
          disabled={expired}
        >
          <View style={styles.dashedBorderLeft}>
            <Text style={[styles.couponCodeText, expired && styles.couponCodeExpired]}>
              {item.couponCode}
            </Text>
          </View>
          <View style={[styles.copyBtn, expired && styles.copyBtnExpired]}>
            {isCopied ? (
              <>
                <CheckIconCopy
                  fill={expired ? '#888' : '#fff'}
                  stroke={expired ? '#888' : '#fff'}
                  width={16}
                  height={16}
                />
                <Text style={[styles.copyBtnText, expired && styles.copyBtnTextExpired]}>
                  Copied!
                </Text>
              </>
            ) : (
              <>
                <CopyIcon
                  fill={expired ? '#888' : '#fff'}
                  width={14}
                  height={14}
                />
                <Text style={[styles.copyBtnText, expired && styles.copyBtnTextExpired]}>
                  Copy
                </Text>
              </>
            )}
          </View>
        </TouchableOpacity>

        {/* FOOTER — Expiry & Awarded Date */}
        <View style={styles.cardFooter}>
          <View style={styles.footerItem}>
            <Text style={[styles.footerLabel, expired && styles.textDimmed]}>
              Awarded
            </Text>
            <Text style={[styles.footerValue, expired && styles.textDimmed]}>
              {formatDate(item.awardedAt)}
            </Text>
          </View>
          <View style={[styles.expiryChip, expired && styles.expiryChipExpired]}>
            <Text style={[styles.expiryText, expired && styles.expiryTextExpired]}>
              {expired ? '🚫 Expired' : `Valid till ${formatDate(item.expiryDate)}`}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🎁</Text>
        <Text style={styles.emptyTitle}>No Rewards Yet</Text>
        <Text style={styles.emptySubtitle}>
          Participate in game rooms and win exciting coupon rewards!
        </Text>
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerInfo}>
      {/* <Text style={styles.headerInfoTitle}>My Rewards</Text> */}
      <Text style={styles.headerInfoCount}>
        {total > 0 ? `${total} coupon${total > 1 ? 's' : ''} earned` : ''}
      </Text>
    </View>
  );

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader title="My Rewards" titleColor={themeColor.text} />

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={themeColor.secondery} />
        </View>
      ) : (
        <FlatList
          data={rewards}
          keyExtractor={item => item.id}
          renderItem={renderRewardItem}
          // ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={themeColor.secondery}
              colors={[themeColor.secondery]}
            />
          }
        />
      )}
    </SafeAreaWrapper>
  );
};

export default MyRewardsScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    loaderContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    listContent: {
      paddingHorizontal: s(16),
      paddingTop: vs(12),
      paddingBottom: vs(30),
      flexGrow: 1,
    },
    /* Header info */
    headerInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: vs(14),
    },
    headerInfoTitle: {
      color: themeColor.text,
      fontSize: fontSizes.FONT18,
      fontFamily: fontFamily.boldfont,
    },
    headerInfoCount: {
      color: themeColor.lightBlack,
      fontSize: 13,
      fontFamily: fontFamily.normalfont,
    },
    /* Card */
    card: {
      backgroundColor: themeColor.primaryLight,
      borderRadius: s(16),
      marginBottom: vs(16),
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '30',
      // shadow
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 3,
    },
    cardExpired: {
      opacity: 0.55,
      borderColor: themeColor.lightBlack + '20',
    },
    dimmed: {
      opacity: 0.4,
    },
    textDimmed: {
      color: themeColor.lightBlack,
    },
    /* Card Header */
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: s(14),
      paddingTop: vs(12),
      paddingBottom: vs(8),
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: s(8),
    },
    brandLogo: {
      width: s(36),
      height: s(36),
      borderRadius: s(18),
      backgroundColor: themeColor.lightBlack + '15',
    },
    brandLogoPlaceholder: {
      width: s(36),
      height: s(36),
      borderRadius: s(18),
      backgroundColor: themeColor.secondery + '30',
      justifyContent: 'center',
      alignItems: 'center',
    },
    brandLogoPlaceholderText: {
      color: themeColor.secondery,
      fontSize: fontSizes.FONT16,
      fontFamily: fontFamily.boldfont,
    },
    brandName: {
      color: themeColor.text,
      fontSize: 15,
      fontFamily: fontFamily.semifont,
    },
    /* Rank */
    rankBadge: {
      backgroundColor: themeColor.secondery + '20',
      borderRadius: s(20),
      paddingHorizontal: s(10),
      paddingVertical: vs(4),
      borderWidth: 1,
      borderColor: themeColor.secondery + '40',
    },
    rankBadgeExpired: {
      backgroundColor: themeColor.lightBlack + '15',
      borderColor: themeColor.lightBlack + '25',
    },
    rankText: {
      color: themeColor.secondery,
      fontSize: fontSizes.FONT12,
      fontFamily: fontFamily.boldfont,
    },
    rankTextExpired: {
      color: themeColor.lightBlack,
    },
    /* Divider */
    divider: {
      height: 1,
      backgroundColor: themeColor.secondery + '20',
      marginHorizontal: s(14),
    },
    dividerDimmed: {
      backgroundColor: themeColor.lightBlack + '15',
    },

    /* Offer description */
    offerDescription: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontFamily: fontFamily.normalfont,
      paddingHorizontal: s(14),
      paddingTop: vs(10),
      paddingBottom: vs(8),
      lineHeight: ms(20),
    },
    /* Coupon code row */
    couponCodeRow: {
      flexDirection: 'row',
      marginHorizontal: s(14),
      marginBottom: vs(12),
      borderRadius: s(8),
      overflow: 'hidden',
      borderWidth: 1.5,
      borderColor: themeColor.secondery + '60',
      borderStyle: 'dashed',
    },
    couponCodeRowExpired: {
      borderColor: themeColor.lightBlack + '40',
    },
    dashedBorderLeft: {
      flex: 1,
      paddingHorizontal: s(12),
      paddingVertical: vs(10),
      justifyContent: 'center',
    },
    couponCodeText: {
      color: themeColor.secondery,
      fontSize: fontSizes.FONT16,
      fontFamily: fontFamily.boldfont,
      letterSpacing: 2,
    },
    couponCodeExpired: {
      color: themeColor.lightBlack,
    },
    copyBtn: {
      backgroundColor: themeColor.secondery,
      paddingHorizontal: s(14),
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: s(5),
      minWidth: s(80),
    },
    copyBtnExpired: {
      backgroundColor: themeColor.lightBlack + '40',
    },
    copyBtnText: {
      color: '#fff',
      fontSize: 13,
      fontFamily: fontFamily.semifont,
    },
    copyBtnTextExpired: {
      color: themeColor.lightBlack,
    },
    /* Card Footer */
    cardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: s(14),
      paddingBottom: vs(12),
    },
    footerItem: {
      flexDirection: 'column',
    },
    footerLabel: {
      color: themeColor.lightBlack,
      fontSize: 11,
      fontFamily: fontFamily.normalfont,
    },
    footerValue: {
      color: themeColor.text,
      fontSize: fontSizes.FONT12,
      fontFamily: fontFamily.semifont,
      marginTop: vs(2),
    },
    expiryChip: {
      backgroundColor: '#22C55E20',
      borderRadius: s(20),
      paddingHorizontal: s(10),
      paddingVertical: vs(5),
      borderWidth: 1,
      borderColor: '#22C55E40',
    },
    expiryChipExpired: {
      backgroundColor: '#EF444420',
      borderColor: '#EF444440',
    },
    expiryText: {
      color: '#22C55E',
      fontSize: 11,
      fontFamily: fontFamily.semifont,
    },
    expiryTextExpired: {
      color: '#EF4444',
    },
    /* Empty state */
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: vs(80),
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
      lineHeight: ms(22),
      paddingHorizontal: s(30),
    },
    fontSizes_11: {
      fontSize: 11,
    },
    fontSizes_12: {
      fontSize: 12,
    },
    fontSizes_13: {
      fontSize: 13,
    },
    fontSizes_15: {
      fontSize: 15,
    },
  });

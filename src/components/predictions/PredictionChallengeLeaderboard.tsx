import NeonBorder from '@/components/common/NeonBorder';
import { TeamIcon } from '@/assets/svg/MainSvg';
import type { themeType } from '@/interface/theme.type';
import type { ChallengeLeaderboardParticipant } from '@/service/rtkQuery/types/matchPrediction.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fontSizes } from '@/utils/helper.utils';

type PredictionChallengeLeaderboardProps = {
  participants: ChallengeLeaderboardParticipant[];
  total: number;
  isLoading: boolean;
  isRefreshing: boolean;
  isError: boolean;
  hasMore: boolean;
  onRetry: () => void;
  onLoadMore: () => void;
  themeColor: themeType;
};

const getInitial = (username: string): string =>
  username.trim().charAt(0).toUpperCase() || '?';

const PredictionChallengeLeaderboard = ({
  participants,
  total,
  isLoading,
  isRefreshing,
  isError,
  hasMore,
  onRetry,
  onLoadMore,
  themeColor,
}: PredictionChallengeLeaderboardProps) => {
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const currentParticipant = participants.find(
    participant => participant.isCurrentUser,
  );

  if (isLoading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator color={themeColor.secondery} />
        <Text style={styles.statusText}>Loading challenge cohort…</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorState}>
        <Text style={styles.statusText}>Unable to load challenge cohort.</Text>
        <TouchableOpacity
          onPress={onRetry}
          style={styles.retryButton}
          accessibilityRole="button"
          accessibilityLabel="Retry challenge leaderboard"
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (participants.length === 0) {
    return null;
  }

  return (
    <View
      style={styles.container}
      accessibilityLabel="Challenge cohort leaderboard"
    >
      <View style={styles.titleRow}>
        <View style={styles.titleGroup}>
          <TeamIcon
            width={28}
            height={28}
            fill={themeColor.golderColor}
            accessibilityElementsHidden
          />
          <Text style={styles.title}>Challenge Cohort</Text>
        </View>
        <Text style={styles.rankSummary}>
          {currentParticipant
            ? `You’re #${currentParticipant.rank} of ${total}`
            : `You’re in ${total}`}
        </Text>
      </View>
      <View style={styles.columnHeader}>
        <Text style={[styles.columnTitle, styles.rankColumn]}>Rank</Text>
        <Text style={[styles.columnTitle, styles.nameColumn]}>Name</Text>
        <Text style={styles.pointsColumn}>FP</Text>
      </View>
      <View style={styles.rows}>
        {participants.map(participant => (
          <View
            key={participant.userId}
            style={[styles.row, participant.isCurrentUser && styles.currentRow]}
          >
            {participant.isCurrentUser ? (
              <NeonBorder
                borderColor={themeColor.white}
                borderRadius={16}
                glow="medium"
              />
            ) : null}
            <Text style={[styles.rank, styles.rankColumn]}>
              {participant.rank}
            </Text>
            <View style={styles.nameColumn}>
              {participant.profilePhoto ? (
                <Image
                  source={{ uri: participant.profilePhoto }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarFallbackText}>
                    {getInitial(participant.username)}
                  </Text>
                </View>
              )}
              <Text style={styles.username} numberOfLines={1}>
                {participant.isCurrentUser ? 'You' : participant.username}
              </Text>
            </View>
            <View style={styles.pointsPill}>
              <Text style={styles.points}>{participant.pointsEarned}</Text>
            </View>
          </View>
        ))}
      </View>
      {hasMore ? (
        <TouchableOpacity
          disabled={isRefreshing}
          onPress={onLoadMore}
          style={[
            styles.loadMoreButton,
            isRefreshing && styles.loadMoreDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Load more challenge participants"
        >
          {isRefreshing ? (
            <ActivityIndicator color={themeColor.white} />
          ) : (
            <Text style={styles.loadMoreText}>Load more</Text>
          )}
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default PredictionChallengeLeaderboard;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    container: {
      marginTop: 28,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    titleGroup: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 8,
    },
    title: {
      flex: 1,
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: fontSizes.FONT14,
      includeFontPadding: false,
    },
    rankSummary: {
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: fontSizes.FONT14,
      includeFontPadding: false,
    },
    columnHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 18,
      marginBottom: 10,
      paddingHorizontal: 14,
    },
    columnTitle: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 16,
      includeFontPadding: false,
    },
    rankColumn: {
      width: 58,
    },
    nameColumn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      minWidth: 0,
    },
    pointsColumn: {
      width: 84,
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 16,
      textAlign: 'center',
      includeFontPadding: false,
    },
    rows: {
      rowGap: 12,
    },
    row: {
      position: 'relative',
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      paddingRight: 10,
      borderWidth: 1,
      borderColor: theme.lightGray,
      borderRadius: 16,
      backgroundColor: theme.cardBg,
      paddingHorizontal: 14,
      overflow: 'visible',
    },
    currentRow: {
      // borderColor: theme.white,
    },
    rank: {
      color: theme.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: fontSizes.FONT18,
      marginLeft: 8,
      includeFontPadding: false,
    },
    avatar: {
      width: 38,
      height: 38,
      borderRadius: 22,
      backgroundColor: theme.primaryLight,
    },
    avatarFallback: {
      width: 38,
      height: 38,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primaryLight,
      borderWidth: 1,
      borderColor: theme.lightGray,
    },
    avatarFallbackText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 17,
      includeFontPadding: false,
    },
    username: {
      flex: 1,
      minWidth: 0,
      marginLeft: 14,
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: fontSizes.FONT18,
      includeFontPadding: false,
    },
    pointsPill: {
      width: 74,
      minHeight: 38,
      backgroundColor: theme.primary,
      borderRadius: 22,
      borderWidth: 2,
      borderColor: theme.secondery,
      alignItems: 'center',
      justifyContent: 'center',
    },
    points: {
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: fontSizes.FONT18,
      includeFontPadding: false,
    },
    loadingState: {
      alignItems: 'center',
      rowGap: 10,
      paddingVertical: 28,
    },
    errorState: {
      alignItems: 'center',
      rowGap: 14,
      paddingVertical: 28,
    },
    statusText: {
      color: theme.lightText,
      fontFamily: fontFamily.normalfont,
      fontSize: 13,
      textAlign: 'center',
      includeFontPadding: false,
    },
    retryButton: {
      minHeight: 38,
      minWidth: 90,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.secondery,
    },
    retryText: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: 13,
      includeFontPadding: false,
    },
    loadMoreButton: {
      minHeight: 46,
      borderRadius: 12,
      marginTop: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.secondery,
    },
    loadMoreDisabled: {
      opacity: 0.7,
    },
    loadMoreText: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      includeFontPadding: false,
    },
  });

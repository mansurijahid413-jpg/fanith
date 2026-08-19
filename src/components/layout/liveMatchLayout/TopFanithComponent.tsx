import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { IMAGES } from '@/assets';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s, vs } from '@/utils/responsive.utils';
import { navigate } from '@/utils/navigation.utils';
import type { LeaderboardData, LeaderboardUser } from '@/service/rtkQuery/endpoints/pointsEndpoints';
import {
  getCompactLeaderboardUsers,
  getLeaderboardCurrentUser,
  getLeaderboardDelta,
} from '@/utils/leaderboard.utils';

interface TopFanithComponentProps {
  nearData?: LeaderboardData;
  globalData?: LeaderboardData;
  nearIsLoading?: boolean;
  globalIsLoading?: boolean;
  onSeeAll?: () => void;
}

type LeaderboardTab = 'near' | 'global';

const TopFanithComponent = ({
  nearData,
  globalData,
  nearIsLoading = false,
  globalIsLoading = false,
  onSeeAll,
}: TopFanithComponentProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('near');

  const activeData = activeTab === 'near' ? nearData : globalData;
  const activeIsLoading = activeTab === 'near' ? nearIsLoading : globalIsLoading;
  const currentUser = useMemo(
    () => getLeaderboardCurrentUser(activeData),
    [activeData],
  );
  const users = useMemo(
    () => getCompactLeaderboardUsers(activeData, activeTab === 'near'),
    [activeData, activeTab],
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>FanZen Leaderboard</Text>
        <TouchableOpacity onPress={onSeeAll} hitSlop={8}>
          <Text style={styles.seeAll}>View All</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        {(['near', 'global'] as LeaderboardTab[]).map(tab => {
          const isActive = tab === activeTab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                {tab === 'near' ? 'NEAR YOU' : 'GLOBAL'}
              </Text>
              {isActive && <View style={styles.activeTabIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.separator} />

      <View style={styles.columnHeader}>
        <Text style={[styles.columnText, styles.rankColumn]}>Rank</Text>
        <View style={styles.avatarColumn} />
        <Text style={[styles.columnText, styles.nameColumn]}>Name</Text>
        <Text style={[styles.columnText, styles.pointsColumn]}>FP</Text>
        <View style={styles.deltaColumn} />
      </View>

      {activeIsLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator color={themeColor.secondery} />
        </View>
      ) : users.length ? (
        <View style={styles.rows}>
          {users.map(user => (
            <LeaderboardRow
              key={`${user.userId}-${user.rank}`}
              item={user}
              currentUserPoints={currentUser?.points}
              showDelta={activeTab === 'near'}
              themeColor={themeColor}
            />
          ))}
        </View>
      ) : (
        <Text style={styles.emptyText}>No leaderboard data available</Text>
      )}
    </View>
  );
};

interface LeaderboardRowProps {
  item: LeaderboardUser;
  currentUserPoints?: number;
  showDelta: boolean;
  themeColor: themeType;
}

const LeaderboardRow = ({ item, currentUserPoints, showDelta, themeColor }: LeaderboardRowProps) => {
  const styles = useMemo(
    () => createStyle(themeColor, item.isCurrentUser),
    [themeColor, item.isCurrentUser],
  );
  const isCurrentUser = item.isCurrentUser;
  const delta = !showDelta || isCurrentUser
    ? undefined
    : getLeaderboardDelta(item.points, currentUserPoints);

  const handlePress = () => {
    if (isCurrentUser) {
      navigate('ProfileDetailScreen');
    } else {
      navigate('OtherUserProfileDetail', { userId: item.userId });
    }
  };

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${isCurrentUser ? 'You' : item.username}, rank ${item.rank}, ${item.points} points`}
    >
      <Text style={[styles.rankText, styles.rankColumn]}>#{item.rank}</Text>
      <View style={styles.avatarColumn}>
        <FastImage
          source={item.profileImage ? { uri: item.profileImage } : IMAGES.normalUser}
          style={styles.avatar}
        />
      </View>
      <Text style={[styles.nameText, styles.nameColumn]} numberOfLines={1}>
        {isCurrentUser ? 'You' : item.username}
      </Text>
      <View style={styles.pointsColumn}>
        <Text style={styles.pointsText}>{item.points}</Text>
      </View>
      <View style={styles.deltaColumn}>
        {delta !== undefined && (
          <Text style={styles.deltaText}>▲{delta}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default TopFanithComponent;

const createStyle = (themeColor: themeType, isCurrentUser = false) =>
  StyleSheet.create({
    container: {
      marginVertical: vs(8),
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: s(16),
      marginBottom: vs(10),
    },
    title: {
      color: themeColor.text,
      fontSize: ms(17),
      fontFamily: fontFamily.semifont,
    },
    seeAll: {
      color: themeColor.secondery,
      fontSize: ms(13),
      fontFamily: fontFamily.semifont,
    },
    tabs: {
      flexDirection: 'row',
      paddingHorizontal: s(18),
    },
    tab: {
      flex: 1,
      alignItems: 'center',
      paddingBottom: vs(8),
      position: 'relative',
    },
    tabText: {
      color: themeColor.extraLightText,
      fontSize: ms(14),
      fontFamily: fontFamily.semifont,
    },
    activeTabText: {
      color: themeColor.text,
    },
    activeTabIndicator: {
      position: 'absolute',
      bottom: 0,
      left: s(12),
      right: s(12),
      height: vs(3),
      borderRadius: vs(1.5),
      backgroundColor: themeColor.text,
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: themeColor.text,
      opacity: 0.85,
      marginHorizontal: s(18),
    },
    columnHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: s(18),
      marginTop: vs(10),
      marginBottom: vs(6),
    },
    columnText: {
      color: themeColor.text,
      fontSize: ms(13),
      fontFamily: fontFamily.semifont,
    },
    rankColumn: {
      width: s(53),
    },
    avatarColumn: {
      width: s(40),
      alignItems: 'center',
    },
    nameColumn: {
      flex: 1,
      marginLeft: s(3),
    },
    pointsColumn: {
      width: s(61),
      alignItems: 'center',
    },
    deltaColumn: {
      width: s(38),
      alignItems: 'center',
    },
    rows: {
      gap: vs(6),
    },
    row: {
      minHeight: vs(52),
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: s(18),
      paddingHorizontal: s(8),
      paddingVertical: vs(5),
      borderRadius: s(13),
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: themeColor.gray,
      backgroundColor: themeColor.primaryLight,
      ...(isCurrentUser && {
        borderWidth: 2,
        borderColor: '#ff5b5b',
        shadowColor: '#ff5b5b',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.95,
        shadowRadius: 9,
        elevation: 7,
      }),
    },
    rankText: {
      color: themeColor.text,
      fontSize: ms(14),
      fontFamily: fontFamily.normalfont,
    },
    avatar: {
      width: s(32),
      height: s(32),
      borderRadius: s(16),
      borderWidth: isCurrentUser ? 1 : 0,
      borderColor: themeColor.text,
    },
    nameText: {
      color: themeColor.text,
      fontSize: ms(14),
      fontFamily: fontFamily.semifont,
    },
    pointsText: {
      color: themeColor.text,
      fontSize: ms(14),
      fontFamily: fontFamily.semifont,
      paddingHorizontal: s(7),
      paddingVertical: vs(5),
      minWidth: s(56),
      textAlign: 'center',
      borderRadius: s(18),
      borderWidth: 1.5,
      borderColor: themeColor.secondery,
      backgroundColor: themeColor.primary,
    },
    deltaText: {
      color: themeColor.green,
      backgroundColor: themeColor.black,
      borderRadius: s(10),
      paddingHorizontal: s(4),
      paddingVertical: vs(2),
      fontSize: ms(9),
      fontFamily: fontFamily.semifont,
    },
    loader: {
      height: vs(80),
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyText: {
      color: themeColor.extraLightText,
      textAlign: 'center',
      fontSize: ms(13),
      marginVertical: vs(24),
      fontFamily: fontFamily.mediumfont,
    },
  });

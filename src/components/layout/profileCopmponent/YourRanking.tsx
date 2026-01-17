import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { RankingUser } from '@/utils/content.utils';

interface YourRankingProps {
  rankings: RankingUser[];
}

const YourRanking = ({ rankings }: YourRankingProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = createStyle(themeColor);
  const { user } = useSelector((state: RootState) => state.AuthManager);

  const renderHeader = () => (
    <View style={styles.tableHeader}>
      <Text style={[styles.headerText, styles.rankColumn]}>#</Text>
      <Text style={[styles.headerText, styles.nameColumn]}>Name</Text>
      <Text style={[styles.headerText, styles.pointsColumn]}>PTS</Text>
    </View>
  );

  const renderRankingItem = ({ item }: { item: RankingUser }) => {
    const isCurrentUser = item?.userId === user?.id;

    return (
      <View
        style={[
          styles.tableRow,
          isCurrentUser && styles.currentUserRow,
        ]}
      >
        <Text style={[styles.cellText, styles.rankColumn]}>{item.rank}</Text>

        <View style={[styles.nameCell, styles.nameColumn]}>
          <Image source={{ uri: item.profileImage }} style={styles.userImage} />
          <Text style={styles.cellText}>{item.username}</Text>
        </View>

        <Text style={[styles.cellText, styles.pointsColumn]}>
          {item.lifetimePoints.toLocaleString()}
        </Text>
      </View>
    );
  };


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Ranking</Text>

      <View style={styles.tableContainer}>
        {renderHeader()}
        <FlatList
          data={rankings}
          renderItem={renderRankingItem}
          keyExtractor={item => item.id}
          scrollEnabled={false}
        />
      </View>
    </View>
  );
};

export default YourRanking;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginTop: 25,
      paddingHorizontal: 15,
      marginBottom: 30,
    },
    title: {
      fontSize: 18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: 15,
    },
    tableContainer: {
      borderRadius: 12,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: themeColor.lightBlack,
    },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: themeColor.primaryLight,
      paddingVertical: 12,
      paddingHorizontal: 15,
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack,
    },
    tableRow: {
      flexDirection: 'row',
      paddingVertical: 12,
      paddingHorizontal: 15,
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack,
      alignItems: 'center',
    },
    currentUserRow: {
      backgroundColor: 'rgba(158, 29, 29, 0.2)',
    },
    headerText: {
      fontSize: 14,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
    },
    cellText: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      color: themeColor.text,
    },
    rankColumn: {
      width: 60,
    },
    nameColumn: {
      flex: 1,
    },
    pointsColumn: {
      width: 80,
      textAlign: 'right',
    },
    nameCell: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    userImage: {
      width: 32,
      height: 32,
      borderRadius: 16,
    },
  });

// import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
// import React, { useMemo } from 'react';
// import { useSelector } from 'react-redux';
// import { RootState } from '@/store';
// import { themeType } from '@/interface/theme.type';
// import { fontFamily } from '@/utils/fontIcon.utils';
// import { navigate } from '@/utils/navigation.utils';

// interface Team {
//   id: string;
//   name: string;
//   logoUrl: string;
//   lifetimePoints: number;
//   followersCount?: number;
// }

// interface FanTribeLeaderBoardCardProps {
//   item: Team;
// }

// const FanTribeLeaderBoardCard = ({ item }: FanTribeLeaderBoardCardProps) => {
//   const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
//   const styles = useMemo(() => createStyle(themeColor), [themeColor]);

//   return (
//     <TouchableOpacity style={styles.cardContainer} onPress={() => navigate('TeamPediaDetailScreen', { teamId: item.externalTeamId })}>
//       <View style={styles.headerContainer}>
//         <Image
//           source={{ uri: item.logoUrl }}
//           style={styles.teamLogo}
//           resizeMode="contain"
//         />

//         <Text style={styles.teamName} numberOfLines={2} ellipsizeMode="tail">
//           {item.name}
//         </Text>
//       </View>

//       <View style={styles.pointsContainer}>
//         <View style={styles.pointRow}>
//           <Text style={styles.pointLabel}>Fan Tribe points</Text>
//           <Text style={styles.pointValue}>
//             {item.lifetimePoints}
//           </Text>
//         </View>
//       </View>
//     </TouchableOpacity>
//   );
// };

// export default FanTribeLeaderBoardCard;

// const createStyle = (themeColor: themeType) =>
//   StyleSheet.create({
//     cardContainer: {
//       borderRadius: 12,
//       padding: 10,
//       width: 160,
//       marginRight: 12,
//       borderWidth: 1,
//       borderColor: themeColor.primaryLight,
//       backgroundColor: themeColor.primary,
//     },
//     headerContainer: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       marginBottom: 12,
//     },
//     teamLogo: {
//       width: 25,
//       height: 25,
//       marginRight: 6,
//     },
//     teamName: {
//       color: themeColor.text,
//       fontSize: 14,
//       fontFamily: fontFamily.semifont,
//       width: '78%',
//     },
//     pointsContainer: {
//       gap: 8,
//     },
//     pointRow: {
//       flexDirection: 'row',
//       justifyContent: 'space-between',
//       alignItems: 'center',
//     },
//     pointLabel: {
//       color: themeColor.lightBlack,
//       fontSize: 12,
//       fontFamily: fontFamily.mediumfont,
//     },
//     pointValue: {
//       color: themeColor.text,
//       fontSize: 16,
//       fontFamily: fontFamily.semifont,
//     },
//   });



import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';

interface Team {
  id: string;
  name: string;
  logoUrl: string;
  lifetimePoints: number;
  externalTeamId?: string;
}

interface FanTribeLeaderBoardCardProps {
  item: Team;
}

const FanTribeLeaderBoardCard = ({ item }: FanTribeLeaderBoardCardProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // optional → show short name like SRH
  const shortName = item.name
    ?.split(' ')
    ?.map(w => w[0])
    ?.join('')
    ?.toUpperCase();

  return (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() =>
        navigate('TeamPediaDetailScreen', { teamId: item.externalTeamId })
      }
      activeOpacity={0.9}
    >
      {/* Logo Circle */}
      <View style={styles.logoWrapper}>
        <Image
          source={{ uri: item.logoUrl }}
          style={styles.teamLogo}
          resizeMode="contain"
        />
      </View>

      {/* Team Short Name */}
      <Text style={styles.teamName}>{shortName}</Text>

      {/* Points Pill */}
      <View style={styles.pointsPill}>
        <Text style={styles.pointsText}>{item.lifetimePoints} Pts</Text>
      </View>
    </TouchableOpacity>
  );
};

export default FanTribeLeaderBoardCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    cardContainer: {
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 18,
      backgroundColor: themeColor.primary,
    },

    /* ---------- Logo Circle ---------- */
    logoWrapper: {
      width: 100,
      height: 100,
      borderRadius: 60,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: themeColor.primary, // dark circle like screenshot
      borderWidth: 1,
      borderColor: themeColor.lightBlack,
      overflow: 'hidden',
    },

    teamLogo: {
      width: 70,
      height: 70,
    },

    /* ---------- Team Name ---------- */
    teamName: {
      fontSize: 18,
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      letterSpacing: 1.2,
    },

    /* ---------- Points Pill ---------- */
    pointsPill: {
      backgroundColor: themeColor.text,
      paddingHorizontal: 13,
      paddingVertical: 5,
      borderRadius: 20,
    },

    pointsText: {
      fontSize: 16,
      color: themeColor.secondery,
      fontFamily: fontFamily.semifont,
    },
  });

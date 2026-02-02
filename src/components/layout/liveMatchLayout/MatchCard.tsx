// import { IplBgImage } from '@/assets/svg/ConstantImagesSvg';
// import { themeType } from '@/interface/theme.type';
// import { RootState } from '@/store';
// import { fontFamily } from '@/utils/fontIcon.utils';
// import { fontSizes, width } from '@/utils/helper.utils';
// import React, { useMemo } from 'react';
// import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
// import { useSelector } from 'react-redux';
// import FastImage from '@d11/react-native-fast-image';

// import moment from 'moment';
// import { IMAGES } from '@/assets';

// interface TeamInfo {
//   logo: any;
//   runs: number;
//   wickets: number;
//   oversPlayed: string;
//   shortName?: string;
// }

// interface MatchCardProps {
//   teamA: TeamInfo;
//   teamB: TeamInfo;
//   leagueName: string;
//   weekday: string;
//   isLive?: boolean;
//   startTime?: string;
//   isActive?: boolean;
//   onPress?: () => void;
// }

// const MatchCard = ({
//   teamA,
//   teamB,
//   leagueName,
//   weekday,
//   isLive = false,
//   startTime,
//   isActive = false,
//   onPress,
// }: MatchCardProps) => {
//   const { themeColor, isDarkTheme } = useSelector(
//     (state: RootState) => state.ThemeManager,
//   );
//   const styles = useMemo(() => createStyle(themeColor), [themeColor]);

//   const cardContent = (
//     <TouchableOpacity
//       style={[styles.card, isActive && styles.cardActive]}
//       onPress={onPress}
//       activeOpacity={0.7}
//     >
//       <View style={StyleSheet.absoluteFillObject}>
//         <FastImage
//           source={IMAGES.liveMatch}
//           style={[
//             styles.bgImage,
//             // { opacity: isDarkTheme ? 1 : 0.9 },
//           ]}
//           resizeMode={FastImage.resizeMode.cover}
//         />
//       </View>

//       {isLive ? (
//         <View style={styles.liveTag}>
//           <Text style={styles.liveDot}>●</Text>
//           <Text style={styles.liveText}>LIVE</Text>
//         </View>
//       ) : (
//         <View style={styles.liveTag}>
//           <Text style={[styles.liveDot, { color: themeColor.secondery }]}>●</Text>
//           <Text style={[styles.liveText, { color: themeColor.secondery }]}>UPCOMING</Text>
//         </View>
//       )}

//       {/* MAIN CONTENT */}
//       <View style={styles.row}>
//         <View style={styles.teamContainer}>
//           {teamA.logo && teamA.logo.uri && teamA.logo.uri.startsWith('https://cdn.sportmonks.com/') ? (
//             <FastImage source={teamA.logo} style={styles.logo} />
//           ) : (
//             <Text style={styles.teamName}>{teamA?.shortName}</Text>
//           )}
//           {isLive && (
//             <>
//               <Text style={styles.score}>
//                 {teamA.runs}/{teamA.wickets}
//               </Text>
//               <Text style={styles.overs}>({teamA.oversPlayed})</Text>
//             </>
//           )}
//         </View>

//         <View style={styles.vsContainer}>
//           <Text style={styles.vs}>V/s</Text>
//         </View>

//         <View style={styles.teamContainer}>
//           {teamB.logo && teamB.logo.uri && teamB.logo.uri.startsWith('https://cdn.sportmonks.com/') ? (
//             <FastImage source={teamB.logo} style={styles.logo} />
//           ) : (
//             <Text style={styles.teamName}>{teamB?.shortName}</Text>
//           )}
//           {isLive && (
//             <>
//               <Text style={styles.score}>{teamB.runs}</Text>
//               <Text style={styles.overs}>({teamB.oversPlayed})</Text>
//             </>
//           )}
//         </View>
//       </View>

//       <View style={styles.footer}>
//         <Text style={styles.league}>
//           {isLive ? 'Enter Game Room' : `Starting at : ${moment(startTime).format('ddd, DD MMM - hh:mm A')}`}
//         </Text>
//       </View>
//     </TouchableOpacity>
//   );

//   if (isActive) {
//     return (
//       <View style={styles.glowWrapper}>

//       <View style={styles.activeBorderWrapper}>
//         {cardContent}
//       </View>
//       </View>
//     );
//   }

//   return cardContent;
// };

// export default MatchCard;

// const createStyle = (themeColor: themeType) =>
//   StyleSheet.create({
//     glowWrapper: {
//       borderRadius: 20,
//       padding: 1.5,
//       shadowColor: '#ff2d2d',
//       shadowOffset: { width: 0, height: 5 },
//       shadowOpacity: 0.4,
//       shadowRadius: 14,

//       // Android glow
//       elevation: 1,
//     },

//     activeBorderWrapper: {
//       borderRadius: 17,
//       padding: 2,
//       marginRight: 20,
//       borderWidth: 1.3,
//       borderColor: 'rgba(255, 255, 255, 0.95)',
//       overflow: 'hidden',
//       backgroundColor: 'transparent',
//       // Red only as soft shadow near white border
//       shadowColor: '#DC3545',
//       shadowOffset: { width: 0, height: 1 },
//       shadowOpacity: 1,
//       shadowRadius: 10,
//       elevation: 6,
//     },
//     cardActive: {
//       marginRight: 0,
//     },
//     card: {
//       backgroundColor: 'transparent',
//       borderRadius: 15,
//       marginRight: 20,
//       position: 'relative',
//       width: width - 50,
//       borderWidth: 0,
//       overflow: 'hidden',
//       // minHeight: 150,
//     },
//     liveTag: {
//       backgroundColor: '#D6D5D5',
//       flexDirection: 'row',
//       alignSelf: 'flex-end',
//       alignItems: 'center',
//       paddingHorizontal: 10,
//       paddingVertical: 4,
//       borderRadius: 4,
//       marginBottom: 10,
//       right: 10,
//       top: 10,
//     },
//     liveDot: {
//       color: themeColor.green,
//       marginRight: 3,
//       textAlignVertical: 'center',
//       bottom: 2,
//     },
//     liveText: {
//       color: themeColor.green,
//       fontFamily: fontFamily.mediumfont,
//       fontSize: 12,
//     },
//     row: {
//       flexDirection: 'row',
//       justifyContent: 'center',
//       columnGap: 30,
//       marginVertical: 15,
//     },
//     teamContainer: {
//       alignItems: 'center',
//     },
//     logo: {
//       width: 75,
//       height: 55,
//       resizeMode: 'contain',
//       marginBottom: 4,
//     },
//     score: {
//       color: themeColor.text,
//       fontSize: 14,
//       fontWeight: '700',
//     },
//     overs: {
//       color: themeColor.text,
//       fontSize: 12,
//     },
//     vsContainer: {
//       justifyContent: 'center',
//     },
//     vs: {
//       borderWidth: 1,
//       borderColor: themeColor.text,
//       paddingVertical: 2,
//       paddingHorizontal: 10,
//       fontFamily: fontFamily.semifont,
//       fontSize: 16,
//       color: themeColor.text,
//       borderRadius: 8,
//     },
//     footer: {
//       marginTop: 'auto',
//       paddingVertical: 10,
//       paddingHorizontal: 10,
//     },
//     league: {
//       color: themeColor.white,
//       fontFamily: fontFamily.semifont,
//       fontSize: 14,
//       lineHeight: 20,
//     },
//     weekday: {
//       color: themeColor.white,
//       marginTop: 2,
//       fontFamily: fontFamily.semifont,
//       fontSize: 12,
//     },
//     teamName: {
//       fontSize: fontSizes.FONT18,
//       fontFamily: fontFamily.mediumfont,
//       color: themeColor.text
//     },
//     bgImage: {
//       width: '100%',
//       height: '100%',
//     },

//   });


import { IplBgImage } from '@/assets/svg/ConstantImagesSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes, width } from '@/utils/helper.utils';
import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';

import moment from 'moment';

interface TeamInfo {
  logo: any;
  runs: number;
  wickets: number;
  oversPlayed: string;
  shortName?: string;
}

interface MatchCardProps {
  teamA: TeamInfo;
  teamB: TeamInfo;
  leagueName: string;
  weekday: string;
  isLive?: boolean;
  isActive?: boolean;
  startTime?: string;
  onPress?: () => void;
}

const MatchCard = ({
  teamA,
  teamB,
  leagueName,
  weekday,
  isLive = false,
  isActive = false,
  startTime,
  onPress,
}: MatchCardProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[StyleSheet.absoluteFillObject, { paddingVertical: 15 }]}>
        <IplBgImage rectOpacity={isDarkTheme ? 0.09 : 0.2} />
      </View>

      {isLive ? (
        <View style={styles.liveTag}>
          <Text style={styles.liveDot}>●</Text>
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      ) : (
        <View style={styles.liveTag}>
          <Text style={[styles.liveDot, { color: themeColor.secondery }]}>●</Text>
          <Text style={[styles.liveText, { color: themeColor.secondery }]}>UPCOMING</Text>
        </View>
      )}

      {/* MAIN CONTENT */}
      <View style={styles.row}>
        <View style={styles.teamContainer}>
          {teamA.logo && teamA.logo.uri && teamA.logo.uri.startsWith('https://cdn.sportmonks.com/') ? (
            <FastImage source={teamA.logo} style={styles.logo} />
          ) : (
            <Text style={styles.teamName}>{teamA?.shortName}</Text>
          )}
          {isLive && (
            <>
              <Text style={styles.score}>
                {teamA.runs}/{teamA.wickets}
              </Text>
              <Text style={styles.overs}>({teamA.oversPlayed})</Text>
            </>
          )}
        </View>

        <View style={styles.vsContainer}>
          <Text style={styles.vs}>V/s</Text>
        </View>

        <View style={styles.teamContainer}>
          {teamB.logo && teamB.logo.uri && teamB.logo.uri.startsWith('https://cdn.sportmonks.com/') ? (
            <FastImage source={teamB.logo} style={styles.logo} />
          ) : (
            <Text style={styles.teamName}>{teamB?.shortName}</Text>
          )}
          {isLive && (
            <>
              <Text style={styles.score}>
                {teamB.runs}/{teamB.wickets}
              </Text>
              <Text style={styles.overs}>({teamB.oversPlayed})</Text>
            </>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.league}>
          {isLive ? 'Enter Game Room' : `Starting at : ${moment(startTime).format('ddd, DD MMM - hh:mm A')}`}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default MatchCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    card: {
      backgroundColor: themeColor.cardBg,
      borderRadius: 15,
      marginRight: 20,
      position: 'relative',
      width: width - 50,
      borderWidth: 0,
      overflow: 'hidden',
      // minHeight: 150,
    },
    liveTag: {
      backgroundColor: '#D6D5D5',
      flexDirection: 'row',
      alignSelf: 'flex-end',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 4,
      marginBottom: 10,
      right: 10,
      top: 10,
    },
    liveDot: {
      color: themeColor.green,
      marginRight: 3,
      textAlignVertical: 'center',
      bottom: 2,
    },
    liveText: {
      color: themeColor.green,
      fontFamily: fontFamily.mediumfont,
      fontSize: 12,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'center',
      columnGap: 30,
      marginVertical: 15,
    },
    teamContainer: {
      alignItems: 'center',
    },
    logo: {
      width: 75,
      height: 55,
      resizeMode: 'contain',
      marginBottom: 4,
    },
    score: {
      color: themeColor.text,
      fontSize: 14,
      fontWeight: '700',
    },
    overs: {
      color: themeColor.text,
      fontSize: 12,
    },
    vsContainer: {
      justifyContent: 'center',
    },
    vs: {
      borderWidth: 1,
      borderColor: themeColor.text,
      paddingVertical: 2,
      paddingHorizontal: 10,
      fontFamily: fontFamily.semifont,
      fontSize: 16,
      color: themeColor.text,
      borderRadius: 8,
    },
    footer: {
      marginTop: 'auto',
      backgroundColor: themeColor.secondery,
      paddingVertical: 10,
      paddingHorizontal: 10,
    },
    league: {
      color: themeColor.white,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      lineHeight: 20,
    },
    weekday: {
      color: themeColor.white,
      marginTop: 2,
      fontFamily: fontFamily.semifont,
      fontSize: 12,
    },
    teamName: {
      fontSize: fontSizes.FONT18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text
    }
  });


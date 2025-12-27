import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import React, { useMemo, useState } from 'react';
import moment from 'moment';
import { themeType } from '../../../interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import {
  GameRoomCardSvg,
  GameRoomCardSvg2,
  RedDivider,
  VSIcon,
} from '@/assets/svg/GameRoomComponentSvg';
import GameRoomButton from '@/components/buttons/GameRoomButton';
import LinearGradient from 'react-native-linear-gradient';
import { navigate } from '@/utils/navigation.utils';
import TeamSelectionModal from '@/components/modals/TeamSelectionModal';

interface GameRoomCardProps {
  item: {
    id: string;
    status: string;
    teamA: {
      id: string;
      name: string;
      shortName: string;
      logo: any;
      score: string;
      overs: string;
    };
    teamB: {
      id: string;
      name: string;
      shortName: string;
      logo: any;
      score: string;
      overs: string;
    };
    matchTitle: string;
    timer: string;
  };
}

const GameRoomCard = ({ item }: GameRoomCardProps) => {

  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [showTeamModal, setShowTeamModal] = useState(false);

  const handleEnterChatRoom = () => {
    if (item.status === 'UPCOMING') {
      // Don't open modal for upcoming matches
      return;
    }
    setShowTeamModal(true);
  };

  const handleTeamSelect = (team: 'teamA' | 'teamB') => {
    setShowTeamModal(false);

    console.log("team", team);
    console.log("item", item);


    navigate('LiveChat', {
      matchId: item.id,
      team: team,
      teamA: item.teamA,
      teamB: item.teamB,
      matchTitle: item.matchTitle,
      supportedTeamId: team === 'teamA' ? item.teamA.id : item.teamB.id,
    });
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.svgContainer}>
          <GameRoomCardSvg
            width="100%"
            height="100%"
            stroke={themeColor.text}
            isDarkTheme={isDarkTheme}
          />
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <Text style={styles.matchTitle}>{item.teamA.shortName} V/s {item.teamB.shortName}</Text>
          </View>

          <View style={styles.teamsContainer}>
            <View style={styles.teamSection}>
              <Image
                source={item.teamA.logo}
                style={styles.teamLogo}
                resizeMode="contain"
              />
              <Text style={styles.teamName}>{item.teamA.shortName}</Text>
              {item.status !== 'UPCOMING' && (
                <>
                  <Text style={styles.score}>{item.teamA.score}</Text>
                  <Text style={styles.overs}>{item.teamA.overs}</Text>
                </>
              )}
            </View>

            <View style={styles.vsSection}>
              <VSIcon
                fill={isDarkTheme ? themeColor.white : themeColor.secondery}
              />
              {item.status === 'UPCOMING' && (
                <Text style={styles.startTimeText}>
                  {moment(item.timer).format('ddd, DD MMM - hh:mm A')}
                </Text>
              )}
            </View>

            <View style={styles.teamSection}>
              <Image
                source={item.teamB.logo}
                style={styles.teamLogo}
                resizeMode="contain"
              />
              <Text style={styles.teamName}>{item.teamB.shortName}</Text>
              {item.status !== 'UPCOMING' && (
                <>
                  <Text style={styles.score}>{item.teamB.score}</Text>
                  <Text style={styles.overs}>{item.teamB.overs}</Text>
                </>
              )}
            </View>
          </View>
          <RedDivider color={themeColor.secondery} />

          <GameRoomButton
            title="ENTER CHAT ROOM"
            onPress={handleEnterChatRoom}
            isLocked={item.status === 'UPCOMING'}
          />
        </View>
      </View>

      {/* Team Selection Modal */}
      <TeamSelectionModal
        visible={showTeamModal}
        onClose={() => setShowTeamModal(false)}
        teamA={item.teamA}
        teamB={item.teamB}
        onSelectTeam={handleTeamSelect}
      />
    </>
  );
};

export default GameRoomCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      width: 323,
      height: 248,
      alignSelf: 'center',
      marginVertical: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    svgContainer: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 0,
    },
    contentContainer: {
      width: '100%',
      height: '100%',
      zIndex: 1,
      padding: 15,
      justifyContent: 'space-between',
    },
    header: {
      alignItems: 'center',
      marginTop: '-4%',
    },
    matchTitle: {
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: 14,
      textTransform: 'uppercase',
    },
    teamsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 10,
    },
    teamSection: {
      alignItems: 'center',
      width: '30%',
    },
    teamLogo: {
      width: 50,
      height: 50,
      marginBottom: 5,
    },
    teamName: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 12,
      marginBottom: 5,
    },

    score: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 14,
    },
    overs: {
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      fontSize: 12,
    },
    vsSection: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    startTimeText: {
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontSize: 10,
      marginTop: 5,
      textAlign: 'center',
    },
    timerIcon: {
      color: themeColor.secondery,
      marginBottom: 5,
      fontSize: 12,
    },
    vsText: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 30,
      fontStyle: 'italic',
    },
    button: {
      backgroundColor: '#9E1D1D',
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 10,
      alignItems: 'center',
      marginBottom: 20,
      marginHorizontal: 20,
    },
    buttonText: {
      color: themeColor.white,
      fontFamily: fontFamily.mediumfont,
      fontSize: 14,
    },
    gradientBG: {
      width: 323,
      height: 248,
      alignSelf: 'center',
      marginVertical: 10,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 12,
      overflow: 'hidden',
    },
    devider: {
      width: '70%',
      height: 1,
      backgroundColor: themeColor.secondery,
      alignSelf: 'center',
    },
  });

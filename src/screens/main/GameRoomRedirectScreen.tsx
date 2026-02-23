import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { navigateAndSimpleReset, navigateBack, navigate } from '@/utils/navigation.utils';
import { useLazyGetRoomInfoQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import TeamSelectionModal from '@/components/modals/TeamSelectionModal';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export default function GameRoomRedirectScreen({ route }: any) {
  const { matchId, matchTitle, teamA, teamB } = route.params;
  const [getRoomInfo] = useLazyGetRoomInfoQuery();
  const [showModal, setShowModal] = useState(false);
  const [fetchedRoomInfo, setFetchedRoomInfo] = useState<any>(null);
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const info = await getRoomInfo(matchId).unwrap();
        setFetchedRoomInfo(info);
        if (info.myParticipation?.supportedTeamId) {
          const infoTeamAId = info.homeTeam?.id;
          const team = info.myParticipation.supportedTeamId === infoTeamAId ? 'teamA' : 'teamB';

          navigateAndSimpleReset('LiveChat', {
            matchId: info.matchId || matchId,
            team,
            teamA: teamA || info.homeTeam,
            teamB: teamB || info.awayTeam,
            matchTitle: matchTitle,
            supportedTeamId: info.myParticipation.supportedTeamId
          }, 1);
        } else {
          setShowModal(true);
        }
      } catch (err: any) {
        Alert.alert('Error', 'Failed to load match info.');
        navigateBack();
      }
    };
    if (matchId) {
      fetchInfo();
    } else {
      Alert.alert('Error', 'Match ID is missing.');
      navigateBack();
    }
  }, [matchId, matchTitle, teamA, teamB, getRoomInfo]);

  const handleTeamSelect = (team: 'teamA' | 'teamB') => {
    setShowModal(false);
    const chosenTeamA = teamA || fetchedRoomInfo?.homeTeam;
    const chosenTeamB = teamB || fetchedRoomInfo?.awayTeam;
    const supportedTeamId = team === 'teamA' ? chosenTeamA?.id : chosenTeamB?.id;

    navigateAndSimpleReset('LiveChat', {
      matchId: matchId,
      team,
      teamA: chosenTeamA,
      teamB: chosenTeamB,
      matchTitle: matchTitle,
      supportedTeamId: supportedTeamId
    }, 1);
  };

  return (
    <View style={{ flex: 1, backgroundColor: themeColor.primary, justifyContent: 'center', alignItems: 'center' }}>
      {!showModal && <ActivityIndicator size="large" color={themeColor.secondery} />}
      <TeamSelectionModal
        visible={showModal}
        onClose={() => navigateBack()}
        teamA={teamA || fetchedRoomInfo?.homeTeam}
        teamB={teamB || fetchedRoomInfo?.awayTeam}
        onSelectTeam={handleTeamSelect}
      />
    </View>
  );
}

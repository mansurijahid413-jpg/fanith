import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { navigateAndSimpleReset, navigateBack, navigate } from '@/utils/navigation.utils';
import { useLazyGetRoomInfoQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import TeamSelectionModal from '@/components/modals/TeamSelectionModal';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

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

        const teamAObj = {
          id: info?.homeTeam?.id || 'home',
          name: info?.homeTeam?.name || teamA?.name || 'Home Team',
          shortName: info?.homeTeam?.shortName || teamA?.shortName || 'Home',
          logo: info?.homeTeam?.logoUrl ? { uri: info?.homeTeam?.logoUrl } : (teamA?.logo ? teamA.logo : null),
        };

        const teamBObj = {
          id: info?.awayTeam?.id || 'away',
          name: info?.awayTeam?.name || teamB?.name || 'Away Team',
          shortName: info?.awayTeam?.shortName || teamB?.shortName || 'Away',
          logo: info?.awayTeam?.logoUrl ? { uri: info?.awayTeam?.logoUrl } : (teamB?.logo ? teamB.logo : null),
        };

        const matchTitleValue = (teamAObj.name && teamBObj.name) ? `${teamAObj.shortName} Vs ${teamBObj.shortName}` : (matchTitle || 'Match Chat');

        if (info.myParticipation?.supportedTeamId) {
          const team = info.myParticipation.supportedTeamId === teamAObj.id ? 'teamA' : 'teamB';
          // Track gameroom_entry (direct path - already has participation)
          FirebaseAnalytics.logGameroomEntry(matchId, 'live');
          navigateAndSimpleReset('LiveChat', {
            matchId: matchId || info?.matchId || info?.id,
            team,
            teamA: teamAObj,
            teamB: teamBObj,
            matchTitle: matchTitleValue,
            supportedTeamId: info.myParticipation.supportedTeamId,
            isFromNotification: true
          }, 0);
        } else {
          setShowModal(true);
        }
      } catch (err: any) {
        console.error('Failed to load match info:', err);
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
    const info = fetchedRoomInfo;

    const teamAObj = {
      id: info?.homeTeam?.id || 'home',
      name: info?.homeTeam?.name || teamA?.name || 'Home Team',
      shortName: info?.homeTeam?.shortName || teamA?.shortName || 'Home',
      logo: info?.homeTeam?.logoUrl ? { uri: info?.homeTeam?.logoUrl } : (teamA?.logo ? teamA.logo : null),
    };

    const teamBObj = {
      id: info?.awayTeam?.id || 'away',
      name: info?.awayTeam?.name || teamB?.name || 'Away Team',
      shortName: info?.awayTeam?.shortName || teamB?.shortName || 'Away',
      logo: info?.awayTeam?.logoUrl ? { uri: info?.awayTeam?.logoUrl } : (teamB?.logo ? teamB.logo : null),
    };

    const matchTitleValue = (teamAObj.name && teamBObj.name) ? `${teamAObj.shortName} Vs ${teamBObj.shortName}` : (matchTitle || 'Match Chat');
    const supportedTeamId = team === 'teamA' ? teamAObj.id : teamBObj.id;
    // Track gameroom_entry (team-selection path)
    FirebaseAnalytics.logGameroomEntry(matchId || info?.matchId || info?.id, 'live');
    navigateAndSimpleReset('LiveChat', {
      matchId: matchId || info?.matchId || info?.id,
      team,
      teamA: teamAObj,
      teamB: teamBObj,
      matchTitle: matchTitleValue,
      supportedTeamId: supportedTeamId,
      isFromNotification: true
    }, 0);
  };

  return (
    <View style={{ flex: 1, backgroundColor: themeColor.primary, justifyContent: 'center', alignItems: 'center' }}>
      {!showModal && <ActivityIndicator size="large" color={themeColor.secondery} />}
      <TeamSelectionModal
        visible={showModal}
        onClose={() => navigateBack()}
        teamA={teamA || {
          id: fetchedRoomInfo?.homeTeam?.id,
          name: fetchedRoomInfo?.homeTeam?.name,
          logo: fetchedRoomInfo?.homeTeam?.logoUrl ? { uri: fetchedRoomInfo?.homeTeam?.logoUrl } : null
        }}
        teamB={teamB || {
          id: fetchedRoomInfo?.awayTeam?.id,
          name: fetchedRoomInfo?.awayTeam?.name,
          logo: fetchedRoomInfo?.awayTeam?.logoUrl ? { uri: fetchedRoomInfo?.awayTeam?.logoUrl } : null
        }}
        onSelectTeam={handleTeamSelect}
      />
    </View>
  );
}

import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert } from 'react-native';
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { TLiveChatStackProps } from '@/interface/navigation.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import StackHeader from '@/components/headers/StackHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import { width } from '@/utils/helper.utils';
import FandomLeaderBoard from '@/components/layout/fanithComponent/FandomLeaderBoard';
import { useSocket } from '@/service/socket/SocketContext';
import ChatBubble from '@/components/layout/liveChatComponent/ChatBubble';
import ChatInput from '@/components/layout/liveChatComponent/ChatInput';
import { fontFamily } from '@/utils/fontIcon.utils';
import TugOfWarChatSpeed from '@/components/layout/liveChatComponent/TugOfWarComp';
import {
  useLazyGetRoomInfoQuery,
  useJoinRoomMutation,
  useLazyGetMessagesQuery,
  useLazyGetStickersQuery,
  Message,
  RoomInfo,
} from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { TeamCounts, PollData } from '@/service/socket';

const tabsArray = ['LIVE FEED', 'FANITH POINT'];

const LiveChat = ({ navigation, route }: TLiveChatStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);

  // Get match data from route params
  const matchId = route?.params?.matchId;
  const selectedTeam = route?.params?.team as 'teamA' | 'teamB';
  const teamAData = route?.params?.teamA;
  const teamBData = route?.params?.teamB;

  // Local state
  const [messages, setMessages] = useState<Message[]>([]);
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [teamCounts, setTeamCounts] = useState<TeamCounts | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // API hooks
  const [getRoomInfo, { isLoading: isRoomInfoLoading }] = useLazyGetRoomInfoQuery();
  const [joinRoom] = useJoinRoomMutation();
  const [getMessages, { isLoading: isMessagesLoading }] = useLazyGetMessagesQuery();
  const [getStickers] = useLazyGetStickersQuery();

  // Socket context
  const {
    isConnected,
    connectSocket,
    // joinRoom: socketJoinRoom,
    leaveRoom: socketLeaveRoom,
    sendMessage: socketSendMessage,
    votePoll: socketVotePoll,
    onNewMessage,
    onPollUpdated,
    onTeamCounts,
    offEvent,
  } = useSocket();

  // Initialize chat room
  useEffect(() => {
    const initializeChat = async () => {
      if (!matchId || !selectedTeam) {
        Alert.alert('Error', 'Missing match or team information');
        return;
      }

      setIsInitializing(true);

      try {
        // Step 1: Connect to socket
        await connectSocket();

        // Step 2: Get room info from API
        const roomInfoResult = await getRoomInfo(matchId).unwrap();
        console.log('📋 Full Room Info Result:', JSON.stringify(roomInfoResult, null, 2));

        setRoomInfo(roomInfoResult);
        setTeamCounts({
          teamA: roomInfoResult.teamACount,
          teamB: roomInfoResult.teamBCount,
        });

        const roomId = roomInfoResult.id;
        console.log("🔹 Using Room ID for API calls:", roomId);
        console.log("type of room id", typeof roomId);


        if (!roomId) {
          throw new Error('Room ID not found in room info response');
        }

        // Step 3: Join room via API
        const res = await joinRoom({
          roomId: roomId.toString(),
          supportedTeam: selectedTeam === 'teamA' ? 'HOME' : 'AWAY',
        }).unwrap();

        console.log("room join res------>", res);

        console.log('✅ Joined room via API');


        // Step 4: Get message history from API
        const messagesResult = await getMessages(roomId).unwrap();
        console.log('📜 Message history:', messagesResult);
        setMessages(messagesResult);

        // Step 5: Get stickers from API (optional)
        try {
          const stickersResult = await getStickers(roomId).unwrap();
          console.log('🎨 Stickers:', stickersResult);
          // Store stickers in state if needed
        } catch (err) {
          console.log('No stickers available');
        }

        // Step 6: Join socket room for real-time updates
        // socketJoinRoom(roomId);
        console.log('🔌 Joined socket room');

      } catch (error: any) {
        console.error('❌ Failed to initialize chat:', error);
        Alert.alert('Error', error?.data?.message || 'Failed to load chat. Please try again.');
      } finally {
        setIsInitializing(false);
      }
    };

    initializeChat();

    // Cleanup on unmount
    return () => {
      if (roomInfo?.id) {
        socketLeaveRoom(roomInfo.id.toString());
      }
    };
  }, [matchId, selectedTeam]);

  // Setup real-time socket listeners
  useEffect(() => {
    if (!isConnected || !roomInfo?.id) return;

    // Listen for new messages
    const handleNewMessage = (message: Message) => {
      console.log('💬 New message received:', message);
      setMessages((prev) => [...prev, message]);
    };

    // Listen for poll updates
    const handlePollUpdated = (pollData: PollData) => {
      console.log('🗳️ Poll updated:', pollData);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === pollData.messageId
            ? { ...msg, pollData }
            : msg
        )
      );
    };

    // Listen for team counts
    const handleTeamCounts = (counts: TeamCounts) => {
      console.log('👥 Team counts updated:', counts);
      setTeamCounts(counts);
    };

    // Register listeners
    onNewMessage(handleNewMessage);
    onPollUpdated(handlePollUpdated);
    onTeamCounts(handleTeamCounts);

    // Cleanup listeners on unmount
    return () => {
      offEvent('message:new', handleNewMessage);
      offEvent('poll:updated', handlePollUpdated);
      offEvent('team:counts', handleTeamCounts);
    };
  }, [isConnected, roomInfo?.id]);


  // Send message handler
  const handleSendMessage = useCallback((content: string) => {
    if (!roomInfo?.id) {
      Alert.alert('Error', 'Room not initialized');
      return;
    }
    socketSendMessage(roomInfo.id.toString(), content);
  }, [roomInfo?.id, socketSendMessage]);

  // Vote poll handler
  const handleVotePoll = useCallback((messageId: string, optionId: string) => {
    if (!roomInfo?.id) {
      Alert.alert('Error', 'Room not initialized');
      return;
    }
    socketVotePoll(roomInfo.id.toString(), messageId, optionId);
  }, [roomInfo?.id, socketVotePoll]);

  const renderChatHeader = () => {
    if (!teamCounts) return null;

    const leftTeamStats = {
      id: '1',
      name: teamAData?.shortName || 'Team A',
      color: '#1E5AA8',
      totalSupporters: teamCounts.teamA,
      activeSupporters: teamCounts.teamA,
    };

    const rightTeamStats = {
      id: '2',
      name: teamBData?.shortName || 'Team B',
      color: '#9E1D1D',
      totalSupporters: teamCounts.teamB,
      activeSupporters: teamCounts.teamB,
    };

    return (
      <View style={styles.chatHeader}>
        <View style={styles.teamCountContainer}>
          <View style={styles.teamCountBadge}>
            <Text style={styles.teamCountText}>
              {teamAData?.shortName || 'Team A'}: {teamCounts.teamA}
            </Text>
          </View>
          <View style={styles.teamCountBadge}>
            <Text style={styles.teamCountText}>
              {teamBData?.shortName || 'Team B'}: {teamCounts.teamB}
            </Text>
          </View>
        </View>

        {/* <TugOfWarChatSpeed
          leftTeam={leftTeamStats}
          rightTeam={rightTeamStats}
        /> */}
      </View>
    );
  };

  const renderLiveFeed = () => {
    if (isInitializing || isRoomInfoLoading || isMessagesLoading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={themeColor.secondery} />
          <Text style={styles.loadingText}>Loading chat...</Text>
        </View>
      );
    }

    if (!isConnected) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Not connected to chat</Text>
          <Text style={styles.errorSubText}>Please check your connection</Text>
        </View>
      );
    }

    return (
      <View style={styles.chatContainer}>
        {/* {renderChatHeader()} */}

        <FlatList
          data={messages}
          keyExtractor={(item, index) => item.id || index.toString()}
          renderItem={({ item }) => (
            <ChatBubble
              message={item}
              isOwnTeam={item.team === selectedTeam}
              onVotePoll={handleVotePoll}
            />
          )}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          inverted={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No messages yet</Text>
              <Text style={styles.emptySubText}>Be the first to start the conversation!</Text>
            </View>
          }
        />

        <ChatInput
          onSend={handleSendMessage}
          disabled={!isConnected}
        />
      </View>
    );
  };

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader title="Live Chat" titleColor={themeColor.text} />
      <CustomTopTabs
        tabs={tabsArray}
        onTabChange={i => setActiveTab(i)}
        style={{
          width: width * 0.7,
          alignSelf: 'center',
          borderBottomWidth: 0,
        }}
        deviceWidth={width * 0.7}
      />

      <View style={{ flex: 1 }}>
        {activeTab === 0 && renderLiveFeed()}
        {activeTab === 1 && (
          <FandomLeaderBoard style={{ backgroundColor: themeColor.primary }} />
        )}
      </View>
    </SafeAreaWrapper>
  );
};

export default LiveChat;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      rowGap: 10,
    },
    chatContainer: {
      flex: 1,
    },
    chatHeader: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack + '30',
    },
    teamCountContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: 12,
    },
    teamCountBadge: {
      backgroundColor: themeColor.secondery + '30',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    teamCountText: {
      color: themeColor.text,
      fontSize: 14,
      fontFamily: fontFamily.semifont,
    },
    messagesList: {
      paddingVertical: 12,
      flexGrow: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
    },
    loadingText: {
      color: themeColor.text,
      fontSize: 16,
      fontFamily: fontFamily.normalfont,
      marginTop: 16,
    },
    errorText: {
      color: themeColor.text,
      fontSize: 18,
      fontFamily: fontFamily.boldfont,
      textAlign: 'center',
    },
    errorSubText: {
      color: themeColor.lightBlack,
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      marginTop: 8,
      textAlign: 'center',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 60,
    },
    emptyText: {
      color: themeColor.text,
      fontSize: 18,
      fontFamily: fontFamily.semifont,
    },
    emptySubText: {
      color: themeColor.lightBlack,
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      marginTop: 8,
    },
  });

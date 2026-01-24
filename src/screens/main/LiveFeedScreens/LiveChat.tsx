import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert } from 'react-native';
import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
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
import CreateContentBottomSheet from '@/components/modals/CreateContentBottomSheet';
import {
  useLazyGetRoomInfoQuery,
  useJoinRoomMutation,
  useLazyGetMessagesQuery,
  useLazyGetStickersQuery,
  Message as APIMessage,
  RoomInfo,
  useLazyGetOldGameRoomMessagesQuery,
  useGetGameRoomStickersQuery,
  useGetGameRoomLeaderboardQuery,
} from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { Message } from '@/service/socket/socketService';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { TeamCounts, PollData } from '@/service/socket';
import LiveScoreHeader from '@/components/headers/LiveScoreHeader';
import { BackArrow } from '@/assets/svg/AuthSvg';
import { PollIcon } from '@/assets/svg/LiveChatSVg';
import { KeyboardBackgroundView } from 'react-native-keyboard-controller';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';

const tabsArray = ['LIVE FEED', 'FANITH POINT'];

const LiveChat = ({ navigation, route }: TLiveChatStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const { user, isGuest } = useSelector((state: RootState) => state.AuthManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const initialScrollDone = useRef(false);
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const guestAuthSheetRef = useRef<BottomSheet>(null);

  // Get match data from route params
  const matchId = route?.params?.matchId;
  const selectedTeam = route?.params?.team as 'teamA' | 'teamB';
  const teamAData = route?.params?.teamA;
  const teamBData = route?.params?.teamB;
  const supportedTeamId = route?.params?.supportedTeamId;


  // Local state
  const [messages, setMessages] = useState<Message[]>([]);
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [teamCounts, setTeamCounts] = useState<TeamCounts | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [matchScore, setMatchScore] = useState<any>(null);

  const { data: roomStickers } = useGetGameRoomStickersQuery();
  // API hooks
  const [getRoomInfo, { isLoading: isRoomInfoLoading }] = useLazyGetRoomInfoQuery();
  const [joinRoom] = useJoinRoomMutation();
  const [getMessages, { isLoading: isMessagesLoading }] = useLazyGetMessagesQuery();
  // const [getStickers] = useLazyGetStickersQuery();
  const [isEndReached, setIsEndReached] = useState(false);
  const [getOldGameRoomMessages, { isLoading: isOldMessagesLoading }] = useLazyGetOldGameRoomMessagesQuery();
  const { data: leaderboardData } = useGetGameRoomLeaderboardQuery({ roomId: roomInfo?.id || '' });

  console.log("leaderBoardApi ----------> ", leaderboardData);


  // Socket context
  const {
    isConnected,
    connectSocket,
    joinRoom: socketJoinRoom,
    leaveRoom: socketLeaveRoom,
    sendMessage: socketSendMessage,
    votePoll: socketVotePoll,
    voteTrivia: socketVoteTrivia,
    onNewMessage,
    onPollUpdated,
    onTriviaUpdated,
    onTeamCounts,
    sendSticker: socketSendSticker,
    onRoomJoined,
    offEvent,
    onErrorEvent,
    onScoreUpdated,
    reactToMessage,
    unreactFromMessage,
    onReactionUpdated,
  } = useSocket();

  // Initialize chat room
  useEffect(() => {
    initialScrollDone.current = false;
    const initializeChat = async () => {
      if (!matchId || !selectedTeam || !supportedTeamId) {
        Alert.alert('Error', 'Missing match or team information');
        return;
      }

      setIsInitializing(true);

      try {
        // Step 1: Connect to socket
        await connectSocket();

        // Step 2: Get room info from API
        const roomInfoResult = await getRoomInfo(matchId).unwrap();
        console.log('📋 Full Room Info Result:--------->', roomInfo);

        setRoomInfo(roomInfoResult);
        setTeamCounts({
          teamA: roomInfoResult.teamACount,
          teamB: roomInfoResult.teamBCount,
          home: roomInfoResult.teamACount,
          away: roomInfoResult.teamBCount,
        });

        const roomId = roomInfoResult.id;
        console.log("🔹 Using Room ID for API calls:", roomId);


        if (!roomId) {
          throw new Error('Room ID not found in room info response');
        }


        socketJoinRoom(roomId, supportedTeamId);
        onRoomJoined(data => {
          console.log('📩 Room Joined:', data);
        });
        onTeamCounts(counts => {
          console.log('📩 Team Counts:', counts);
        });


        // Step 4: Get message history from API
        const messagesResult = await getMessages(roomId).unwrap();
        console.log('📜 Message history:', messagesResult);
        // Transform messages to handle nested user object and enrich with reply context
        const transformedMessages = messagesResult.map((msg: any) => ({
          ...msg,
          userName: msg.userName || msg.user?.username || msg.user?.name || 'User',
          userAvatar: msg.userAvatar || msg.user?.profilePhoto,
          timestamp: msg.timestamp || msg.createdAt,
          type: msg.messageType || msg.type || 'text',
          stickerUrl: msg.sticker?.imageUrl || msg.stickerUrl,
        }));

        // Second pass to link replyTo objects
        const enrichedMessages = transformedMessages.map((msg: any) => {
          if (msg.replyToId && !msg.replyTo) {
            const repliedMsg = transformedMessages.find((m: any) => m.id === msg.replyToId);
            return { ...msg, replyTo: repliedMsg };
          }
          return msg;
        });

        setMessages(enrichedMessages);

        // Scroll to bottom after loading history
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: false });
        }, 300);

        // Step 5: Get stickers from API (optional)
        // try {
        //   const stickersResult = await getStickers(roomId).unwrap();
        //   console.log('🎨 Stickers:', stickersResult);
        //   // Store stickers in state if needed
        // } catch (err) {
        //   console.log('No stickers available');
        // }

        onErrorEvent(error => {
          console.log('🔴 Error:', error);
        });

        // Step 6: Join socket room for real-time updates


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
  }, [matchId, selectedTeam, supportedTeamId]);

  // Setup real-time socket listeners
  useEffect(() => {
    if (!isConnected || !roomInfo?.id) return;

    // Listen for new messages
    const handleNewMessage = (message: Message | any) => {
      console.log('💬 New message received:', message);
      // Transform message to handle nested user object
      const transformedMessage: Message = {
        ...message,
        userName: message.userName || message.user?.username || message.user?.name || 'User',
        userAvatar: message.userAvatar || message.user?.profilePhoto,
        timestamp: message.timestamp || message.createdAt || new Date().toISOString(),
        type: message.messageType || message.type || 'text',
        stickerUrl: message.sticker?.imageUrl || message.stickerUrl,
      };

      setMessages((prev) => {
        // Enrich with reply context if missing
        let enrichedMessage = transformedMessage;
        if (enrichedMessage.replyToId && !enrichedMessage.replyTo) {
          const repliedMsg = prev.find((m) => m.id === enrichedMessage.replyToId);
          if (repliedMsg) {
            enrichedMessage = { ...enrichedMessage, replyTo: repliedMsg };
          }
        }

        // Check if message already exists (to prevent duplicates from optimistic updates)
        const messageExists = prev.some((msg) => msg.id === enrichedMessage.id);
        if (messageExists) {
          // Replace optimistic message with real message
          return prev.map((msg) =>
            msg.id === enrichedMessage.id ||
              (msg.id.startsWith('temp-') && msg.userId === enrichedMessage.userId && msg.content === enrichedMessage.content)
              ? enrichedMessage
              : msg
          );
        }
        // Add new message
        return [...prev, enrichedMessage];
      });

      // Scroll to bottom when new message arrives
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    };

    // Listen for poll updates
    const handlePollUpdated = (pollUpdate: any) => {
      console.log('🗳️ Poll updated:', pollUpdate);
      setMessages((prev) =>
        prev.map((msg) => {
          const isMatch =
            msg.id === pollUpdate.messageId ||
            (msg.poll && (msg.poll.id === pollUpdate.pollId || msg.poll.id === pollUpdate.id));

          if (isMatch) {
            return {
              ...msg,
              poll: msg.poll ? { ...msg.poll, ...pollUpdate } : pollUpdate,
              pollData: pollUpdate.pollData || msg.pollData
            };
          }
          return msg;
        })
      );
    };

    // Listen for team counts
    const handleTeamCounts = (counts: TeamCounts) => {
      console.log('👥 Team counts updated:', counts);
      setTeamCounts(counts);
    };

    // Listen for trivia updates
    const handleTriviaUpdated = (triviaUpdate: any) => {
      console.log('🧠 Trivia updated:', triviaUpdate);
      setMessages((prev) =>
        prev.map((msg) => {
          const isMatch =
            msg.id === triviaUpdate.messageId ||
            (msg.trivia && (msg.trivia.id === triviaUpdate.triviaId || msg.trivia.id === triviaUpdate.id));

          if (isMatch) {
            return {
              ...msg,
              trivia: msg.trivia ? { ...msg.trivia, ...triviaUpdate } : triviaUpdate,
            };
          }
          return msg;
        })
      );
    };

    // Listen for score updates
    const handleScoreUpdated = (data: any) => {
      console.log('🏏 Score Update', data);
      setMatchScore(data);
    };

    // Listen for reaction updates
    const handleReactionUpdated = (data: any) => {
      console.log('❤️ Reaction updated:', data);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === data.messageId
            ? {
              ...msg,
              reactions: data.reactions,
              likeCount: data.likeCount,
              loveCount: data.loveCount,
              laughCount: data.laughCount,
              wowCount: data.wowCount,
              sadCount: data.sadCount,
            }
            : msg
        )
      );
    };

    // Register listeners
    onNewMessage(handleNewMessage);
    onPollUpdated(handlePollUpdated);
    onTriviaUpdated(handleTriviaUpdated);
    onTeamCounts(handleTeamCounts);
    onScoreUpdated(handleScoreUpdated);
    onReactionUpdated(handleReactionUpdated);

    // Cleanup listeners on unmount
    return () => {
      offEvent('message:new', handleNewMessage);
      offEvent('poll:updated', handlePollUpdated);
      offEvent('trivia:updated', handleTriviaUpdated);
      offEvent('team:counts', handleTeamCounts);
      offEvent('score:updated', handleScoreUpdated);
      offEvent('message:reaction:updated', handleReactionUpdated);
    };
  }, [isConnected, roomInfo?.id]);


  // Send message handler with optimistic update
  const handleSendMessage = useCallback((content: string) => {
    if (!roomInfo?.id) {
      Alert.alert('Error', 'Room not initialized');
      return;
    }

    const replyToId = replyingTo?.id;
    const tempId = `temp-${Date.now()}-${Math.random()}`;

    // Create optimistic message
    const optimisticMessage: Message = {
      id: tempId,
      userId: user?.id || '',
      userName: user?.username || user?.name || 'You',
      userAvatar: user?.profilePhoto,
      content: content,
      team: selectedTeam,
      supportedTeamId: supportedTeamId,
      timestamp: new Date().toISOString(),
      type: 'text',
      replyToId: replyToId,
      replyTo: replyingTo || undefined,
    };

    // Add optimistic message immediately
    setMessages((prev) => [...prev, optimisticMessage]);

    // Scroll to bottom to show the new message
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Send message via socket
    socketSendMessage(roomInfo.id.toString(), content, tempId, replyToId, (response) => {
      console.log('✉️ Message sent callback:', response);
      if (response) {
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m.id === tempId);
          if (idx !== -1) {
            const newMessages = [...prev];
            // Transform response to match our message structure
            const transformedResponse: Message = {
              ...response,
              userName: response.userName || response.user?.username || response.user?.name || 'User',
              userAvatar: response.userAvatar || response.user?.profilePhoto,
              timestamp: response.timestamp || response.createdAt || new Date().toISOString(),
              type: response.messageType || response.type || 'text',
              stickerUrl: response.sticker?.imageUrl || response.stickerUrl,
            };

            // Enrich with reply context if missing
            if (transformedResponse.replyToId && !transformedResponse.replyTo) {
              const repliedMsg = prev.find((m) => m.id === transformedResponse.replyToId);
              if (repliedMsg) {
                transformedResponse.replyTo = repliedMsg;
              }
            }

            newMessages[idx] = transformedResponse;
            return newMessages;
          }
          return prev;
        });
      }
    });

    // Clear reply state
    setReplyingTo(null);
  }, [roomInfo?.id, socketSendMessage, user, selectedTeam, supportedTeamId, replyingTo]);

  // Handle reply action
  const handleReply = useCallback((message: Message) => {
    setReplyingTo(message);
  }, []);

  const handleCancelReply = useCallback(() => {
    setReplyingTo(null);
  }, []);

  // Vote poll handler
  const handleVotePoll = useCallback((messageId: string, optionNumber: number) => {
    if (isGuest) {
      handleGuestAction();
      return;
    }
    socketVotePoll(messageId, optionNumber as 1 | 2 | 3 | 4);
    // Optimistic update to show results immediately for the user
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId && msg.poll
          ? { ...msg, poll: { ...msg.poll, hasVoted: true } }
          : msg
      )
    );
  }, [socketVotePoll]);

  // Vote trivia handler
  const handleVoteTrivia = useCallback((messageId: string, optionNumber: number) => {
    if (isGuest) {
      handleGuestAction();
      return;
    }
    socketVoteTrivia(messageId, optionNumber as 1 | 2 | 3 | 4);

    // Optimistic update to show results immediately for the user
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId && msg.trivia
          ? { ...msg, trivia: { ...msg.trivia, hasVoted: true, userAnswer: optionNumber } }
          : msg
      )
    );
  }, [socketVoteTrivia]);

  // Send sticker handler
  const handleSendSticker = useCallback((stickerId: string) => {
    if (!roomInfo?.id) return;

    const replyToId = replyingTo?.id;
    const selectedSticker = roomStickers?.data?.find(s => s.id === stickerId);
    const tempId = `temp-sticker-${Date.now()}-${Math.random()}`;

    // Create optimistic message for sticker
    const optimisticMessage: Message = {
      id: tempId,
      userId: user?.id || '',
      userName: user?.username || user?.name || 'You',
      userAvatar: user?.profilePhoto,
      content: selectedSticker?.name || stickerId,
      team: selectedTeam,
      supportedTeamId: supportedTeamId,
      timestamp: new Date().toISOString(),
      type: 'sticker',
      stickerId: stickerId,
      stickerUrl: selectedSticker?.imageUrl, // Add sticker URL
      replyToId: replyToId,
      replyTo: replyingTo || undefined,
    };

    // Add to messages
    setMessages((prev) => [...prev, optimisticMessage]);

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Send via socket
    socketSendSticker({
      stickerId: stickerId,
      roomId: roomInfo.id.toString(),
      replyToId: replyToId
    }, (response) => {
      console.log('✉️ Sticker sent callback:', response);
      if (response) {
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m.id === tempId);
          if (idx !== -1) {
            const newMessages = [...prev];
            // Transform response to match our message structure
            const transformedResponse: Message = {
              ...response,
              userName: response.userName || response.user?.username || response.user?.name || 'User',
              userAvatar: response.userAvatar || response.user?.profilePhoto,
              timestamp: response.timestamp || response.createdAt || new Date().toISOString(),
              type: response.messageType || response.type || 'text',
              stickerUrl: response.sticker?.imageUrl || response.stickerUrl,
            };

            // Enrich with reply context if missing
            if (transformedResponse.replyToId && !transformedResponse.replyTo) {
              const repliedMsg = prev.find((m) => m.id === transformedResponse.replyToId);
              if (repliedMsg) {
                transformedResponse.replyTo = repliedMsg;
              }
            }

            newMessages[idx] = transformedResponse;
            return newMessages;
          }
          return prev;
        });
      }
    });

    // Clear reply state
    setReplyingTo(null);
  }, [roomInfo?.id, socketSendSticker, user, selectedTeam, supportedTeamId, replyingTo, roomStickers, setMessages]);

  const handleReact = useCallback((messageId: string, emoji: string) => {
    if (!roomInfo?.id) return;
    reactToMessage({ messageId, emoji, roomId: roomInfo.id.toString() });
  }, [roomInfo?.id, reactToMessage]);

  const handleUnreact = useCallback((messageId: string) => {
    if (!roomInfo?.id) return;
    unreactFromMessage({ messageId, roomId: roomInfo.id.toString() });
  }, [roomInfo?.id, unreactFromMessage]);

  // Handle bottom sheet actions
  const handleCreatePoll = useCallback(() => {
    if (!roomInfo?.id) {
      Alert.alert('Error', 'Room not initialized');
      return;
    }
    navigation.navigate('FeedUploadScreen', {
      uploadType: 'Polls',
      isLiveChat: true,
      roomId: roomInfo.id.toString(),
      replyToId: replyingTo?.id,
    });
  }, [roomInfo?.id, navigation, replyingTo]);

  const handleCreateTrivia = useCallback(() => {
    if (!roomInfo?.id) {
      Alert.alert('Error', 'Room not initialized');
      return;
    }
    navigation.navigate('FeedUploadScreen', {
      uploadType: 'Trivia',
      isLiveChat: true,
      roomId: roomInfo.id.toString(),
      replyToId: replyingTo?.id,
    });
  }, [roomInfo?.id, navigation, replyingTo]);

  const handleCreatePost = useCallback(() => {
    if (!roomInfo?.id) {
      Alert.alert('Error', 'Room not initialized');
      return;
    }
    navigation.navigate('FeedUploadScreen', {
      uploadType: 'Post',
      isLiveChat: true,
      roomId: roomInfo.id.toString(),
      replyToId: replyingTo?.id,
    });
  }, [roomInfo?.id, navigation, replyingTo]);

  const handleCreateMeme = useCallback(() => {
    if (!roomInfo?.id) {
      Alert.alert('Error', 'Room not initialized');
      return;
    }
    navigation.navigate('FeedUploadScreen', {
      uploadType: 'Memes',
      isLiveChat: true,
      roomId: roomInfo.id.toString(),
      replyToId: replyingTo?.id,
    });
  }, [roomInfo?.id, navigation, replyingTo]);

  const handleOpenBottomSheet = useCallback(() => {
    setIsBottomSheetVisible(true);
  }, []);

  const handleCloseBottomSheet = useCallback(() => {
    setIsBottomSheetVisible(false);
  }, []);

  const handleGuestAction = useCallback(() => {
    guestAuthSheetRef.current?.expand();
  }, []);

  const renderChatHeader = () => {
    if (!teamCounts) return null;

    const leftTeamStats = {
      id: '1',
      name: teamAData?.shortName || 'Team A',
      color: '#1E5AA8',
      totalSupporters: teamCounts.home,
      activeSupporters: teamCounts.home,
    };

    const rightTeamStats = {
      id: '2',
      name: teamBData?.shortName || 'Team B',
      color: '#9E1D1D',
      totalSupporters: teamCounts.away,
      activeSupporters: teamCounts.away,
    };

    return (
      <View style={styles.chatHeader}>
        {/* <View style={styles.teamCountContainer}>
          <View style={styles.teamCountBadge}>
            <Text style={styles.teamCountText}>
              {teamAData?.shortName || 'Team A'}: {teamCounts.home}
            </Text>
          </View>
          <View style={styles.teamCountBadge}>
            <Text style={styles.teamCountText}>
              {teamBData?.shortName || 'Team B'}: {teamCounts.away}
            </Text>
          </View>
        </View> */}

        <TugOfWarChatSpeed
          leftTeam={leftTeamStats}
          rightTeam={rightTeamStats}
        />
      </View>
    );
  };


  const handleEndReached = () => {
    if (!isInitializing && !isRoomInfoLoading && !isMessagesLoading && !isEndReached) {
      setIsEndReached(true);
      loadOldMessages();
    }
  };

  const loadOldMessages = async () => {
    if (messages.length === 0 || !roomInfo?.id) return;

    try {
      // Find oldest message for pagination
      // Assuming messages are ordered oldest to newest, messages[0] is oldest
      const oldestId = messages[0].id;

      const oldMessagesResult = await getOldGameRoomMessages({
        roomId: roomInfo.id,
        limit: 10,
        beforeId: oldestId,
      }).unwrap();

      if (!oldMessagesResult || oldMessagesResult.length === 0) {
        return;
      }

      // Transform and enrich old messages
      const transformedOld = oldMessagesResult.map((msg: any) => ({
        ...msg,
        userName: msg.userName || msg.user?.username || msg.user?.name || 'User',
        userAvatar: msg.userAvatar || msg.user?.profilePhoto,
        timestamp: msg.timestamp || msg.createdAt,
        type: msg.messageType || msg.type || 'text',
        stickerUrl: msg.sticker?.imageUrl || msg.stickerUrl,
      }));

      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const uniqueNew = transformedOld.filter((m: any) => !existingIds.has(m.id));
        return [...uniqueNew, ...prev];
      });

      // Allow fetching more old messages later if needed
      setIsEndReached(false);
    } catch (error) {
      console.error('Failed to load old messages:', error);
      setIsEndReached(false);
    }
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
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 190 : 160}
      >
        {/* {renderChatHeader()} */}

        <FlatList
          ref={flatListRef}
          data={messages}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          keyExtractor={(item, index) => item.id || index.toString()}
          renderItem={({ item }) => (
            <ChatBubble
              message={item}
              isOwnTeam={item.supportedTeamId === supportedTeamId}
              onVotePoll={handleVotePoll}
              onVoteTrivia={handleVoteTrivia}
              onReply={handleReply}
              activeReplyId={activeReplyId}
              onShowReplyMenu={setActiveReplyId}
              onReact={handleReact}
              onUnreact={handleUnreact}
            />
          )}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          inverted={false}
          onContentSizeChange={() => {
            if (!initialScrollDone.current && messages.length > 0) {
              flatListRef.current?.scrollToEnd({ animated: false });
              initialScrollDone.current = true;
            }
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No messages yet</Text>
              <Text style={styles.emptySubText}>Be the first to start the conversation!</Text>
            </View>
          }
        />
        <ChatInput
          onSend={(text) => isGuest ? handleGuestAction() : handleSendMessage(text)}
          onSendSticker={(id) => isGuest ? handleGuestAction() : handleSendSticker(id)}
          disabled={!isConnected}
          onOpenBottomSheet={isGuest ? handleGuestAction : handleOpenBottomSheet}
          replyingTo={replyingTo}
          onCancelReply={handleCancelReply}
          isChatEnabled={roomInfo?.chatEnabled || false}
        />

      </KeyboardAvoidingView>
    );
  };

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <LiveScoreHeader
        scoreText=""
        data={matchScore}
        BackIcon={BackArrow}
        PollIcon={PollIcon}
        onBackPress={() => navigation.goBack()}
        onPollPress={() => { navigation.navigate('AllPollAndTrivia', { roomId: roomInfo?.id || '' }) }}
      />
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
          <FandomLeaderBoard data={(leaderboardData?.data as any)?.topUsers || leaderboardData?.data || []} style={{ backgroundColor: themeColor.primary }} />
        )}
      </View>

      <CreateContentBottomSheet
        visible={isBottomSheetVisible}
        onClose={handleCloseBottomSheet}
        onCreatePoll={handleCreatePoll}
        onCreateTrivia={handleCreateTrivia}
        onCreatePost={handleCreatePost}
        onCreateMeme={handleCreateMeme}
      />
      <GuestAuthBottomSheet
        ref={guestAuthSheetRef}
      />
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
    scrollContainer: {
      // paddingBottom: 30,
      flexGrow: 1,
    },
  });

import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert, TouchableOpacity, Pressable, Modal } from 'react-native';
import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { TLiveChatStackProps } from '@/interface/navigation.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import StackHeader from '@/components/headers/StackHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import { ms, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';
import FandomLeaderBoard from '@/components/layout/fanithComponent/FandomLeaderBoard';
import { useSocket } from '@/service/socket/SocketContext';
import ChatBubble from '@/components/layout/liveChatComponent/ChatBubble';
import ChatInput from '@/components/layout/liveChatComponent/ChatInput';
import { fontFamily } from '@/utils/fontIcon.utils';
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
import { Platform } from 'react-native';
import { TeamCounts, PollData, FinalLeaderboard } from '@/service/socket';
import LiveScoreHeader from '@/components/headers/LiveScoreHeader';
import { BackArrow } from '@/assets/svg/AuthSvg';
import { InviteIcon, PollIcon } from '@/assets/svg/LiveChatSVg';
import { KeyboardAvoidingView, KeyboardBackgroundView } from 'react-native-keyboard-controller';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import TopThreeFandomPlayer from '@/components/layout/fanithComponent/TopThreeFandomPlayer';
import { fontSizes, useShareLiveChat } from '@/utils/helper.utils';
import { CloseIcon } from '@/assets/svg/UploadSvg';
import { navigate } from '@/utils/navigation.utils';
import DoublePointsBanner, { DoublePointsHourData } from '@/components/layout/liveChatComponent/DoublePointsBanner';
import FirstShoutBanner, { FirstShoutData } from '@/components/layout/liveChatComponent/FirstShoutBanner';
import TugOfWarChatSpeed from '@/components/layout/liveChatComponent/TugOfWarComp';
import { ShareIcon } from '@/assets/svg/FeedSvg';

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
  const [isInitialScrollDone, setIsInitialScrollDone] = useState(false);
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const guestAuthSheetRef = useRef<BottomSheet>(null);
  const mountedRef = useRef(true);

  // Get match data from route params
  const matchId = route?.params?.matchId;
  const selectedTeam = route?.params?.team as 'teamA' | 'teamB';
  const teamAData = route?.params?.teamA;
  const teamBData = route?.params?.teamB;
  const supportedTeamId = route?.params?.supportedTeamId;

  const { shareLiveChat } = useShareLiveChat();

  // Local state
  const [messages, setMessages] = useState<Message[]>([]);
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [teamCounts, setTeamCounts] = useState<TeamCounts | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [matchScore, setMatchScore] = useState<any>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const scrollOffset = useRef(0);
  const contentHeight = useRef(0);
  const layoutHeight = useRef(0);
  const pendingScrollRef = useRef(false);
  const oldMessagesLoadTriggeredAt = useRef(0);
  const oldMessagesJustLoadedAt = useRef(0);
  const messagesLengthRef = useRef(0);
  const [finalLeaderboard, setFinalLeaderboard] = useState<FinalLeaderboard | null>(null);
  const [showFinalLeaderboard, setShowFinalLeaderboard] = useState(false);
  const [activeDoublePointsHour, setActiveDoublePointsHour] = useState<DoublePointsHourData | null>(null);
  const [activeFirstShout, setActiveFirstShout] = useState<FirstShoutData | null>(null);

  const { data: roomStickers } = useGetGameRoomStickersQuery();
  // API hooks
  const [getRoomInfo, { isLoading: isRoomInfoLoading }] = useLazyGetRoomInfoQuery();
  const [joinRoom] = useJoinRoomMutation();
  const [getMessages, { isLoading: isMessagesLoading }] = useLazyGetMessagesQuery();
  const [isEndReached, setIsEndReached] = useState(false);
  const [getOldGameRoomMessages, { isLoading: isOldMessagesLoading }] = useLazyGetOldGameRoomMessagesQuery();
  const [hasNoMoreOldMessages, setHasNoMoreOldMessages] = useState(false);
  const { data: leaderboardData } = useGetGameRoomLeaderboardQuery({ roomId: roomInfo?.id || '' }, { skip: !roomInfo?.id });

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
    onFinalLeaderboard,
    onDoublePointsHourStarted,
    onDoublePointsHourEnded,
    onFirstShoutEarned,
  } = useSocket();

  // Memoized message transformation function
  const transformMessage = useCallback((msg: any, allMessages?: Message[]): Message => {
    const transformed = {
      ...msg,
      userName: msg.userName || msg.user?.username || msg.user?.name || 'User',
      userAvatar: msg.userAvatar || msg.user?.profilePhoto,
      timestamp: msg.timestamp || msg.createdAt,
      type: msg.messageType || msg.type || 'text',
      stickerUrl: msg.sticker?.imageUrl || msg.stickerUrl,
    };

    // Enrich with reply context if available
    if (transformed.replyToId && !transformed.replyTo && allMessages) {
      const repliedMsg = allMessages.find((m) => m.id === transformed.replyToId);
      if (repliedMsg) {
        transformed.replyTo = repliedMsg;
      }
    }

    return transformed;
  }, []);

  // Optimized scroll to end function
  const scrollToEnd = useCallback((animated: boolean = false) => {
    if (!mountedRef.current) return;

    requestAnimationFrame(() => {
      flatListRef.current?.scrollToEnd({ animated });
    });
  }, []);

  // Initialize chat room
  useEffect(() => {
    mountedRef.current = true;
    initialScrollDone.current = false;
    pendingScrollRef.current = true;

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

        console.log("roomInfoResult------>", roomInfoResult);


        if (!mountedRef.current) return;

        setRoomInfo(roomInfoResult);
        setTeamCounts({
          teamA: roomInfoResult.teamACount,
          teamB: roomInfoResult.teamBCount,
          home: roomInfoResult.teamACount,
          away: roomInfoResult.teamBCount,
        });

        // Initialize score from room info if available
        if (roomInfoResult.homeTeam || roomInfoResult.awayTeam) {
          setMatchScore({
            homeTeam: {
              code: roomInfoResult.homeTeam?.shortName,
              score: roomInfoResult.homeTeam?.score || '0',
              wickets: roomInfoResult.homeTeam?.wickets || 0,
            },
            awayTeam: {
              code: roomInfoResult.awayTeam?.shortName,
              score: roomInfoResult.awayTeam?.score || '0',
              wickets: roomInfoResult.awayTeam?.wickets || 0,
            },
            status: roomInfoResult.statusReason || roomInfoResult.status,
            note: roomInfoResult.statusReason || roomInfoResult.status,
            matchStatus: roomInfoResult.status,
          });
        }

        if (roomInfoResult.finalLeaderboard) {
          setFinalLeaderboard(roomInfoResult.finalLeaderboard);
          setShowFinalLeaderboard(true);
        }

        if (roomInfoResult.activeDoublePointsHour) {
          setActiveDoublePointsHour(roomInfoResult.activeDoublePointsHour);
        }

        const roomId = roomInfoResult.id;

        if (!roomId) {
          throw new Error('Room ID not found in room info response');
        }

        // Step 3: Join socket room
        socketJoinRoom(roomId, supportedTeamId);

        onRoomJoined(data => {
          console.log('📩 Room Joined:', data);
        });

        onTeamCounts(counts => {
          console.log('📩 Team Counts:', counts);
        });

        // Step 4: Get message history from API
        const messagesResult = await getMessages(roomId).unwrap();

        console.log("hostory=======>", messagesResult);



        if (!mountedRef.current) return;

        // Transform all messages in one pass
        const transformedMessages = messagesResult.map((msg: any) =>
          transformMessage(msg)
        );

        // Enrich messages with reply context in second pass
        const enrichedMessages = transformedMessages.map((msg: any) => {
          if (msg.replyToId && !msg.replyTo) {
            const repliedMsg = transformedMessages.find((m: any) => m.id === msg.replyToId);
            return repliedMsg ? { ...msg, replyTo: repliedMsg } : msg;
          }
          return msg;
        });

        setMessages(enrichedMessages);
        setHasNoMoreOldMessages(false);

        // Use requestAnimationFrame for smooth initial scroll
        requestAnimationFrame(() => {
          if (mountedRef.current && pendingScrollRef.current) {
            scrollToEnd(false);
            pendingScrollRef.current = false;

            // Mark scroll as done after a brief delay so maintainVisibleContentPosition can activate
            setTimeout(() => {
              if (mountedRef.current) {
                initialScrollDone.current = true;
                setIsInitialScrollDone(true);
              }
            }, 300);
          }
        });

        onErrorEvent(error => {
          console.log('🔴 Error:', error);
        });

      } catch (error: any) {
        console.error('❌ Failed to initialize chat:', error);
        if (mountedRef.current) {
          Alert.alert('Error', error?.data?.message || 'Failed to load chat. Please try again.');
        }
      } finally {
        if (mountedRef.current) {
          setIsInitializing(false);
        }
      }
    };

    initializeChat();

    // Cleanup on unmount
    return () => {
      mountedRef.current = false;
      if (roomInfo?.id) {
        socketLeaveRoom(roomInfo.id.toString());
      }
    };
  }, [matchId, selectedTeam, supportedTeamId]);

  useEffect(() => {
    messagesLengthRef.current = messages.length;
  }, [messages.length]);

  // Setup real-time socket listeners
  useEffect(() => {
    if (!isConnected || !roomInfo?.id || !mountedRef.current) return;

    // Listen for new messages
    const handleNewMessage = (message: Message | any) => {
      if (!mountedRef.current) return;

      const transformedMessage = transformMessage(message);

      setMessages((prev) => {
        // Check for duplicates
        const messageExists = prev.some((msg) =>
          msg.id === transformedMessage.id ||
          (msg.id.startsWith('temp-') &&
            msg.userId === transformedMessage.userId &&
            msg.content === transformedMessage.content)
        );

        if (messageExists) {
          // Replace optimistic message with real message
          return prev.map((msg) =>
            msg.id === transformedMessage.id ||
              (msg.id.startsWith('temp-') &&
                msg.userId === transformedMessage.userId &&
                msg.content === transformedMessage.content)
              ? { ...transformedMessage, replyTo: transformedMessage.replyTo || msg.replyTo }
              : msg
          );
        }

        // Enrich with reply context
        let enrichedMessage = transformedMessage;
        if (enrichedMessage.replyToId && !enrichedMessage.replyTo) {
          const repliedMsg = prev.find((m) => m.id === enrichedMessage.replyToId);
          if (repliedMsg) {
            enrichedMessage = { ...enrichedMessage, replyTo: repliedMsg };
          }
        }

        return [...prev, enrichedMessage];
      });

      // Auto-scroll only if already at bottom
      if (!showScrollToBottom && initialScrollDone.current) {
        requestAnimationFrame(() => scrollToEnd(true));
      }
    };

    // Listen for poll updates
    const handlePollUpdated = (pollUpdate: any) => {
      if (!mountedRef.current) return;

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
      if (!mountedRef.current) return;
      setTeamCounts(counts);
    };

    // Listen for trivia updates
    const handleTriviaUpdated = (triviaUpdate: any) => {
      if (!mountedRef.current) return;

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
      if (!mountedRef.current) return;
      // Only update if the matchId matches our current match
      if (data && String(data.matchId) === String(matchId)) {
        setMatchScore(data);
      }
    };

    // Listen for reaction updates
    const handleReactionUpdated = (data: any) => {
      if (!mountedRef.current) return;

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

    // Listen for final leaderboard
    const handleFinalLeaderboard = (data: FinalLeaderboard) => {
      if (!mountedRef.current) return;
      console.log('📩 Final Leaderboard:', data);
      setFinalLeaderboard(data);
      setShowFinalLeaderboard(true);
    };

    // Listen for double points hour
    const handleDoublePointsStarted = (data: DoublePointsHourData) => {
      if (!mountedRef.current) return;
      console.log('📩 Double Points Hour Started:', data);
      setActiveDoublePointsHour(data?.doublePointsHour);
    };

    const handleDoublePointsEnded = () => {
      if (!mountedRef.current) return;
      console.log('📩 Double Points Hour Ended');
      setActiveDoublePointsHour(null);
    };

    const handleFirstShoutEarned = (data: FirstShoutData) => {
      if (!mountedRef.current) return;
      console.log('📩 First Shout Earned:', data);
      setActiveFirstShout(data);
    };

    // Register listeners
    onNewMessage(handleNewMessage);
    onPollUpdated(handlePollUpdated);
    onTriviaUpdated(handleTriviaUpdated);
    onTeamCounts(handleTeamCounts);
    onScoreUpdated(handleScoreUpdated);
    onReactionUpdated(handleReactionUpdated);
    onFinalLeaderboard(handleFinalLeaderboard);
    onDoublePointsHourStarted(handleDoublePointsStarted);
    onDoublePointsHourEnded(handleDoublePointsEnded);
    onFirstShoutEarned(handleFirstShoutEarned);

    // Cleanup listeners on unmount
    return () => {
      offEvent('message:new', handleNewMessage);
      offEvent('poll:updated', handlePollUpdated);
      offEvent('trivia:updated', handleTriviaUpdated);
      offEvent('team:counts', handleTeamCounts);
      offEvent('score:updated', handleScoreUpdated);
      offEvent('message:reaction:updated', handleReactionUpdated);
      offEvent('room:leaderboard:final', handleFinalLeaderboard);
      offEvent('double_points_hour:started', handleDoublePointsStarted);
      offEvent('double_points_hour:ended', handleDoublePointsEnded);
      offEvent('first_shout:earned', handleFirstShoutEarned);
    };
  }, [isConnected, roomInfo?.id, showScrollToBottom, transformMessage, scrollToEnd]);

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

    // Scroll to bottom
    requestAnimationFrame(() => scrollToEnd(true));
    setShowScrollToBottom(false);

    // Send message via socket
    socketSendMessage(roomInfo.id.toString(), content, tempId, replyToId, (response) => {
      if (response && mountedRef.current) {
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m.id === tempId);
          if (idx !== -1) {
            const newMessages = [...prev];
            const transformedResponse = transformMessage(response, prev);
            newMessages[idx] = transformedResponse;
            return newMessages;
          }
          return prev;
        });
      }
    });

    // Clear reply state
    setReplyingTo(null);
  }, [roomInfo?.id, socketSendMessage, user, selectedTeam, supportedTeamId, replyingTo, transformMessage, scrollToEnd]);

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
      guestAuthSheetRef.current?.expand();
      return;
    }
    socketVotePoll(messageId, optionNumber as 1 | 2 | 3 | 4);

    // Optimistic update
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId && msg.poll
          ? { ...msg, poll: { ...msg.poll, hasVoted: true } }
          : msg
      )
    );
  }, [socketVotePoll, isGuest]);

  // Vote trivia handler
  const handleVoteTrivia = useCallback((messageId: string, optionNumber: number) => {
    if (isGuest) {
      guestAuthSheetRef.current?.expand();
      return;
    }
    socketVoteTrivia(messageId, optionNumber as 1 | 2 | 3 | 4);

    // Optimistic update
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId && msg.trivia
          ? { ...msg, trivia: { ...msg.trivia, hasVoted: true, userAnswer: optionNumber } }
          : msg
      )
    );
  }, [socketVoteTrivia, isGuest]);

  // Send sticker handler
  const handleSendSticker = useCallback((stickerId: string) => {
    if (!roomInfo?.id) return;

    const replyToId = replyingTo?.id;
    const selectedSticker = roomStickers?.data?.find(s => s.id === stickerId);
    const tempId = `temp-sticker-${Date.now()}-${Math.random()}`;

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
      stickerUrl: selectedSticker?.imageUrl,
      replyToId: replyToId,
      replyTo: replyingTo || undefined,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    requestAnimationFrame(() => scrollToEnd(true));
    setShowScrollToBottom(false);

    socketSendSticker({
      stickerId: stickerId,
      roomId: roomInfo.id.toString(),
      replyToId: replyToId
    }, (response) => {
      if (response && mountedRef.current) {
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m.id === tempId);
          if (idx !== -1) {
            const newMessages = [...prev];
            const transformedResponse = transformMessage(response, prev);
            newMessages[idx] = transformedResponse;
            return newMessages;
          }
          return prev;
        });
      }
    });

    setReplyingTo(null);
  }, [roomInfo?.id, socketSendSticker, user, selectedTeam, supportedTeamId, replyingTo, roomStickers, transformMessage, scrollToEnd]);

  const handleReact = useCallback((messageId: string, emoji: string) => {
    if (!roomInfo?.id) return;
    reactToMessage({ messageId, emoji, roomId: roomInfo.id.toString() });
  }, [roomInfo?.id, reactToMessage]);

  const handleUnreact = useCallback((messageId: string) => {
    if (!roomInfo?.id) return;
    unreactFromMessage({ messageId, roomId: roomInfo.id.toString() });
  }, [roomInfo?.id, unreactFromMessage]);

  // Bottom sheet handlers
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

  const OLD_MESSAGES_PAGE_SIZE = 20;

  const loadOldMessages = useCallback(async () => {
    if (messages.length === 0 || !roomInfo?.id || !mountedRef.current) return;

    try {
      const oldestId = messages[2].id;
      const oldMessagesResult = await getOldGameRoomMessages({
        roomId: roomInfo.id,
        limit: OLD_MESSAGES_PAGE_SIZE,
        beforeId: oldestId,
      }).unwrap();

      if (!mountedRef.current) return;

      if (!oldMessagesResult || oldMessagesResult.length === 0) {
        setHasNoMoreOldMessages(true);
        setIsEndReached(false);
        return;
      }

      const transformedOld = oldMessagesResult.map((msg: any) => transformMessage(msg));

      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const uniqueNew = transformedOld.filter((m: any) => !existingIds.has(m.id));
        return [...uniqueNew, ...prev];
      });

      if (oldMessagesResult.length < OLD_MESSAGES_PAGE_SIZE) {
        setHasNoMoreOldMessages(true);
      }
      setIsEndReached(false);
      oldMessagesJustLoadedAt.current = Date.now();
    } catch (error) {
      console.error('Failed to load old messages:', error);
      setIsEndReached(false);
    }
  }, [messages, roomInfo?.id, getOldGameRoomMessages, transformMessage]);

  // Optimized end reached handler (load old messages when scrolling up)
  const handleEndReached = useCallback(() => {
    if (
      !isInitializing &&
      !isRoomInfoLoading &&
      !isMessagesLoading &&
      !isEndReached &&
      !isOldMessagesLoading &&
      !hasNoMoreOldMessages
    ) {
      setIsEndReached(true);
      loadOldMessages();
    }
  }, [isInitializing, isRoomInfoLoading, isMessagesLoading, isEndReached, isOldMessagesLoading, hasNoMoreOldMessages, loadOldMessages]);

  // Optimized scroll handler with throttling
  const handleScroll = useCallback((event: any) => {
    const { contentOffset: offset, contentSize, layoutMeasurement } = event.nativeEvent;
    scrollOffset.current = offset.y;
    contentHeight.current = contentSize.height;
    layoutHeight.current = layoutMeasurement.height;

    const distanceFromBottom = contentSize.height - layoutMeasurement.height - offset.y;
    const shouldShow = distanceFromBottom > 800;

    if (shouldShow !== showScrollToBottom) {
      setShowScrollToBottom(shouldShow);
    }

    // Load old messages only when user deliberately scrolled near top (not right after we prepended)
    if (offset.y < 80 && initialScrollDone.current) {
      const now = Date.now();
      const cooldownMs = 2200;
      const throttleMs = 400;
      if (
        now - oldMessagesLoadTriggeredAt.current > throttleMs &&
        now - oldMessagesJustLoadedAt.current > cooldownMs
      ) {
        oldMessagesLoadTriggeredAt.current = now;
        handleEndReached();
      }
    }
  }, [showScrollToBottom, handleEndReached]);

  const scrollToLatest = useCallback(() => {
    setShowScrollToBottom(false);
    if (!flatListRef.current) return;

    flatListRef.current.scrollToEnd({ animated: true });

    [100, 250, 500, 800].forEach((delay) => {
      setTimeout(() => {
        if (!mountedRef.current || !flatListRef.current) return;
        const maxOffset = Math.max(0, contentHeight.current - layoutHeight.current);
        flatListRef.current.scrollToOffset({
          offset: maxOffset,
          animated: delay > 100,
        });
      }, delay);
    });
  }, []);

  const handleProfilePress = (userId: string) => {
    if (user?.id === userId) {
      navigate('ProfileDetailScreen');
    } else {
      navigate('OtherUserProfileDetail', { userId: userId });
    }
  };

  const handleScrollToMessage = useCallback((messageId: string) => {
    const messageIndex = messages.findIndex(msg => msg.id === messageId);

    if (messageIndex !== -1) {
      // Close any open reply menu
      setActiveReplyId(null);

      // Scroll to the message
      flatListRef.current?.scrollToIndex({
        index: messageIndex,
        animated: true,
        viewPosition: 0.3, // Center the message in the view
      });
    }
  }, [messages]);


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

  // Memoized render item
  const renderChatBubble = useCallback(({ item }: { item: Message }) => {
    let senderTeamColor = undefined;
    if (roomInfo) {
      if (String(item.supportedTeamId) === String(roomInfo.homeTeam?.id)) {
        senderTeamColor = roomInfo.homeTeam?.colorCode;
      } else if (String(item.supportedTeamId) === String(roomInfo.awayTeam?.id)) {
        senderTeamColor = roomInfo.awayTeam?.colorCode;
      }
    }

    return (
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
        onProfilePress={handleProfilePress}
        onReplyPress={handleScrollToMessage}
        senderTeamColor={senderTeamColor}
      />
    );
  }, [supportedTeamId, roomInfo, handleVotePoll, handleVoteTrivia, handleReply, activeReplyId, handleReact, handleUnreact, handleScrollToMessage, handleProfilePress]);

  const keyExtractor = useCallback((item: Message, index: number) =>
    item.id || index.toString(),
    []);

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
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 190 : 110}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={keyExtractor}
          renderItem={renderChatBubble}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          inverted={false}
          initialNumToRender={20}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={true}
          onScroll={handleScroll}
          onContentSizeChange={(_, height) => {
            contentHeight.current = height;
          }}
          onLayout={(e) => {
            layoutHeight.current = e.nativeEvent.layout.height;
          }}
          scrollEventThrottle={16}
          maintainVisibleContentPosition={
            isInitialScrollDone
              ? { minIndexForVisible: 0, autoscrollToTopThreshold: 5 }
              : undefined
          }
          ListHeaderComponent={
            isOldMessagesLoading ? (
              <View style={styles.oldMessagesLoader}>
                <ActivityIndicator size="small" color={themeColor.secondery} />
                <Text style={styles.oldMessagesLoaderText}>Loading older messages...</Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No messages yet</Text>
              <Text style={styles.emptySubText}>Be the first to start the conversation!</Text>
            </View>
          }
          onScrollBeginDrag={() => setActiveReplyId(null)}
          onScrollToIndexFailed={(info) => {
            // Fallback: scroll to offset instead
            const wait = new Promise<void>(resolve => setTimeout(resolve, 500));
            wait.then(() => {
              flatListRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.3 });
            });
          }}
        />

        {showScrollToBottom && (
          <TouchableOpacity
            style={styles.scrollToBottomButton}
            onPress={scrollToLatest}
            activeOpacity={0.8}
          >
            <BackArrow
              fill={themeColor.white}
              style={{ transform: [{ rotate: '270deg' }] }}
              width={20}
              height={20}
            />
          </TouchableOpacity>
        )}

        <ChatInput
          onSend={(text) => isGuest ? handleGuestAction() : handleSendMessage(text)}
          onSendSticker={(id) => isGuest ? handleGuestAction() : handleSendSticker(id)}
          disabled={!isConnected}
          onOpenBottomSheet={isGuest ? handleGuestAction : handleOpenBottomSheet}
          replyingTo={replyingTo}
          onCancelReply={handleCancelReply}
          isChatEnabled={roomInfo?.chatEnabled || false}
        />

        {activeDoublePointsHour && (
          <DoublePointsBanner
            data={activeDoublePointsHour}
            onRemove={() => setActiveDoublePointsHour(null)}
          />
        )}
      </KeyboardAvoidingView>
    );
  };

  const renderFinalLeaderboardModal = () => {
    if (!finalLeaderboard) return null;

    const mappedLeaderboard = finalLeaderboard.leaderboard.map((player: any) => ({
      userId: player.userId,
      username: player.username,
      points: player.points,
      rank: player.rank,
      profileImage: player.profilePhoto || '',
    }));

    return (
      <Modal
        visible={showFinalLeaderboard}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFinalLeaderboard(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.leaderboardModalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowFinalLeaderboard(false)}
            >
              <CloseIcon color={themeColor.text} />
            </TouchableOpacity>

            <Text style={styles.leaderboardTitle}>MATCH FINISHED!</Text>
            <Text style={styles.leaderboardSubtitle}>Final Leaderboard</Text>

            <View style={styles.leaderboardWrapper}>
              <TopThreeFandomPlayer data={mappedLeaderboard} />
            </View>

            <TouchableOpacity
              style={styles.viewFullLeaderboardButton}
              onPress={() => {
                setShowFinalLeaderboard(false);
                setActiveTab(1); // Switch to FANITH POINT tab
              }}
            >
              <Text style={styles.viewFullLeaderboardText}>View Full Leaderboard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
        InviteIcon={InviteIcon}
        onBackPress={() => navigation.goBack()}
        onPollPress={() => {
          navigation.navigate('AllPollAndTrivia', { roomId: roomInfo?.id || '' })
        }}
        onInvitePress={() => {
          if (matchId && selectedTeam && supportedTeamId) {
            shareLiveChat(matchId, selectedTeam, supportedTeamId);
          }
        }}
      />
      <CustomTopTabs
        tabs={tabsArray}
        onTabChange={setActiveTab}
        style={{
          width: SCREEN_WIDTH * 0.7,
          alignSelf: 'center',
          borderBottomWidth: 0,
        }}
        deviceWidth={SCREEN_WIDTH * 0.7}
      />

      <View style={{ flex: 1 }}>
        {activeFirstShout && (
          <FirstShoutBanner
            data={activeFirstShout}
            onRemove={() => setActiveFirstShout(null)}
          />
        )}
        {activeDoublePointsHour && (
          <DoublePointsBanner
            data={activeDoublePointsHour}
            onRemove={() => setActiveDoublePointsHour(null)}
          />
        )}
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
      {renderFinalLeaderboardModal()}
    </SafeAreaWrapper>
  );
};

export default LiveChat;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      rowGap: vs(10),
    },
    chatContainer: {
      flex: 1,
    },
    chatHeader: {
      paddingHorizontal: s(16),
      paddingVertical: vs(12),
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack + '30',
    },
    teamCountContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: vs(12),
    },
    teamCountBadge: {
      backgroundColor: themeColor.secondery + '30',
      paddingHorizontal: s(16),
      paddingVertical: vs(8),
      borderRadius: s(20),
    },
    teamCountText: {
      color: themeColor.text,
      fontSize: ms(14),
      fontFamily: fontFamily.semifont,
    },
    messagesList: {
      paddingVertical: vs(12),
      flexGrow: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: s(32),
    },
    loadingText: {
      color: themeColor.text,
      fontSize: ms(16),
      fontFamily: fontFamily.normalfont,
      marginTop: vs(16),
    },
    errorText: {
      color: themeColor.text,
      fontSize: ms(18),
      fontFamily: fontFamily.boldfont,
      textAlign: 'center',
    },
    errorSubText: {
      color: themeColor.lightBlack,
      fontSize: ms(14),
      fontFamily: fontFamily.normalfont,
      marginTop: vs(8),
      textAlign: 'center',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: vs(60),
    },
    emptyText: {
      color: themeColor.text,
      fontSize: ms(18),
      fontFamily: fontFamily.semifont,
    },
    emptySubText: {
      color: themeColor.lightBlack,
      fontSize: ms(14),
      fontFamily: fontFamily.normalfont,
      marginTop: vs(8),
    },
    oldMessagesLoader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: vs(12),
      gap: s(8),
    },
    oldMessagesLoaderText: {
      color: themeColor.lightBlack,
      fontSize: ms(12),
      fontFamily: fontFamily.normalfont,
    },
    scrollContainer: {
      // paddingBottom: 30,
      flexGrow: 1,
    },
    scrollToBottomButton: {
      position: 'absolute',
      bottom: vs(130),
      right: s(20),
      width: s(40),
      height: s(40),
      borderRadius: s(20),
      backgroundColor: themeColor.secondery,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: vs(2) },
      shadowOpacity: 0.25,
      shadowRadius: s(3.84),
      zIndex: 10,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: s(20),
    },
    leaderboardModalContent: {
      width: '100%',
      backgroundColor: themeColor.primary,
      borderRadius: s(24),
      padding: s(24),
      alignItems: 'center',
      borderWidth: 1,
      borderColor: themeColor.secondery + '40',
    },
    closeButton: {
      position: 'absolute',
      right: s(16),
      top: vs(16),
      zIndex: 1,
    },
    leaderboardTitle: {
      color: themeColor.secondery,
      fontSize: ms(20),
      fontFamily: fontFamily.boldfont,
      marginBottom: vs(4),
    },
    leaderboardSubtitle: {
      color: themeColor.text,
      fontSize: ms(16),
      fontFamily: fontFamily.semifont,
      marginBottom: vs(20),
    },
    leaderboardWrapper: {
      width: '100%',
      marginBottom: vs(20),
    },
    viewFullLeaderboardButton: {
      backgroundColor: themeColor.secondery,
      paddingHorizontal: s(24),
      paddingVertical: vs(12),
      borderRadius: s(12),
      width: '100%',
      alignItems: 'center',
    },
    viewFullLeaderboardText: {
      color: themeColor.white,
      fontSize: ms(16),
      fontFamily: fontFamily.boldfont,
    },
  });

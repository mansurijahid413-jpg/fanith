import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert, TouchableOpacity, Pressable, Modal, ViewToken, BackHandler, AppState, AppStateStatus, Image } from 'react-native';
import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { useChatOfflineCache } from '@/hooks/useOfflineCache';
import { TLiveChatStackProps } from '@/interface/navigation.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { markAsVoted } from '@/store/GameRoomSlice';
import { themeType } from '@/interface/theme.type';
import StackHeader from '@/components/headers/StackHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import { s, vs, ms, mvs, SCREEN_WIDTH } from '@/utils/responsive.utils';
import FandomLeaderBoard from '@/components/layout/fanithComponent/FandomLeaderBoard';
import { useSocket } from '@/service/socket/SocketContext';
import ChatBubble from '@/components/layout/liveChatComponent/ChatBubble';
import ChatInput from '@/components/layout/liveChatComponent/ChatInput';
import { fontFamily } from '@/utils/fontIcon.utils';
import CreateContentBottomSheet from '@/components/modals/CreateContentBottomSheet';
import {
  useLazyGetRoomInfoQuery,
  useJoinRoomMutation,
  RoomInfo,
  useLazyGetOldGameRoomMessagesQuery,
  useGetGameRoomLeaderboardQuery,
  Sticker,
  useGetRoomCouponsQuery,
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
import { fontSizes, useShareLiveChat, hasSeenLeaderboardModal, markLeaderboardModalSeen } from '@/utils/helper.utils';
import { CloseIcon } from '@/assets/svg/UploadSvg';
import { navigate } from '@/utils/navigation.utils';
import DoublePointsBanner, { DoublePointsHourData } from '@/components/layout/liveChatComponent/DoublePointsBanner';
import FirstShoutBanner, { FirstShoutData } from '@/components/layout/liveChatComponent/FirstShoutBanner';
import TugOfWarChatSpeed from '@/components/layout/liveChatComponent/TugOfWarComp';
import { ShareIcon } from '@/assets/svg/FeedSvg';
import ReactionsBottomSheet from '@/components/modals/ReactionsBottomSheet';
import { TrophyIcon } from '@/assets/svg/GameRoomComponentSvg';
import { showLoading, hideLoading } from '@/store/ConfigSlice';
import { uploadFileToS3 } from '@/utils/s3Upload.utils';
import { useGetPresignedUrlMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useToastMessage } from '@/hooks/useToastMessage';

const tabsArray = ['DISCUSSION', 'F POINT'];

const LiveChat = ({ navigation, route }: TLiveChatStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const dispatch = useDispatch();
  const { votedItemIds } = useSelector((state: RootState) => state.GameRoomManager);
  const { user, isGuest } = useSelector((state: RootState) => state.AuthManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const initialScrollDone = useRef(false);
  const [isInitialScrollDone, setIsInitialScrollDone] = useState(false);
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const [isReactionsSheetOpen, setIsReactionsSheetOpen] = useState(false);
  const [isGuestAuthSheetOpen, setIsGuestAuthSheetOpen] = useState(false);
  const guestAuthSheetRef = useRef<BottomSheet>(null);
  const mountedRef = useRef(true);

  // Get match data from route params
  const matchId = route?.params?.matchId;
  const selectedTeam = route?.params?.team as 'teamA' | 'teamB';
  const teamAData = route?.params?.teamA;
  const teamBData = route?.params?.teamB;
  const supportedTeamId = route?.params?.supportedTeamId;
  const isHome = route?.params?.isHome;
  const isFromNotification = route?.params?.isFromNotification;
  const supportedTeamIdRef = useRef<string>(supportedTeamId ?? '');
  useEffect(() => {
    if (supportedTeamId) supportedTeamIdRef.current = supportedTeamId;
  }, [supportedTeamId]);

  const { shareLiveChat } = useShareLiveChat();

  // ─── Offline Chat Cache ──────────────────────────────────────────────────
  // roomId is only known after getRoomInfo resolves; we store it separately
  // so the hook can be called unconditionally (rules of hooks).
  const [cacheRoomId, setCacheRoomId] = useState<string | null>(null);
  const {
    cachedMessages,
    cachedRoomMeta,
    cachedStoredAt,
    isCacheLoading: isChatCacheLoading,
    writeChatCache,
    appendToChatCache,
  } = useChatOfflineCache<Message>(cacheRoomId);

  // Tracks whether we've already written the first full cache snapshot for
  // this room. We avoid writing again until the initial batch finishes.
  const hasWrittenInitialCacheRef = useRef(false);

  // Debounce timer for socket-message cache appends
  const cacheAppendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Accumulates messages received between debounce ticks
  const pendingCacheMessagesRef = useRef<Message[]>([]);

  /** Debounced append: batches socket messages then writes once every 3 s */
  const scheduleCacheAppend = useCallback(
    (msg: Message) => {
      pendingCacheMessagesRef.current = [msg, ...pendingCacheMessagesRef.current];
      if (cacheAppendTimerRef.current) return; // already scheduled
      cacheAppendTimerRef.current = setTimeout(() => {
        const batch = pendingCacheMessagesRef.current;
        pendingCacheMessagesRef.current = [];
        cacheAppendTimerRef.current = null;
        if (batch.length > 0) {
          appendToChatCache(batch, (m) => m.timestamp);
        }
      }, 3000);
    },
    [appendToChatCache],
  );

  // Local state
  const [messages, setMessages] = useState<Message[]>([]);
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [teamCounts, setTeamCounts] = useState<TeamCounts | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [matchScore, setMatchScore] = useState<any>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [newMessagesCount, setNewMessagesCount] = useState(0);
  const scrollOffset = useRef(0);
  const contentHeight = useRef(0);
  const layoutHeight = useRef(0);
  const pendingScrollRef = useRef(false);
  const needsScrollToBottomRef = useRef(false);
  const messagesRef = useRef<Message[]>([]);
  const pagingInFlightRef = useRef(false);
  const [finalLeaderboard, setFinalLeaderboard] = useState<FinalLeaderboard | null>(null);
  const [showFinalLeaderboard, setShowFinalLeaderboard] = useState(false);
  const [activeDoublePointsHour, setActiveDoublePointsHour] = useState<DoublePointsHourData | null>(null);
  const [activeFirstShout, setActiveFirstShout] = useState<FirstShoutData | null>(null);
  const joinedRoomIdRef = useRef<string | null>(null);
  const reactionsSheetRef = useRef<BottomSheet>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string>('');

  // ─── New-messages separator ───────────────────────────────────────────────
  // When the user is scrolled up and missed messages arrive after reconnect,
  // we insert a virtual separator item at the boundary between old and new
  // messages (WhatsApp-style "N new messages" divider).
  const SEPARATOR_ID = '__new_messages_separator__';
  // Tracks the FlatList index of the separator so we can jump to it.
  const separatorIndexRef = useRef<number>(-1);


  // API hooks
  const [getRoomInfo, { isLoading: isRoomInfoLoading }] = useLazyGetRoomInfoQuery();
  const [joinRoom] = useJoinRoomMutation();
  const [getOldGameRoomMessages, { isLoading: isOldMessagesLoading }] = useLazyGetOldGameRoomMessagesQuery();
  const [hasNoMoreOldMessages, setHasNoMoreOldMessages] = useState(false);
  const { data: leaderboardData } = useGetGameRoomLeaderboardQuery({ roomId: roomInfo?.id || '' }, { skip: !roomInfo?.id });
  const { data: roomCouponsData } = useGetRoomCouponsQuery(roomInfo?.id || '', { skip: !roomInfo?.id });
  const [getPresignedUrl] = useGetPresignedUrlMutation();
  const { showError, showSuccess } = useToastMessage();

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
    createMediaPost,
  } = useSocket();

  console.log("roomCouponsData-------->", roomCouponsData);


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

  const mergeIncomingMessages = useCallback((
    prev: Message[],
    rawPage: any[] | undefined | null,
    direction: 'prepend' | 'append'
  ): Message[] => {
    const safePage = Array.isArray(rawPage) ? rawPage : [];
    if (safePage.length === 0) return prev;

    const transformedPage = safePage.map((m) => transformMessage(m));

    // Normalize pages to newest->oldest (newest first) so index 0 is always the latest message.
    const toMs = (t?: string) => {
      if (!t) return null;
      const ms = Date.parse(t);
      return Number.isFinite(ms) ? ms : null;
    };
    const firstMs = toMs(transformedPage[0]?.timestamp);
    const lastMs = toMs(transformedPage[transformedPage.length - 1]?.timestamp);
    const normalizedPage =
      firstMs !== null && lastMs !== null && firstMs < lastMs
        ? [...transformedPage].reverse()
        : transformedPage;
    const prevIds = new Set(prev.map((m) => m.id).filter(Boolean));
    const uniqueNew = normalizedPage.filter((m) => m?.id && !prevIds.has(m.id));
    if (uniqueNew.length === 0) return prev;

    const byId = new Map<string, Message>();
    prev.forEach((m) => {
      if (m?.id) byId.set(m.id, m);
    });
    uniqueNew.forEach((m) => {
      if (m?.id) byId.set(m.id, m);
    });

    const enrichedNew = uniqueNew.map((m) => {
      if (m.replyToId && !m.replyTo) {
        const replied = byId.get(m.replyToId);
        if (replied) return { ...m, replyTo: replied };
      }
      return m;
    });

    // If an existing message replies to something that just arrived, enrich only those messages
    const newIds = new Set(enrichedNew.map((m) => m.id).filter(Boolean));
    const updatedPrev = prev.map((m) => {
      if (m.replyToId && !m.replyTo && newIds.has(m.replyToId)) {
        const replied = byId.get(m.replyToId);
        if (replied) return { ...m, replyTo: replied };
      }
      return m;
    });

    return direction === 'prepend'
      ? [...enrichedNew, ...updatedPrev]
      : [...updatedPrev, ...enrichedNew];
  }, [transformMessage]);

  // Scroll to latest message (index 0) in inverted list
  const scrollToLatest = useCallback((animated: boolean = false) => {
    if (!mountedRef.current) return;

    requestAnimationFrame(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated });
    });
  }, []);

  // ── Seed messages from cache immediately while API loads ─────────────────
  // As soon as the cache resolves (isChatCacheLoading flips false) and we
  // haven't yet received live data, pre-populate the message list so the
  // user can read previous chats instantly — even offline.
  useEffect(() => {
    if (isChatCacheLoading) return; // still reading AsyncStorage
    if (messages.length > 0) return; // live data already arrived
    if (!cachedMessages || cachedMessages.length === 0) return;

    // Restore room meta if API hasn't responded yet
    if (!roomInfo && cachedRoomMeta) {
      setRoomInfo(cachedRoomMeta as any);
    }

    setMessages(cachedMessages);
    // Scroll to top (latest) after seeding
    requestAnimationFrame(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isChatCacheLoading, cachedMessages]);

  // Initialize chat room
  useEffect(() => {
    mountedRef.current = true;
    initialScrollDone.current = false;
    pendingScrollRef.current = true;
    hasWrittenInitialCacheRef.current = false;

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

        if (!mountedRef.current) return;

        setRoomInfo(roomInfoResult);
        setTeamCounts({
          teamA: roomInfoResult.teamACount,
          teamB: roomInfoResult.teamBCount,
          home: roomInfoResult.teamACount,
          away: roomInfoResult.teamBCount,
          homePoints: roomInfoResult.teamAPoints || 0,
          awayPoints: roomInfoResult.teamBPoints || 0,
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
          // Only show modal if user hasn't dismissed it for this room before
          const alreadySeen = await hasSeenLeaderboardModal(String(roomInfoResult.id));
          if (!alreadySeen) {
            setShowFinalLeaderboard(true);
          }
        }

        if (roomInfoResult.activeDoublePointsHour) {
          setActiveDoublePointsHour(roomInfoResult.activeDoublePointsHour);
        }

        const roomId = roomInfoResult.id;

        if (!roomId) {
          throw new Error('Room ID not found in room info response');
        }

        joinedRoomIdRef.current = roomId.toString();
        // Expose roomId to the cache hook (triggers AsyncStorage load for this room)
        setCacheRoomId(String(roomId));

        // Step 3: Join socket room
        socketJoinRoom(roomId, supportedTeamId);

        onRoomJoined(data => {
          console.log('📩 Room Joined:', data);
        });

        onTeamCounts(counts => {
          console.log('📩 Team Counts:', counts);
        });

        // Step 4: Get message history from API
        const INITIAL_MESSAGES_PAGE_SIZE = 50;
        const messagesResult = await getOldGameRoomMessages({
          roomId,
          limit: INITIAL_MESSAGES_PAGE_SIZE,
        }).unwrap();
        console.log("messagesResult---->", messagesResult);

        if (!mountedRef.current) return;

        const initialMessages = mergeIncomingMessages([], messagesResult, 'append');
        setMessages(initialMessages);
        setHasNoMoreOldMessages((messagesResult?.length || 0) < INITIAL_MESSAGES_PAGE_SIZE);

        // ── Write first full cache snapshot ──────────────────────────────
        // We do this AFTER setMessages so the cache always reflects what the
        // user actually sees. roomInfo is safe to use here as a meta snapshot.
        if (!hasWrittenInitialCacheRef.current && initialMessages.length > 0) {
          hasWrittenInitialCacheRef.current = true;
          writeChatCache(initialMessages, roomInfoResult as any).catch(() => {});
        }

        // Use requestAnimationFrame for smooth initial scroll
        requestAnimationFrame(() => {
          if (mountedRef.current && pendingScrollRef.current) {
            scrollToLatest(false);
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
      // Flush any pending debounced cache append
      if (cacheAppendTimerRef.current) {
        clearTimeout(cacheAppendTimerRef.current);
        cacheAppendTimerRef.current = null;
        const batch = pendingCacheMessagesRef.current;
        pendingCacheMessagesRef.current = [];
        if (batch.length > 0) {
          appendToChatCache(batch, (m) => m.timestamp).catch(() => {});
        }
      }
      if (joinedRoomIdRef.current) {
        socketLeaveRoom(joinedRoomIdRef.current);
      }
    };
  }, [matchId, selectedTeam, supportedTeamId, getOldGameRoomMessages, getRoomInfo, connectSocket, socketJoinRoom, socketLeaveRoom, transformMessage, mergeIncomingMessages, scrollToLatest, writeChatCache, appendToChatCache]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // ─── AppState listener (separate from init) ───────────────────────────────
  // When the phone is unlocked / app comes to foreground after being in the
  // background, the socket may have silently disconnected. We reconnect,
  // re-join the room, and fetch any messages that were sent while the socket
  // was dead — just like WhatsApp's catch-up behaviour.
  useEffect(() => {
    const appStateHistory = { prev: AppState.currentState };

    const handleAppStateChange = async (next: AppStateStatus) => {
      const prev = appStateHistory.prev;
      appStateHistory.prev = next;

      if ((prev === 'background' || prev === 'inactive') && next === 'active') {
        if (!mountedRef.current) return;

        const roomId = joinedRoomIdRef.current;
        const teamId = supportedTeamIdRef.current; // always non-null
        if (!roomId || !teamId) return;

        console.log('📱 App foregrounded — reconnecting socket, re-joining room, and fetching missed messages');
        try {
          await connectSocket();
          // Always re-emit room:join even if socket claims connected — the server
          // may have already evicted our session during the background period.
          socketJoinRoom(roomId, teamId);

          // ─── Fetch messages missed while backgrounded ───────────────────
          // The newest message in our list is index 0 (inverted array = newest first).
          // We ask the server for everything after that ID so we never have gaps.
          const currentMessages = messagesRef.current;
          const newestMessageId = currentMessages.length > 0 ? currentMessages[0]?.id : undefined;

          // Only fetch if we have a real (non-temp) anchor message ID
          if (newestMessageId && !newestMessageId.startsWith('temp-')) {
            console.log('📥 Fetching missed messages after ID:', newestMessageId);
            try {
              const missedMessages = await getOldGameRoomMessages({
                roomId,
                limit: 100, // generous limit — most chats won't have 100 msgs in a screen-off
                afterId: newestMessageId,
              }).unwrap();

              if (!mountedRef.current) return;

              if (missedMessages && missedMessages.length > 0) {
                console.log(`✅ Fetched ${missedMessages.length} missed messages`);

                const isAtBottom = scrollOffset.current < 150;

                if (isAtBottom) {
                  // User is at the bottom — prepend missed messages and scroll to newest.
                  // IMPORTANT: set the flag BEFORE setMessages so that when onContentSizeChange
                  // fires (after FlatList finishes measuring new content), it scrolls immediately.
                  // rAF / setTimeout are unreliable because they may fire before the layout pass.
                  needsScrollToBottomRef.current = true;
                  setMessages((prev) => mergeIncomingMessages(prev, missedMessages, 'prepend'));
                  setNewMessagesCount(0);
                  setShowScrollToBottom(false);
                } else {
                  // User is scrolled UP: insert a "N new messages" WhatsApp-style separator
                  // at the boundary between the newly fetched messages and the old ones.
                  setMessages((prev) => {
                    // Strip any stale separator first
                    const prevClean = prev.filter((m) => m.id !== SEPARATOR_ID);

                    // The newest message we had BEFORE reconnect (will become the anchor)
                    const anchorId = prevClean.length > 0 ? prevClean[0]?.id : null;

                    // Merge missed messages (newest first) into the front
                    const merged = mergeIncomingMessages(prevClean, missedMessages, 'prepend');

                    if (!anchorId) return merged;

                    // Find where old messages begin in the merged array
                    const anchorIndex = merged.findIndex((m) => m.id === anchorId);
                    if (anchorIndex <= 0) return merged;

                    // Build the separator pseudo-item
                    const separator: Message = {
                      id: SEPARATOR_ID,
                      type: 'separator' as any,
                      userId: '',
                      userName: '',
                      content: String(anchorIndex), // count of new messages
                      team: 'teamA',
                      timestamp: new Date().toISOString(),
                    };

                    // Store index so the arrow button can jump straight to it
                    separatorIndexRef.current = anchorIndex;

                    const result = [...merged];
                    result.splice(anchorIndex, 0, separator);
                    return result;
                  });

                  setShowScrollToBottom(true);
                  // Reset to exactly the missed count — don't accumulate stale counts
                  setNewMessagesCount(missedMessages.length);
                }
              }
            } catch (fetchErr) {
              // Non-fatal — socket will still deliver new messages going forward
              console.warn('⚠️ Could not fetch missed messages:', fetchErr);
            }
          }
        } catch (err) {
          console.error('❌ Foreground reconnect failed:', err);
        }
      }
    };

    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  }, [connectSocket, socketJoinRoom, getOldGameRoomMessages, mergeIncomingMessages, scrollToLatest]);

  // Hardware back handler: if on tab 1, go back to tab 0 instead of leaving the screen
  useEffect(() => {
    const backAction = () => {
      if (isReactionsSheetOpen) {
        reactionsSheetRef.current?.close();
        return true;
      }

      if (isGuestAuthSheetOpen) {
        guestAuthSheetRef.current?.close();
        return true;
      }

      if (isBottomSheetVisible) {
        setIsBottomSheetVisible(false);
        return true;
      }

      if (activeTab === 1) {
        setActiveTab(0);
        return true; // Prevent default back behaviour
      }

      if (isHome || isFromNotification) {
        navigation.navigate('DrawerStack', {
          screen: 'TabStack',
          params: { screen: 'GameRoomScreen' }
        } as any);
        return true;
      }

      return false; // Let default back behaviour happen
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [activeTab, isHome, isFromNotification, navigation, isReactionsSheetOpen, isGuestAuthSheetOpen, isBottomSheetVisible]);

  // Setup real-time socket listeners
  useEffect(() => {
    if (!isConnected || !roomInfo?.id || !mountedRef.current) return;

    // Listen for new messages
    // const handleNewMessage = (message: Message | any) => {
    //   if (!mountedRef.current) return;

    //   const transformedMessage = transformMessage(message);

    //   setMessages((prev) => {
    //     // Check for duplicates
    //     const messageExists = prev.some((msg) =>
    //       msg.id === transformedMessage.id ||
    //       (msg.id.startsWith('temp-') &&
    //         msg.userId === transformedMessage.userId &&
    //         msg.content === transformedMessage.content)
    //     );

    //     if (messageExists) {
    //       // Replace optimistic message with real message
    //       return prev.map((msg) =>
    //         msg.id === transformedMessage.id ||
    //           (msg.id.startsWith('temp-') &&
    //             msg.userId === transformedMessage.userId &&
    //             msg.content === transformedMessage.content)
    //           ? { ...transformedMessage, replyTo: transformedMessage.replyTo || msg.replyTo }
    //           : msg
    //       );
    //     }

    //     // Enrich with reply context
    //     let enrichedMessage = transformedMessage;
    //     if (enrichedMessage.replyToId && !enrichedMessage.replyTo) {
    //       const repliedMsg = prev.find((m) => m.id === enrichedMessage.replyToId);
    //       if (repliedMsg) {
    //         enrichedMessage = { ...enrichedMessage, replyTo: repliedMsg };
    //       }
    //     }

    //     // Newest first
    //     return [enrichedMessage, ...prev];
    //   });

    //   // Auto-scroll only if already at bottom (offset ~ 0 in inverted list)
    //   if (scrollOffset.current < 150 && initialScrollDone.current) {
    //     requestAnimationFrame(() => scrollToLatest(true));
    //   } else if (initialScrollDone.current) {
    //     setNewMessagesCount(prev => prev + 1);
    //   }
    // };

    const handleNewMessage = (message: Message | any) => {
      if (!mountedRef.current) return;

      // ✅ Capture scroll position BEFORE any state update
      const isAtBottom = scrollOffset.current < 150;

      const transformedMessage = transformMessage(message);

      // Check if this message ID is already in our list BEFORE setMessages is called.
      // After a foreground reconnect: the REST batch loaded missed messages and set an
      // exact badge count. The socket may re-deliver those same messages — we must NOT
      // double-count them. If the ID is already present, it's not truly new.
      const isTrulyNew = !messagesRef.current.some((msg) => msg.id === transformedMessage.id);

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

        // Newest first
        return [enrichedMessage, ...prev];
      });

      // ── Persist to cache (debounced, 3-second batching) ──────────────────
      // Only persist real (non-temp) messages from the server.
      if (isTrulyNew && transformedMessage.id && !transformedMessage.id.startsWith('temp-')) {
        scheduleCacheAppend(transformedMessage);
      }

      // ✅ Use the pre-captured isAtBottom value
      if (isAtBottom && initialScrollDone.current) {
        requestAnimationFrame(() => scrollToLatest(true));
      } else if (initialScrollDone.current && isTrulyNew) {
        // Only count messages that are genuinely new — not ones already fetched
        // via the REST missed-messages batch and already reflected in the badge.
        setNewMessagesCount(prev => prev + 1);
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
      console.log("counts0----->", counts);

      if (!mountedRef.current) return;
      setTeamCounts(prev => prev ? { ...prev, ...counts } : counts);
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
    const handleFinalLeaderboard = async (data: FinalLeaderboard) => {
      if (!mountedRef.current) return;
      console.log('📩 Final Leaderboard:', data);
      setFinalLeaderboard(data);
      // Only show if user hasn't already dismissed this room's leaderboard
      if (roomInfo?.id) {
        const alreadySeen = await hasSeenLeaderboardModal(String(roomInfo.id));
        if (!alreadySeen) {
          setShowFinalLeaderboard(true);
        }
      } else {
        setShowFinalLeaderboard(true);
      }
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
  }, [isConnected, roomInfo?.id, showScrollToBottom, transformMessage, scrollToLatest]);


  const ensureRoomJoined = useCallback(async (): Promise<boolean> => {
    const roomId = joinedRoomIdRef.current;
    const teamId = supportedTeamIdRef.current;

    if (!roomId || !teamId) {
      console.warn('⚠️ ensureRoomJoined: missing roomId or teamId');
      return false;
    }

    try {
      await connectSocket();
      // Re-join every time as a safety net — room:join is idempotent on the server.
      socketJoinRoom(roomId, teamId);
      return true;
    } catch (err) {
      console.error('❌ ensureRoomJoined failed:', err);
      return false;
    }
  }, [connectSocket, socketJoinRoom]);

  // Send message handler with optimistic update
  const handleSendMessage = useCallback(async (content: string) => {
    if (!roomInfo?.id) {
      Alert.alert('Error', 'Room not initialized');
      return;
    }

    // Always ensure socket + room before sending
    await ensureRoomJoined();

    const replyToId = replyingTo?.id;
    const tempId = `temp-${Date.now()}-${Math.random()}`;

    // Create optimistic message (use ref so supportedTeamId is always valid)
    const optimisticMessage: Message = {
      id: tempId,
      userId: user?.id || '',
      userName: user?.username || user?.name || 'You',
      userAvatar: user?.profilePhoto,
      content: content,
      team: selectedTeam,
      supportedTeamId: supportedTeamIdRef.current,
      timestamp: new Date().toISOString(),
      type: 'text',
      replyToId: replyToId,
      replyTo: replyingTo || undefined,
    };

    // Add optimistic message immediately (newest first)
    setMessages((prev) => [optimisticMessage, ...prev]);

    // Scroll to bottom
    requestAnimationFrame(() => scrollToLatest(true));
    setShowScrollToBottom(false);
    setNewMessagesCount(0);

    socketSendMessage(roomInfo.id.toString(), content, tempId, replyToId, (response) => {
      if (response && mountedRef.current) {
        setMessages((prev) => {
          const realId = response.id || response._id;
          const alreadyExists = prev.some(m => m.id === realId && !m.id.startsWith('temp-'));
          if (alreadyExists) {
            return prev.filter(m => m.id !== tempId);
          }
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
  }, [roomInfo?.id, socketSendMessage, user, selectedTeam, replyingTo, transformMessage, scrollToLatest, ensureRoomJoined]);

  // Handle reply action
  const handleReply = useCallback((message: Message) => {
    setReplyingTo(message);
  }, []);

  const handleCancelReply = useCallback(() => {
    setReplyingTo(null);
  }, []);

  // Vote poll handler
  const handleVotePoll = useCallback((messageId: string, optionNumber: number) => {
    setActiveReplyId(null);
    if (isGuest) {
      guestAuthSheetRef.current?.expand();
      return;
    }
    dispatch(markAsVoted(messageId));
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
    setActiveReplyId(null);
    if (isGuest) {
      guestAuthSheetRef.current?.expand();
      return;
    }
    // Prevent trivia creator from answering their own trivia
    const targetMsg = messagesRef.current.find((m) => m.id === messageId);
    if (targetMsg && user?.id && targetMsg.userId === user.id) {
      return;
    }
    console.log("socketVoteTrivia---->", messageId);

    dispatch(markAsVoted(messageId));
    socketVoteTrivia(messageId, optionNumber as 1 | 2 | 3 | 4);

    // Optimistic update
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId && msg.trivia
          ? { ...msg, trivia: { ...msg.trivia, hasVoted: true, userAnswer: optionNumber } }
          : msg
      )
    );
  }, [socketVoteTrivia, isGuest, user?.id]);

  // Send sticker handler
  const handleSendSticker = useCallback(async (sticker: Sticker) => {
    if (!roomInfo?.id) return;

    // Always ensure socket + room before sending
    await ensureRoomJoined();

    const replyToId = replyingTo?.id;
    const stickerId = sticker.id;
    const tempId = `temp-sticker-${Date.now()}-${Math.random()}`;

    const optimisticMessage: Message = {
      id: tempId,
      userId: user?.id || '',
      userName: user?.username || user?.name || 'You',
      userAvatar: user?.profilePhoto,
      content: sticker.name || stickerId,
      team: selectedTeam,
      supportedTeamId: supportedTeamIdRef.current, // use ref, never null
      timestamp: new Date().toISOString(),
      type: 'sticker',
      stickerId: stickerId,
      stickerUrl: sticker.imageUrl,
      replyToId: replyToId,
      replyTo: replyingTo || undefined,
    };

    setMessages((prev) => [optimisticMessage, ...prev]);
    requestAnimationFrame(() => scrollToLatest(true));
    setShowScrollToBottom(false);
    setNewMessagesCount(0);

    socketSendSticker({
      stickerId: stickerId,
      roomId: roomInfo.id.toString(),
      replyToId: replyToId
    }, (response) => {
      if (response && mountedRef.current) {
        setMessages((prev) => {
          const realId = response.id || response._id;
          const alreadyExists = prev.some(m => m.id === realId && !m.id.startsWith('temp-'));
          if (alreadyExists) {
            return prev.filter(m => m.id !== tempId);
          }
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
  }, [roomInfo?.id, socketSendSticker, user, selectedTeam, replyingTo, transformMessage, scrollToLatest, ensureRoomJoined]);

  const handleReact = useCallback((messageId: string, emoji: string) => {
    if (!roomInfo?.id) return;
    reactToMessage({ messageId, emoji, roomId: roomInfo.id.toString() });
  }, [roomInfo?.id, reactToMessage]);

  const handleUnreact = useCallback((messageId: string) => {
    if (!roomInfo?.id) return;
    unreactFromMessage({ messageId, roomId: roomInfo.id.toString() });
  }, [roomInfo?.id, unreactFromMessage]);

  const handlePasteImage = useCallback(async (image: any) => {
    if (!roomInfo?.id) return;
    
    const uri = image.uri || image.url || image.sourceUri;
    const type = image.type || 'image/gif';
    const name = image.name || `keyboard_${Date.now()}.${type.split('/')[1] || 'gif'}`;

    if (!uri) return;

    const tempId = `temp-gif-${Date.now()}-${Math.random()}`;
    const optimisticMessage: Message = {
      id: tempId,
      userId: user?.id || '',
      userName: user?.username || user?.name || 'You',
      userAvatar: user?.profilePhoto,
      content: '',
      team: selectedTeam || 'teamA',
      supportedTeamId: supportedTeamIdRef.current,
      timestamp: new Date().toISOString(),
      type: 'media_post',
      messageType: 'media_post',
      mediaPost: {
        id: tempId,
        postType: 'REGULAR',
        mediaUrl: uri,
        mediaType: 'IMAGE',
      },
      isUploading: true,
      replyToId: replyingTo?.id,
      replyTo: replyingTo || undefined,
    };

    setMessages(prev => [optimisticMessage, ...prev]);
    requestAnimationFrame(() => scrollToLatest(true));

    try {
      // 1. Get presigned URL and upload to S3
      const s3Result = await uploadFileToS3({
        file: {
          uri,
          type,
          name,
          size: image.fileSize || 0,
        },
        getPresignedUrl,
      });

      const uploadKey = s3Result?.uploadKey;
      if (!uploadKey) {
        throw new Error('Failed to get upload key from S3');
      }

      // 2. Emit media_post:create via socket with KEYBOARD_GIF flag
      createMediaPost({
        roomId: roomInfo.id.toString(),
        mediaSource: 'KEYBOARD_GIF',
        uploadKey,
        contentType: type,
        replyToId: replyingTo?.id,
      }, (response) => {
        if (response && mountedRef.current) {
          setMessages(prev => {
            const realId = response.id || response._id;
            const alreadyExists = prev.some(m => m.id === realId && !m.id.startsWith('temp-'));
            if (alreadyExists) {
              return prev.filter(m => m.id !== tempId);
            }
            const idx = prev.findIndex(m => m.id === tempId);
            if (idx !== -1) {
              const newMessages = [...prev];
              newMessages[idx] = transformMessage(response, prev);
              return newMessages;
            }
            return prev;
          });
        } else {
          setMessages(prev =>
            prev.map(msg =>
              msg.id === tempId ? { ...msg, isUploading: false } : msg
            )
          );
        }
      });

      setReplyingTo(null);
    } catch (error: any) {
      console.error('Keyboard GIF upload failed:', error);
      setMessages(prev => prev.filter(m => m.id !== tempId));
    }
  }, [roomInfo?.id, user, selectedTeam, replyingTo, getPresignedUrl, createMediaPost, scrollToLatest]);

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
    setActiveReplyId(null);
    setIsBottomSheetVisible(true);
  }, []);

  const handleCloseBottomSheet = useCallback(() => {
    setIsBottomSheetVisible(false);
  }, []);

  const handleShowReactions = useCallback((messageId: string) => {
    setSelectedMessageId(messageId);
    reactionsSheetRef.current?.expand();
  }, []);

  const handleReactionsSheetChange = useCallback((index: number) => {
    setIsReactionsSheetOpen(index !== -1);
  }, []);

  const handleGuestAuthSheetChange = useCallback((index: number) => {
    setIsGuestAuthSheetOpen(index !== -1);
  }, []);

  const handleGuestAction = useCallback(() => {
    guestAuthSheetRef.current?.expand();
  }, []);

  const PAGE_SIZE = 30;
  const PREFETCH_REMAINING_COUNT = 10;

  const loadOlderMessages = useCallback(async () => {
    const currentMessages = messagesRef.current;
    if (
      pagingInFlightRef.current ||
      currentMessages.length === 0 ||
      !roomInfo?.id ||
      !mountedRef.current ||
      isOldMessagesLoading ||
      hasNoMoreOldMessages
    ) {
      return;
    }

    // Find the oldest REAL message (skip separator and temp- optimistic messages)
    const realMessages = currentMessages.filter(
      (m) => m.id && !m.id.startsWith('temp-') && m.id !== SEPARATOR_ID
    );
    const oldestLoadedId = realMessages[realMessages.length - 1]?.id;
    if (!oldestLoadedId) return;

    pagingInFlightRef.current = true;
    try {
      const olderPage = await getOldGameRoomMessages({
        roomId: roomInfo.id,
        limit: PAGE_SIZE,
        beforeId: oldestLoadedId,
      }).unwrap();

      if (!mountedRef.current) return;

      if (!olderPage || olderPage.length === 0) {
        setHasNoMoreOldMessages(true);
        return;
      }

      // Append older messages to the end (newest-first array)
      setMessages((prev) => mergeIncomingMessages(prev, olderPage, 'append'));

      if (olderPage.length < PAGE_SIZE) {
        setHasNoMoreOldMessages(true);
      }
    } catch (error) {
      console.error('Failed to load older messages:', error);
    } finally {
      pagingInFlightRef.current = false;
    }
  }, [roomInfo?.id, getOldGameRoomMessages, mergeIncomingMessages, isOldMessagesLoading, hasNoMoreOldMessages]);

  const loadOlderMessagesRef = useRef(loadOlderMessages);
  useEffect(() => {
    loadOlderMessagesRef.current = loadOlderMessages;
  }, [loadOlderMessages]);

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 10 }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const total = messagesRef.current.length;
    if (total === 0) return;

    let maxIndex = -1;
    for (const v of viewableItems) {
      if (typeof v.index === 'number' && v.index > maxIndex) {
        maxIndex = v.index;
      }
    }

    // When user is within 10 messages of the oldest loaded messages, fetch next 30.
    if (maxIndex >= total - PREFETCH_REMAINING_COUNT) {
      loadOlderMessagesRef.current();
    }
  }).current;

  const handleScroll = useCallback((event: any) => {
    const { contentOffset: offset, contentSize, layoutMeasurement } = event.nativeEvent;
    scrollOffset.current = offset.y;
    contentHeight.current = contentSize.height;
    layoutHeight.current = layoutMeasurement.height;

    // In inverted list, offset 0 == latest messages. Show button when user scrolls away from bottom.
    const shouldShow = offset.y > 200;
    if (shouldShow !== showScrollToBottom) {
      setShowScrollToBottom(shouldShow);
    }
    if (offset.y < 100) {
      setNewMessagesCount(0);
      // Remove separator once user reaches the bottom naturally
      if (separatorIndexRef.current !== -1) {
        separatorIndexRef.current = -1;
        setMessages((prev) => prev.filter((m) => m.id !== SEPARATOR_ID));
      }
    }
  }, [showScrollToBottom]);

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
    if (!teamCounts || !roomInfo) return null;

    const homeTeamStats = {
      id: roomInfo?.homeTeam?.id || teamAData?.id,
      name: roomInfo?.homeTeam?.shortName || teamAData?.shortName || 'Home',
      color: roomInfo?.homeTeam?.colorCode || '#9E1D1D',
      activeSupporters: teamCounts.home ?? 0,
      points: teamCounts.homePoints ?? 0,
    };

    const awayTeamStats = {
      id: roomInfo?.awayTeam?.id || teamBData?.id,
      name: roomInfo?.awayTeam?.shortName || teamBData?.shortName || 'Away',
      color: roomInfo?.awayTeam?.colorCode || '#1E5AA8',
      activeSupporters: teamCounts.away ?? 0,
      points: teamCounts.awayPoints ?? 0,
    };

    const isHomeSupported = String(supportedTeamId) === String(homeTeamStats.id);

    const leftTeamStats = isHomeSupported ? awayTeamStats : homeTeamStats;
    const rightTeamStats = isHomeSupported ? homeTeamStats : awayTeamStats;

    return (
      <View style={styles.chatHeader}>
        <View style={styles.teamStatsRow}>
          <View style={[styles.teamStatCard, { backgroundColor: leftTeamStats.color }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
              <Text style={styles.teamNameText} numberOfLines={1}>{leftTeamStats.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
                <Text style={styles.pointsText}>{leftTeamStats.points} pts</Text>
                <View style={styles.activeSupporterRow}>
                  <View style={[styles.activeDot, { backgroundColor: '#fff' }]} />
                  <Text style={styles.activeSupporterText}>{leftTeamStats.activeSupporters} Active</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={[styles.teamStatCard, { backgroundColor: rightTeamStats.color }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
              <Text style={styles.teamNameText} numberOfLines={1}>{rightTeamStats.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
                <Text style={styles.pointsText}>{rightTeamStats.points} pts</Text>
                <View style={styles.activeSupporterRow}>
                  <View style={[styles.activeDot, { backgroundColor: '#fff' }]} />
                  <Text style={styles.activeSupporterText}>{rightTeamStats.activeSupporters} Active</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Memoized render item
  const renderChatBubble = useCallback(({ item }: { item: Message }) => {
    // ── Separator (WhatsApp-style "N new messages" divider) ──────────────────
    if ((item as any).type === 'separator') {
      const count = parseInt(item.content, 10) || 0;
      return (
        <View style={styles.newMsgSeparatorRow}>
          <View style={styles.newMsgSeparatorLine} />
          <View style={styles.newMsgSeparatorChip}>
            <Text style={styles.newMsgSeparatorText}>
              ↑ {count} new {count === 1 ? 'message' : 'messages'}
            </Text>
          </View>
          <View style={styles.newMsgSeparatorLine} />
        </View>
      );
    }

    // ── Regular chat bubble ──────────────────────────────────────────────────
    let senderTeamColor = undefined;
    if (roomInfo) {
      if (String(item.supportedTeamId) === String(roomInfo.homeTeam?.id)) {
        senderTeamColor = roomInfo.homeTeam?.colorCode || '#9E1D1D';
      } else if (String(item.supportedTeamId) === String(roomInfo.awayTeam?.id)) {
        senderTeamColor = roomInfo.awayTeam?.colorCode || '#1E5AA8';
      }
    }

    const isVoted = !!(
      item.poll?.hasVoted ||
      item.trivia?.hasVoted ||
      votedItemIds.includes(item.id) ||
      (item.poll?.id && votedItemIds.includes(item.poll.id)) ||
      (item.trivia?.id && votedItemIds.includes(item.trivia.id))
    );

    // Enhance message with voted status if needed
    const enhancedMessage = {
      ...item,
      poll: item.poll ? { ...item.poll, hasVoted: item.poll.hasVoted || isVoted } : item.poll,
      trivia: item.trivia ? { ...item.trivia, hasVoted: item.trivia.hasVoted || isVoted } : item.trivia,
    };

    return (
      <ChatBubble
        message={enhancedMessage}
        isOwnTeam={item.supportedTeamId === supportedTeamId}
        onVotePoll={handleVotePoll}
        onVoteTrivia={handleVoteTrivia}
        onReply={handleReply}
        activeReplyId={activeReplyId}
        onShowReplyMenu={setActiveReplyId}
        onReact={handleReact}
        onUnreact={handleUnreact}
        activeSponsor={roomInfo?.activeSponsor}
        onProfilePress={handleProfilePress}
        onReplyPress={handleScrollToMessage}
        senderTeamColor={senderTeamColor}
        onShowReactions={handleShowReactions}
      />
    );
  }, [supportedTeamId, roomInfo, handleVotePoll, handleVoteTrivia, handleReply, activeReplyId, handleReact, handleUnreact, handleScrollToMessage, handleProfilePress, handleShowReactions, votedItemIds]);

  const keyExtractor = useCallback((item: Message, index: number) =>
    item.id || index.toString(),
    []);

  /** Formats a Unix-ms timestamp as a human-readable relative string */
  const formatCacheAge = (storedAt: number | null): string => {
    if (!storedAt) return '';
    const diffMs = Date.now() - storedAt;
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.floor(diffHr / 24)}d ago`;
  };

  const renderLiveFeed = () => {
    // Show spinner ONLY when cache has no data to display
    const hasCachedContent = (cachedMessages?.length ?? 0) > 0;

    if ((isInitializing || isRoomInfoLoading) && !hasCachedContent) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={themeColor.secondery} />
          <Text style={styles.loadingText}>Loading chat...</Text>
        </View>
      );
    }

    if (!isConnected && messages.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Not connected to chat</Text>
          <Text style={styles.errorSubText}>Please check your connection</Text>
        </View>
      );
    }


    // Show offline / cache banner
    const showOfflineBanner = !isConnected && messages.length > 0;
    const showCacheBanner = isConnected && (isInitializing || isRoomInfoLoading) && hasCachedContent;

    return (
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 210 : 140}
      >
        {/* Offline banner */}
        {showOfflineBanner && (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineBannerText}>
              📵  Offline — showing cached messages from {formatCacheAge(cachedStoredAt)}
            </Text>
          </View>
        )}
        {/* Live-loading + cache banner */}
        {showCacheBanner && (
          <View style={styles.cacheBanner}>
            <ActivityIndicator size="small" color={themeColor.white} style={{ marginRight: 6 }} />
            <Text style={styles.cacheBannerText}>
              Catching up… showing messages from {formatCacheAge(cachedStoredAt)}
            </Text>
          </View>
        )}
        <View
          style={{ flex: 1 }}
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={keyExtractor}
            renderItem={renderChatBubble}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            inverted={true}
            initialNumToRender={20}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
            onScroll={handleScroll}
            viewabilityConfig={viewabilityConfig}
            onViewableItemsChanged={onViewableItemsChanged}
            onContentSizeChange={(_, height) => {
              contentHeight.current = height;
              // Reliable scroll-to-bottom after foreground reconnect.
              // onContentSizeChange fires AFTER the FlatList has finished measuring
              // its new content — making it the correct, guaranteed moment to scroll.
              // rAF/setTimeout can fire before the layout pass is complete.
              if (needsScrollToBottomRef.current && mountedRef.current) {
                needsScrollToBottomRef.current = false;
                flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
              }
            }}
            onLayout={(e) => {
              layoutHeight.current = e.nativeEvent.layout.height;
            }}
            scrollEventThrottle={16}
            maintainVisibleContentPosition={
              isInitialScrollDone ? { minIndexForVisible: 1, autoscrollToTopThreshold: 100 } : undefined
            }
            ListFooterComponent={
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
        </View>

        {showScrollToBottom && (
          <TouchableOpacity
            style={styles.scrollToBottomButton}
            onPress={() => {
              const sepIdx = separatorIndexRef.current;
              if (sepIdx !== -1) {
                // First tap: jump to the separator (first unread message) — WhatsApp behaviour
                flatListRef.current?.scrollToIndex({
                  index: sepIdx,
                  animated: true,
                  viewPosition: 1, // Align separator to the top of the visible area
                });
              } else {
                // No separator — go straight to the very bottom (latest message)
                scrollToLatest(true);
                setNewMessagesCount(0);
              }
            }}
            activeOpacity={0.8}
          >
            {newMessagesCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>
                  {newMessagesCount > 99 ? '99+' : newMessagesCount}
                </Text>
              </View>
            )}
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
          onSendSticker={(sticker) => isGuest ? handleGuestAction() : handleSendSticker(sticker)}
          disabled={!isConnected}
          onOpenBottomSheet={isGuest ? handleGuestAction : handleOpenBottomSheet}
          replyingTo={replyingTo}
          onCancelReply={handleCancelReply}
          isChatEnabled={roomInfo?.chatEnabled || false}
          onFocus={() => setActiveReplyId(null)}
          onPasteImage={handlePasteImage}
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

  const MEDAL_EMOJIS = ['🥇', '🥈', '🥉'];

  const renderRewardsBanner = () => {
    const coupons: any[] = roomCouponsData?.data ?? [];
    if (!coupons || coupons.length === 0) return null;

    console.log("coupons------>", coupons);


    return (
      <View style={styles.rewardsBanner}>
        {/* LEFT — Trophy + Title */}
        <View style={styles.rewardsBannerLeft}>
          <TrophyIcon width={s(48)} height={s(48)} />
          <Text style={styles.rewardsBannerLeftTitle}>{'TOP FANS\nWIN REWARDS'}</Text>
        </View>

        {/* RIGHT — Coupon rows */}
        <View style={styles.rewardsBannerRight}>
          {coupons.slice(0, 3).map((coupon: any, idx: number) => {
            const medal = MEDAL_EMOJIS[idx] ?? `#${coupon.rank}`;
            return (
              <View key={`coupon-${idx}`} style={styles.rewardRow}>
                {/* Medal */}
                <Text style={styles.medalEmoji}>{medal}</Text>

                {/* Amount */}
                {coupon.amount != null && (
                  <Text style={styles.rewardAmount}>{`: ₹${coupon.amount}`}</Text>
                )}

                {/* Brand logo */}
                {(coupon.imageUrl || coupon.brandImageUrl) ? (
                  <Image
                    source={{ uri: coupon.imageUrl || coupon.brandImageUrl }}
                    style={styles.brandLogoSmall}
                    resizeMode="cover"
                  />
                ) : null}

                {/* Brand name */}
                <Text style={styles.rewardAmount} numberOfLines={1}>
                  {coupon.brandName}
                </Text>

                {/* "Coupon" label */}
                {/* <Text style={styles.couponLabel}>Coupon</Text> */}
              </View>
            );
          })}
        </View>
      </View>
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

    const dismissModal = async () => {
      if (roomInfo?.id) {
        await markLeaderboardModalSeen(String(roomInfo.id));
      }
      setShowFinalLeaderboard(false);
    };

    return (
      <Modal
        visible={showFinalLeaderboard}
        transparent
        animationType="fade"
        onRequestClose={dismissModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.leaderboardModalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={dismissModal}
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
              onPress={async () => {
                if (roomInfo?.id) {
                  await markLeaderboardModalSeen(String(roomInfo.id));
                }
                setShowFinalLeaderboard(false);
                setActiveTab(1);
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
        onBackPress={() => {
          // If user is on Tab 1 (F POINT), go back to Tab 0 (DISCUSSION) first
          if (activeTab === 1) {
            setActiveTab(0);
            return;
          }
          if (isHome || isFromNotification) {
            navigation.navigate('DrawerStack', {
              screen: 'TabStack',
              params: { screen: 'GameRoomScreen' }
            } as any);
          } else {
            navigation.goBack();
          }
        }}
        onPollPress={() => {
          navigation.navigate('AllPollAndTrivia', { roomId: roomInfo?.id || '' })
        }}
        onInvitePress={() => {
          if (matchId && selectedTeam && supportedTeamId) {
            shareLiveChat(
              matchId,
              selectedTeam,
              supportedTeamId,
              teamAData?.name || roomInfo?.homeTeam?.name || teamAData?.shortName,
              teamBData?.name || roomInfo?.awayTeam?.name || teamBData?.shortName
            );
          }
        }}
      />
      {renderChatHeader()}
      <CustomTopTabs
        tabs={tabsArray}
        activeIndex={activeTab}
        onTabChange={(index) => {
          setActiveTab(index);
          setActiveReplyId(null);
        }}
        style={{
          width: SCREEN_WIDTH * 0.7,
          alignSelf: 'center',
          borderBottomWidth: 0,
        }}
        tabButtonStyles={{ paddingTop: vs(6), paddingBottom: vs(2) }}
        deviceWidth={SCREEN_WIDTH * 0.7}
      />

      <View style={{ flex: 1 }}>
        {activeFirstShout && (
          <FirstShoutBanner
            data={activeFirstShout}
            activeSponsor={roomInfo?.activeSponsor}
            onRemove={() => setActiveFirstShout(null)}
          />
        )}
        {activeDoublePointsHour && (
          <DoublePointsBanner
            data={activeDoublePointsHour}
            activeSponsor={roomInfo?.activeSponsor}
            onRemove={() => setActiveDoublePointsHour(null)}
          />
        )}
        {activeTab === 0 && renderLiveFeed()}
        {activeTab === 1 && (
          <View style={{ flex: 1 }}>
            {renderRewardsBanner()}
            <FandomLeaderBoard data={(leaderboardData?.data as any)?.topUsers || leaderboardData?.data || []} style={{ backgroundColor: themeColor.primary }} />
          </View>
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
        onChange={handleGuestAuthSheetChange}
      />
      <ReactionsBottomSheet
        ref={reactionsSheetRef}
        messageId={selectedMessageId}
        onChange={handleReactionsSheetChange}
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
      rowGap: vs(4),
    },
    chatContainer: {
      flex: 1,
    },
    offlineBanner: {
      backgroundColor: '#B91C1C',
      paddingHorizontal: s(12),
      paddingVertical: vs(6),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    offlineBannerText: {
      color: '#fff',
      fontSize: ms(12),
      fontFamily: fontFamily.semifont,
      textAlign: 'center',
    },
    cacheBanner: {
      backgroundColor: themeColor.secondery + 'CC',
      paddingHorizontal: s(12),
      paddingVertical: vs(5),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    cacheBannerText: {
      color: '#fff',
      fontSize: ms(11),
      fontFamily: fontFamily.normalfont,
    },
    chatHeader: {
      paddingHorizontal: s(16),
      paddingBottom: vs(4),
      borderBottomWidth: 1,
      borderBottomColor: themeColor.lightBlack + '30',
    },
    teamStatsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: s(8),
    },
    teamStatCard: {
      flex: 1,
      borderRadius: s(8),
      paddingHorizontal: s(10),
      height: vs(38),
      justifyContent: 'center',
    },
    teamNameText: {
      color: '#fff',
      fontSize: ms(14),
      fontFamily: fontFamily.boldfont,
      flexShrink: 1,
    },
    pointsText: {
      color: '#fff',
      fontSize: ms(12),
      fontFamily: fontFamily.boldfont,
    },
    activeSupporterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: s(6),
    },
    activeDot: {
      width: s(6),
      height: s(6),
      borderRadius: s(3),
    },
    activeSupporterText: {
      color: 'rgba(255,255,255,0.8)',
      fontSize: ms(11),
      fontFamily: fontFamily.normalfont,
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
      // paddingBottom: vs(30),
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
      shadowOffset: { width: s(0), height: vs(2) },
      shadowOpacity: 0.25,
      shadowRadius: s(3.84),
      zIndex: 10,
    },
    unreadBadge: {
      position: 'absolute',
      top: -vs(8),
      right: -s(5),
      backgroundColor: '#E53E3E',
      borderRadius: s(10),
      minWidth: s(20),
      height: vs(20),
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: s(4),
      zIndex: 11,
    },
    unreadBadgeText: {
      color: themeColor.white,
      fontSize: ms(10),
      fontFamily: fontFamily.boldfont,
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
      alignItems: 'center'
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
    // ── New messages separator chip (WhatsApp-style) ────────────────────────
    newMsgSeparatorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: vs(8),
      marginHorizontal: s(16),
    },
    newMsgSeparatorLine: {
      flex: 1,
      height: 1,
      backgroundColor: themeColor.secondery + '60',
    },
    newMsgSeparatorChip: {
      backgroundColor: themeColor.secondery + '22',
      borderWidth: 1,
      borderColor: themeColor.secondery + '80',
      borderRadius: s(12),
      paddingHorizontal: s(10),
      paddingVertical: vs(3),
      marginHorizontal: s(8),
    },
    newMsgSeparatorText: {
      color: themeColor.secondery,
      fontSize: ms(11),
      fontFamily: fontFamily.semifont,
    },
    /* ── Rewards Banner ───────────────────────────────────────── */
    rewardsBanner: {
      marginHorizontal: s(14),
      marginTop: vs(12),
      marginBottom: vs(6),
      borderRadius: s(16),
      borderWidth: 1.5,
      borderColor: '#960018',
      overflow: 'hidden',
      flexDirection: 'row',
    },
    rewardsBannerLeft: {
      flex: 0.42,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: vs(16),
      paddingHorizontal: s(8),
    },
    rewardsBannerLeftTitle: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(13),
      textAlign: 'center',
      marginTop: vs(6),
      lineHeight: ms(18),
      letterSpacing: 0.5,
    },
    rewardsBannerRight: {
      flex: 0.58,
      paddingVertical: vs(10),
      paddingHorizontal: s(10),
      justifyContent: 'center',
      gap: vs(6),
    },
    rewardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primaryLight,
      borderRadius: s(20),
      paddingVertical: vs(6),
      paddingHorizontal: s(10),
      gap: s(6),
    },
    medalEmoji: {
      fontSize: ms(16),
    },
    rewardAmount: {
      color: themeColor.text,
      fontSize: ms(13),
      fontFamily: fontFamily.boldfont,
    },
    brandLogoSmall: {
      width: s(20),
      height: s(20),
      borderRadius: s(10),
      backgroundColor: themeColor.gray
    },
    couponLabel: {
      color: themeColor.lightBlack,
      fontSize: ms(11),
      fontFamily: fontFamily.normalfont,
    },
  });

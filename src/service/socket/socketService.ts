import { io, Socket } from 'socket.io-client';
import { BASE_URL } from '../config';
import { getAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';
import type { CricketScorecard } from '../rtkQuery/types/scorecard.type';

/* ===================== TYPES ===================== */

export interface Message {
    id: string;
    userId: string;
    userName: string;
    userAvatar?: string;
    content: string;
    team: 'teamA' | 'teamB';
    supportedTeamId?: string;
    timestamp: string;
    type: 'text' | 'poll' | 'sticker' | 'trivia' | 'media_post' | 'first_shout';
    messageType?: 'text' | 'poll' | 'sticker' | 'trivia' | 'media_post' | 'first_shout';
    postType?: 'REGULAR' | 'MEME';
    mediaUrl?: string;
    contentType?: string;
    caption?: string;
    mediaPost?: {
        id: string;
        postType: 'REGULAR' | 'MEME';
        mediaUrl: string;
        mediaType: 'IMAGE' | 'VIDEO';
        caption?: string;
    };
    pollData?: PollData;
    poll?: Poll; // New poll structure
    trivia?: Trivia; // New trivia structure
    firstShoutPosition?: number; // Position for first shout messages
    replyToId?: string;
    replyTo?: Message;
    createdAt?: string;
    stickerId?: string;
    stickerUrl?: string;
    sticker?: {
        id: string;
        name: string;
        imageUrl: string;
    };
    reactions?: any[];
    likeCount?: number;
    loveCount?: number;
    laughCount?: number;
    wowCount?: number;
    sadCount?: number;
    isUploading?: boolean;
    isError?: boolean;
}

export interface Poll {
    id: string;
    question: string;
    option1: string;
    option2: string;
    option3: string | null;
    option4: string | null;
    option1Votes: number;
    option2Votes: number;
    option3Votes: number;
    option4Votes: number;
    totalVotes: number;
    expiresAt: string | null;
    isClosed: boolean;
    hasVoted: boolean;
}

export interface Trivia {
    id: string;
    question: string;
    option1: string;
    option2: string;
    option3: string | null;
    option4: string | null;
    option1Votes: number;
    option2Votes: number;
    option3Votes: number;
    option4Votes: number;
    totalVotes: number;
    correctOption: number;
    hasVoted: boolean;
    userAnswer?: number;
    isCorrect?: boolean;
}

export interface PollData {
    messageId: string;
    question: string;
    options: PollOption[];
    totalVotes: number;
    createdBy: string;
}

export interface PollOption {
    id: string;
    text: string;
    votes: number;
    percentage: number;
}

export interface TeamCounts {
    teamA?: number;
    teamB?: number;
    home?: number;
    away?: number;
    homePoints?: number;
    awayPoints?: number;
}

export interface MatchScore {
    matchId: string;
    teamA: {
        score: string;
        wickets: number;
        overs: string;
    };
    teamB: {
        score: string;
        wickets: number;
        overs: string;
    };
    status: string;
}

export interface FinalLeaderboard {
    roomId?: string;
    leaderboard: {
        rank: number;
        userId: string;
        username: string;
        profilePhoto?: string;
        points: number;
    }[];
    capturedAt: string;
}

/* ===================== STATE ===================== */

let socket: Socket | null = null;
let flashSocket: Socket | null = null;
let isConnecting = false;
let isFlashConnecting = false;
const roomConnectListeners = new Set<(connection: Socket) => void>();
const roomStatusListeners = new Set<(event: MatchInfoEvent) => void>();
const flashUpdateListeners = new Set<(event: MatchInfoEvent | MatchInfoEvent[]) => void>();

interface MatchInfoEvent {
    type?: string;
    matchId?: string | number;
    roomId?: string | number;
    updates?: MatchInfoEvent[];
    data?: { matchId?: string | number; roomId?: string | number };
}

const MAX_RECONNECT_ATTEMPTS = Infinity; // never give up
const RECONNECT_DELAY = 1000;
const RECONNECT_DELAY_MAX = 30000; // cap backoff at 30 s

/* ===================== CONNECT ===================== */

export const connectSocket = async (): Promise<Socket> => {
    if (socket?.connected) return socket;

    if (isConnecting) {
        return new Promise((resolve, reject) => {
            const timer = setInterval(() => {
                if (socket?.connected) {
                    clearInterval(timer);
                    resolve(socket);
                }
            }, 100);

            setTimeout(() => {
                clearInterval(timer);
                reject(new Error('Socket connection timeout'));
            }, 10000);
        });
    }

    isConnecting = true;


    const socketUrl = BASE_URL.replace('/api/v1/', '');
    // const socketUrl = 'https://d1293v22-4000.inc1.devtunnels.ms'
    const token = await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);
    // console.log("tokentokentokentokentoken", token);

    socket = io(`${socketUrl}/rooms`, {
        auth: { token: token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
        reconnectionDelay: RECONNECT_DELAY,
        reconnectionDelayMax: RECONNECT_DELAY_MAX,
        timeout: 10000,
    });

    setupCoreListeners();

    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            isConnecting = false;
            reject(new Error('Connection timeout'));
        }, 10000);

        socket?.once('connect', () => {
            clearTimeout(timeout);
            isConnecting = false;
            console.log('✅ Socket connected:', socket?.id);
            resolve(socket!);
        });

        socket?.once('connect_error', error => {
            clearTimeout(timeout);
            isConnecting = false;
            reject(error);
        });
    });
};

/* ===================== CONNECT FLASH SOCKET ===================== */

export const connectFlashSocket = async (): Promise<Socket> => {
    if (flashSocket?.connected) return flashSocket;

    if (isFlashConnecting) {
        return new Promise((resolve, reject) => {
            const timer = setInterval(() => {
                if (flashSocket?.connected) {
                    clearInterval(timer);
                    resolve(flashSocket);
                }
            }, 100);

            setTimeout(() => {
                clearInterval(timer);
                reject(new Error('Flash socket connection timeout'));
            }, 10000);
        });
    }

    isFlashConnecting = true;

    const socketUrl = BASE_URL.replace('/api/v1/', '');
    const token = await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);

    flashSocket = io(`${socketUrl}/flash-updates`, {
        auth: { token: token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
        reconnectionDelay: RECONNECT_DELAY,
        timeout: 10000,
    });

    const connection = flashSocket;
    connection.on('flash:update', (event: MatchInfoEvent | MatchInfoEvent[]) => {
        if (flashSocket === connection) flashUpdateListeners.forEach(listener => listener(event));
    });

    flashSocket.on('disconnect', reason => {
        console.log('🔌 Flash Disconnected:', reason);
    });

    flashSocket.on('connect_error', err => {
        console.error('❌ Flash Socket error:', err.message);
    });

    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            isFlashConnecting = false;
            reject(new Error('Flash connection timeout'));
        }, 10000);

        flashSocket?.once('connect', () => {
            clearTimeout(timeout);
            isFlashConnecting = false;
            console.log('✅ Flash Socket connected:', flashSocket?.id);
            resolve(flashSocket!);
        });

        flashSocket?.once('connect_error', error => {
            clearTimeout(timeout);
            isFlashConnecting = false;
            reject(error);
        });
    });
};

/* ===================== CORE LISTENERS ===================== */

const setupCoreListeners = () => {
    const connection = socket;
    if (!connection) return;

    connection.on('connect', () => {
        if (socket === connection) roomConnectListeners.forEach(listener => listener(connection));
    });

    connection.on('room:status', (event: MatchInfoEvent) => {
        if (socket === connection) roomStatusListeners.forEach(listener => listener(event));
    });

    connection.on('disconnect', reason => {
        console.log('🔌 Disconnected:', reason);
    });

    connection.on('connect_error', err => {
        console.error('❌ Socket error:', err.message);
    });

    // Fired by socket.io after every successful reconnection
    connection.on('reconnect', (attempt: number) => {
        console.log(`🔄 Socket reconnected after ${attempt} attempt(s)`);
    });
};

export const onReconnect = (cb: (attempt: number) => void) => {
    socket?.on('reconnect', cb);
};

export const offReconnect = (cb?: (attempt: number) => void) => {
    cb ? socket?.off('reconnect', cb) : socket?.off('reconnect');
};

export const watchRoomMatchInfo = (matchId: string, roomId: string | undefined, refresh: () => void) => {
    const matchesRoom = (event: MatchInfoEvent | null | undefined) => {
        const id = event?.matchId ?? event?.data?.matchId ?? event?.roomId ?? event?.data?.roomId;
        return id == null || String(id) === matchId || String(id) === roomId;
    };
    const onStatus = (event: MatchInfoEvent) => {
        if (matchesRoom(event)) refresh();
    };
    const onFlash = (event: MatchInfoEvent | MatchInfoEvent[]) => {
        const updates = Array.isArray(event) ? event : Array.isArray(event?.updates) ? event.updates : [event];
        if (updates.some(update => update?.type === 'TOSS_RESULT' && matchesRoom(update))) refresh();
    };

    roomStatusListeners.add(onStatus);
    flashUpdateListeners.add(onFlash);
    connectFlashSocket().catch(() => {
        if (__DEV__) console.debug('[RoomMatchInfo] flash_connection_failed');
    });

    return () => {
        roomStatusListeners.delete(onStatus);
        flashUpdateListeners.delete(onFlash);
    };
};

export const watchRoomScorecard = (
    roomId: string,
    onUpdate: (scorecard: CricketScorecard) => void,
    refresh: () => void,
) => {
    let subscribedSocket: Socket | null = null;

    const detach = () => {
        if (!subscribedSocket) return;
        subscribedSocket.off('scorecard:updated', onUpdate);
        if (subscribedSocket.connected) {
            subscribedSocket.emit('scorecard:unsubscribe', { roomId });
            if (__DEV__) console.debug('[RoomScorecard] socket_unsubscribed');
        }
        subscribedSocket = null;
    };

    const subscribe = (connection: Socket) => {
        if (subscribedSocket !== connection) {
            detach();
            subscribedSocket = connection;
            connection.on('scorecard:updated', onUpdate);
        }
        connection.emit('scorecard:subscribe', { roomId });
        if (__DEV__) console.debug('[RoomScorecard] socket_subscribed');
        refresh();
    };

    roomConnectListeners.add(subscribe);
    if (socket?.connected) subscribe(socket);
    else refresh();

    return () => {
        roomConnectListeners.delete(subscribe);
        detach();
    };
};

/* ===================== EMITTERS ===================== */

export const sendMessage = (roomId: string, content: string, tempId: string, replyToId?: string, callback?: (response: any) => void) => {
    if (!socket?.connected) return;
    console.log("sendMessage", roomId, content, tempId, replyToId);

    socket.emit('message:send', { roomId, content, tempId, replyToId }, callback);
};

export const joinRoom = (roomId: string, supportedTeamId?: string) => {
    if (!socket?.connected) {
        console.error('❌ Cannot join room: socket not connected');
        return;
    }
    console.log('🔌 Joining room:', roomId);
    console.log('🔌 Supported Team ID:', supportedTeamId);
    socket.emit('room:join', { roomId, supportedTeamId });
};

export const votePoll = (
    messageId: string,
    optionNumber: 1 | 2 | 3 | 4,
) => {
    if (!socket?.connected) return;
    socket.emit('poll:vote', { messageId, optionNumber });
};

export const createPoll = (payload: {
    roomId: string;
    question: string;
    option1: string;
    option2: string;
    option3?: string;
    option4?: string;
    replyToId?: string;
}) => {
    if (!socket?.connected) return;
    console.log('📤 Emitting poll:create:', payload);
    socket.emit('poll:create', payload);
};

export const createTrivia = (payload: {
    roomId: string;
    question: string;
    option1: string;
    option2: string;
    option3?: string;
    option4?: string;
    correctOption: number;
    replyToId?: string;
}) => {
    if (!socket?.connected) return;
    console.log('📤 Emitting trivia:create:', payload);
    socket.emit('trivia:create', payload);
};

export const voteTrivia = (
    messageId: string,
    optionNumber: 1 | 2 | 3 | 4,
) => {
    if (!socket?.connected) return;
    console.log('📤 Emitting trivia:vote:', { messageId, optionNumber });
    socket.emit('trivia:vote', { messageId, optionNumber });
};

export const createMediaPost = (payload: {
    roomId: string;
    postType: 'REGULAR' | 'MEME';
    uploadKey?: string;
    mediaUrl?: string;
    contentType: string;
    caption?: string;
    replyToId?: string;
    mediaSource?: 'KEYBOARD_GIF';
}, callback?: (response: any) => void) => {
    if (!socket?.connected) return;
    console.log('📤 Emitting media_post:create:', payload);
    socket.emit('media_post:create', payload, callback);
};

export const sendSticker = (payload: { stickerId: string; roomId: string; replyToId?: string }, callback?: (response: any) => void) => {
    if (!socket?.connected) return;
    console.log("sendSticker", payload);
    socket.emit('sticker:send', payload, callback);
};

export const reactToMessage = (payload: { messageId: string; emoji: string; roomId: string }) => {
    if (!socket?.connected) return;
    console.log('📤 Reacting to message:', payload);
    socket.emit('message:react', payload);
};

export const unreactFromMessage = (payload: { messageId: string; roomId: string }) => {
    if (!socket?.connected) return;
    console.log('📤 Unreacting from message:', payload);
    socket.emit('message:unreact', payload);
};

export const leaveRoom = (roomId: string) => {
    if (!socket?.connected) return;
    socket.emit('room:leave', { roomId });
};

/* ===================== LISTENERS ===================== */

export const onNewMessage = (cb: (data: Message) => void) => {
    socket?.on('message:new', cb);
};

export const onReactionUpdated = (cb: (data: any) => void) => {
    socket?.on('message:reaction:updated', cb);
};

export const onPollUpdated = (cb: (data: PollData) => void) => {
    socket?.on('poll:updated', cb);
};

export const onTriviaUpdated = (cb: (data: any) => void) => {
    socket?.on('trivia:updated', cb);
};

export const onTeamCounts = (cb: (data: TeamCounts) => void) => {
    socket?.on('team:counts', cb);
};

export const onMatchScore = (cb: (data: MatchScore) => void) => {
    socket?.on('match:score', cb);
};

export const onScoreUpdated = (cb: (data: any) => void) => {
    socket?.on('score:updated', cb);
};

export const roomJoined = (cb: (data: any) => void) => {
    socket?.on('room:joined', cb);
};

export const errorEvent = (cb: (data: any) => void) => {
    socket?.on('error', cb);
};

export const onFinalLeaderboard = (cb: (data: FinalLeaderboard) => void) => {
    socket?.on('room:leaderboard:final', cb);
};

export const onDoublePointsHourStarted = (cb: (data: any) => void) => {
    socket?.on('double_points_hour:started', cb);
};

export const onDoublePointsHourEnded = (cb: (data: any) => void) => {
    socket?.on('double_points_hour:ended', cb);
};

export const onFirstShoutEarned = (cb: (data: any) => void) => {
    socket?.on('first_shout:earned', cb);
};

/* ===================== FLASH LISTENERS ===================== */

export const onFlashInitial = (cb: (data: { updates: any[] }) => void) => {
    flashSocket?.on('flash:initial', cb);
};

export const onFlashUpdate = (cb: (update: any) => void) => {
    flashSocket?.on('flash:update', cb);
};
/* ===================== CLEANUP ===================== */

export const offEvent = (event: string, cb?: (...args: any[]) => void) => {
    cb ? socket?.off(event, cb) : socket?.off(event);
};

export const disconnectSocket = () => {
    if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
        socket = null;
    }
    if (flashSocket) {
        flashSocket.removeAllListeners();
        flashSocket.disconnect();
        flashSocket = null;
    }
};

/* ===================== HELPERS ===================== */

export const getSocket = () => socket;
export const isSocketConnected = () => socket?.connected ?? false;

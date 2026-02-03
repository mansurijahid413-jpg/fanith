import { io, Socket } from 'socket.io-client';
import { BASE_URL } from '../config';
import { getAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';

/* ===================== TYPES ===================== */

export interface DMMessage {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    messageType: 'text' | 'image' | 'video' | 'sticker';
    replyToId?: string;
    createdAt: string;
    isRead: boolean;
    roomId: string;
}

export interface TypingStatus {
    roomId: string;
    userId: string;
    isTyping: boolean;
}

export enum ReactionEmoji {
    LIKE = 'like',
    LOVE = 'love',
    LAUGH = 'laugh',
    WOW = 'wow',
    SAD = 'sad',
}

/* ===================== STATE ===================== */

let socket: Socket | null = null;
let isConnecting = false;

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 1000;

/* ===================== CONNECT ===================== */

export const connectDMSocket = async (): Promise<Socket> => {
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
                reject(new Error('DM Socket connection timeout'));
            }, 10000);
        });
    }

    isConnecting = true;

    const socketUrl = BASE_URL.replace('/api/v1/', '');
    const token = await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);

    socket = io(`${socketUrl}/dm`, {
        auth: { token: token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
        reconnectionDelay: RECONNECT_DELAY,
        timeout: 10000,
    });

    setupDMListeners();

    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            isConnecting = false;
            reject(new Error('DM Connection timeout'));
        }, 10000);

        socket?.once('connect', () => {
            clearTimeout(timeout);
            isConnecting = false;
            console.log('✅ DM Socket connected:', socket?.id);
            resolve(socket!);
        });

        socket?.once('connect_error', error => {
            clearTimeout(timeout);
            isConnecting = false;
            reject(error);
        });
    });
};

/* ===================== CORE LISTENERS ===================== */

const setupDMListeners = () => {
    if (!socket) return;

    socket.on('disconnect', reason => {
        console.log('🔌 DM Disconnected:', reason);
    });

    socket.on('connect_error', err => {
        console.error('❌ DM Socket error:', err.message);
    });
};

/* ===================== EMITTERS ===================== */

export const joinDMRoom = (roomId: string) => {
    if (!socket?.connected) return;
    console.log('🔌 Joining DM room:', roomId);
    socket.emit('dm:join', { roomId });
};

export const leaveDMRoom = (roomId: string) => {
    if (!socket?.connected) return;
    console.log('🔌 Leaving DM room:', roomId);
    socket.emit('dm:leave', { roomId });
};

export const sendDMMessage = (payload: {
    receiverId: string;
    content: string;
    messageType?: string;
    replyToId?: string;
    tempId?: string;
}, callback?: (response: any) => void) => {
    if (!socket?.connected) return;
    console.log('📤 Sending DM:', payload);
    socket.emit('dm:send', payload, callback);
};

export const startTyping = (roomId: string) => {
    if (!socket?.connected) return;
    socket.emit('dm:typing:start', { roomId });
};

export const stopTyping = (roomId: string) => {
    if (!socket?.connected) return;
    socket.emit('dm:typing:stop', { roomId });
};

export const readAllMessages = (roomId: string) => {
    if (!socket?.connected) return;
    socket.emit('dm:read:all', { roomId });
    console.log("hurraaaaqa");

};

export const reactToDM = (payload: { messageId: string; emoji: string }) => {
    if (!socket?.connected) return;
    console.log('📤 Reacting to DM:', payload);
    socket.emit('dm:react', payload);
};

export const unreactToDM = (payload: { messageId: string }) => {
    if (!socket?.connected) return;
    console.log('📤 Unreacting to DM:', payload);
    socket.emit('dm:unreact', payload);
};

export const deleteDMMessage = (payload: { messageId: string }) => {
    if (!socket?.connected) return;
    console.log('📤 Deleting DM:', payload);
    socket.emit('dm:delete', payload);
};

/* ===================== LISTENERS ===================== */

export const onDMJoined = (cb: (data: any) => void) => {
    socket?.on('dm:joined', cb);
};

export const onDMMessage = (cb: (data: DMMessage) => void) => {
    socket?.on('dm:message', cb);
};

export const onDMNew = (cb: (data: DMMessage) => void) => {
    socket?.on('dm:new', cb);
};

export const onDMTyping = (cb: (data: TypingStatus) => void) => {
    socket?.on('dm:typing', cb);
};

export const onReadConfirmed = (cb: (data: any) => void) => {
    socket?.on('dm:read:all:confirmed', cb);
};

export const onReadReceipt = (cb: (data: any) => void) => {
    socket?.on('dm:read:receipt', cb);
};

export const onDMReactionUpdated = (cb: (data: any) => void) => {
    socket?.on('dm:reaction:updated', cb);
};

export const onDMMessageDeleted = (cb: (data: any) => void) => {
    socket?.on('dm:message:deleted', cb);
};

export const onDMError = (cb: (data: any) => void) => {
    socket?.on('error', cb);
};

/* ===================== CLEANUP ===================== */

export const offDMEvent = (event: string, cb?: (...args: any[]) => void) => {
    cb ? socket?.off(event, cb) : socket?.off(event);
};

export const disconnectDMSocket = () => {
    if (!socket) return;
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
};

/* ===================== HELPERS ===================== */

export const getDMSocket = () => socket;
export const isDMSocketConnected = () => socket?.connected ?? false;

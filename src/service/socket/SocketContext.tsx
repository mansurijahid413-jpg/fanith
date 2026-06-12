import React, { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from 'react';
import * as socketService from './socketService';
import { Message, TeamCounts, PollData, MatchScore, FinalLeaderboard } from './socketService';

interface SocketContextType {
    isConnected: boolean;
    currentRoomId: string | null;
    flashUpdates: any[];

    // Actions
    connectSocket: () => Promise<void>;
    disconnectSocket: () => void;
    joinRoom: (roomId: string, supportedTeamId?: string) => void;
    leaveRoom: (roomId: string) => void;
    sendMessage: (roomId: string, content: string, tempId: string, replyToId?: string, callback?: (response: any) => void) => void;
    votePoll: (messageId: string, optionNumber: 1 | 2 | 3 | 4) => void;
    createPoll: (payload: {
        roomId: string;
        question: string;
        option1: string;
        option2: string;
        option3?: string;
        option4?: string;
        replyToId?: string;
    }) => void;
    createTrivia: (payload: {
        roomId: string;
        question: string;
        option1: string;
        option2: string;
        option3?: string;
        option4?: string;
        correctOption: number;
        replyToId?: string;
    }) => void;
    voteTrivia: (messageId: string, optionNumber: 1 | 2 | 3 | 4) => void;
    sendSticker: (payload: { stickerId: string; roomId: string; replyToId?: string }, callback?: (response: any) => void) => void;
    createMediaPost: (payload: {
        roomId: string;
        postType: 'REGULAR' | 'MEME';
        uploadKey?: string;
        mediaUrl?: string;
        contentType: string;
        caption?: string;
        replyToId?: string;
        mediaSource?: 'KEYBOARD_GIF';
    }, callback?: (response: any) => void) => void;
    reactToMessage: (payload: { messageId: string; emoji: string; roomId: string }) => void;
    unreactFromMessage: (payload: { messageId: string; roomId: string }) => void;

    // Real-time event handlers
    onNewMessage: (callback: (message: Message) => void) => void;
    onPollUpdated: (callback: (pollData: PollData) => void) => void;
    onTriviaUpdated: (callback: (data: any) => void) => void;
    onReactionUpdated: (callback: (data: any) => void) => void;
    onTeamCounts: (callback: (counts: TeamCounts) => void) => void;
    onMatchScoreUpdate: (callback: (score: MatchScore) => void) => void;
    onScoreUpdated: (callback: (data: any) => void) => void;
    onFinalLeaderboard: (callback: (data: FinalLeaderboard) => void) => void;
    onDoublePointsHourStarted: (callback: (data: any) => void) => void;
    onDoublePointsHourEnded: (callback: (data: any) => void) => void;
    onFirstShoutEarned: (callback: (data: any) => void) => void;
    onRoomJoined: (callback: (data: any) => void) => void;
    onErrorEvent: (callback: (data: any) => void) => void;
    offEvent: (event: string, callback?: (...args: any[]) => void) => void;
    onReconnect: (callback: (attempt: number) => void) => void;
    offReconnect: (callback?: (attempt: number) => void) => void;
    connectFlashSocket: () => Promise<void>;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
    children: ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
    const [isConnected, setIsConnected] = useState(false);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [flashUpdates, setFlashUpdates] = useState<any[]>([]);
    // Track last room join params so we can auto-rejoin on reconnect
    const lastRoomIdRef = useRef<string | null>(null);
    const lastSupportedTeamIdRef = useRef<string | undefined>(undefined);

    /**
     * Listen for connection changes
     */
    useEffect(() => {
        const s = socketService.getSocket();
        if (!s) return;

        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);

        if (s.connected) setIsConnected(true);

        s.on('connect', onConnect);
        s.on('disconnect', onDisconnect);

        return () => {
            s.off('connect', onConnect);
            s.off('disconnect', onDisconnect);
        };
    }, []);

    // Auto-rejoin last room whenever socket reconnects
    useEffect(() => {
        const handleReconnect = () => {
            const roomId = lastRoomIdRef.current;
            const teamId = lastSupportedTeamIdRef.current;
            if (roomId) {
                console.log('🔄 Auto-rejoining room after reconnect:', roomId, teamId);
                socketService.joinRoom(roomId, teamId);
            }
        };
        socketService.onReconnect(handleReconnect);
        return () => {
            socketService.offReconnect(handleReconnect);
        };
    }, []);

    /**
     * Connect to socket
     */
    const connectSocket = useCallback(async () => {
        if (socketService.isSocketConnected()) {
            console.log('✅ Already connected');
            setIsConnected(true);
            return;
        }

        try {
            await socketService.connectSocket();
            // isConnected will be updated by the listener
        } catch (err: any) {
            console.error('❌ Failed to connect:', err);
            setIsConnected(false);
        }
    }, []);

    /**
     * Connect to flash socket
     */
    const connectFlashSocket = useCallback(async () => {
        try {
            await socketService.connectFlashSocket();

            socketService.onFlashInitial((data) => {
                console.log('Received initial flash updates:', data);
                let normalizedUpdates: any[] = [];
                if (Array.isArray(data)) {
                    normalizedUpdates = data.flatMap(item => {
                        if (item && typeof item === 'object' && Array.isArray(item.updates)) {
                            return item.updates;
                        }
                        return [item];
                    });
                } else if (data?.updates) {
                    normalizedUpdates = Array.isArray(data.updates) ? data.updates : [data.updates];
                } else {
                    normalizedUpdates = [data];
                }
                // Filter valid updates and verify structure
                const validUpdates = normalizedUpdates.filter(u => u && (typeof u === 'string' || u.message || u.text));
                setFlashUpdates(validUpdates.slice(0, 10));
            });

            socketService.onFlashUpdate((data) => {
                console.log('New flash update:', data);
                let newUpdates: any[] = [];
                if (Array.isArray(data)) {
                    newUpdates = data.flatMap(item => {
                        if (item && typeof item === 'object' && Array.isArray(item.updates)) {
                            return item.updates;
                        }
                        return [item];
                    });
                } else if (data?.updates) {
                    newUpdates = Array.isArray(data.updates) ? data.updates : [data.updates];
                } else {
                    newUpdates = [data];
                }

                const validNewUpdates = newUpdates.filter(u => u && (typeof u === 'string' || u.message || u.text));
                setFlashUpdates(prev => [...validNewUpdates, ...prev].slice(0, 10));
            });
        } catch (err: any) {
            console.error('❌ Failed to connect flash socket:', err);
        }
    }, []);

    /**
     * Disconnect socket
     */
    const disconnectSocket = useCallback(() => {
        socketService.disconnectSocket();
        setIsConnected(false);
        setCurrentRoomId(null);
    }, []);

    /**
     * Join a room (sends roomId and supportedTeamId)
     */
    const joinRoom = useCallback((roomId: string, supportedTeamId?: string) => {
        if (!socketService.isSocketConnected()) {
            console.error('❌ Not connected to socket');
            return;
        }

        console.log("supported team is---------->", supportedTeamId);

        // Store for auto-rejoin on reconnect
        lastRoomIdRef.current = roomId;
        lastSupportedTeamIdRef.current = supportedTeamId;

        setCurrentRoomId(roomId);
        socketService.joinRoom(roomId, supportedTeamId);
    }, []);

    /**
     * Leave room
     */
    const leaveRoom = useCallback((roomId: string) => {
        socketService.leaveRoom(roomId);
        console.log("leaving room ----->", roomId);

        lastRoomIdRef.current = null;
        lastSupportedTeamIdRef.current = undefined;
        setCurrentRoomId(null);
    }, []);

    /**
     * Send message
     */
    const sendMessage = useCallback((roomId: string, content: string, tempId: string, replyToId?: string, callback?: (response: any) => void) => {
        if (!content.trim()) return;
        socketService.sendMessage(roomId, content, tempId, replyToId, callback);
    }, []);

    /**
     * Vote on poll
     */
    const votePoll = useCallback((messageId: string, optionNumber: 1 | 2 | 3 | 4) => {
        socketService.votePoll(messageId, optionNumber);
    }, []);

    /**
     * Create poll
     */
    const createPoll = useCallback((payload: {
        roomId: string;
        question: string;
        option1: string;
        option2: string;
        option3?: string;
        option4?: string;
        replyToId?: string;
    }) => {
        socketService.createPoll(payload);
    }, []);

    /**
     * Create trivia
     */
    const createTrivia = useCallback((payload: {
        roomId: string;
        question: string;
        option1: string;
        option2: string;
        option3?: string;
        option4?: string;
        correctOption: number;
        replyToId?: string;
    }) => {
        socketService.createTrivia(payload);
    }, []);

    /**
     * Vote on trivia
     */
    const voteTrivia = useCallback((messageId: string, optionNumber: 1 | 2 | 3 | 4) => {
        socketService.voteTrivia(messageId, optionNumber);
    }, []);

    const sendSticker = useCallback((payload: { stickerId: string; roomId: string; replyToId?: string }, callback?: (response: any) => void) => {
        console.log("🔹 Payload:--------->", payload);
        socketService.sendSticker(payload, callback);
    }, []);

    const createMediaPost = useCallback((payload: {
        roomId: string;
        postType: 'REGULAR' | 'MEME';
        uploadKey?: string;
        mediaUrl?: string;
        contentType: string;
        caption?: string;
        replyToId?: string;
        mediaSource?: 'KEYBOARD_GIF';
    }, callback?: (response: any) => void) => {
        socketService.createMediaPost(payload, callback);
    }, []);

    const reactToMessage = useCallback((payload: { messageId: string; emoji: string; roomId: string }) => {
        socketService.reactToMessage(payload);
    }, []);

    const unreactFromMessage = useCallback((payload: { messageId: string; roomId: string }) => {
        socketService.unreactFromMessage(payload);
    }, []);

    /**
     * Register callback for new messages
     */
    const onNewMessage = useCallback((callback: (message: Message) => void) => {
        socketService.onNewMessage(callback);
    }, []);

    /**
     * Register callback for poll updates
     */
    const onPollUpdated = useCallback((callback: (pollData: PollData) => void) => {
        socketService.onPollUpdated(callback);
    }, []);

    /**
     * Register callback for trivia updates
     */
    const onTriviaUpdated = useCallback((callback: (data: any) => void) => {
        socketService.onTriviaUpdated(callback);
    }, []);

    const onReactionUpdated = useCallback((callback: (data: any) => void) => {
        socketService.onReactionUpdated(callback);
    }, []);

    /**
     * Register callback for team counts
     */
    const onTeamCounts = useCallback((callback: (counts: TeamCounts) => void) => {
        socketService.onTeamCounts(callback);
    }, []);

    /**
     * Register callback for match score updates
     */
    const onMatchScoreUpdate = useCallback((callback: (score: MatchScore) => void) => {
        socketService.onMatchScore(callback);
    }, []);

    /**
     * Register callback for score updates
     */
    const onScoreUpdated = useCallback((callback: (data: any) => void) => {
        socketService.onScoreUpdated(callback);
    }, []);
    const onFinalLeaderboard = useCallback((callback: (data: FinalLeaderboard) => void) => {
        socketService.onFinalLeaderboard(callback);
    }, []);
    const onDoublePointsHourStarted = useCallback((callback: (data: any) => void) => {
        socketService.onDoublePointsHourStarted(callback);
    }, []);
    const onDoublePointsHourEnded = useCallback((callback: (data: any) => void) => {
        socketService.onDoublePointsHourEnded(callback);
    }, []);
    const onFirstShoutEarned = useCallback((callback: (data: any) => void) => {
        socketService.onFirstShoutEarned(callback);
    }, []);

    /**
     * Register callback for room joined
     */
    const onRoomJoined = useCallback((callback: (data: any) => void) => {
        socketService.roomJoined(callback);
    }, []);

    /**
     * Register callback for error events
     */
    const onErrorEvent = useCallback((callback: (data: any) => void) => {
        socketService.errorEvent(callback);
    }, []);


    /**
     * Remove event listener
     */
    const offEvent = useCallback((event: string, callback?: (...args: any[]) => void) => {
        socketService.offEvent(event, callback);
    }, []);

    const onReconnect = useCallback((callback: (attempt: number) => void) => {
        socketService.onReconnect(callback);
    }, []);

    const offReconnect = useCallback((callback?: (attempt: number) => void) => {
        socketService.offReconnect(callback);
    }, []);

    /**
     * Cleanup on unmount
     */
    useEffect(() => {
        return () => {
            socketService.disconnectSocket();
        };
    }, []);

    const value: SocketContextType = {
        isConnected,
        currentRoomId,
        connectSocket,
        disconnectSocket,
        joinRoom,
        leaveRoom,
        sendMessage,
        votePoll,
        createPoll,
        createTrivia,
        voteTrivia,
        sendSticker,
        createMediaPost,
        reactToMessage,
        unreactFromMessage,
        onNewMessage,
        onPollUpdated,
        onTriviaUpdated,
        onReactionUpdated,
        onTeamCounts,
        onMatchScoreUpdate,
        onScoreUpdated,
        onFinalLeaderboard,
        onDoublePointsHourStarted,
        onDoublePointsHourEnded,
        onFirstShoutEarned,
        offEvent,
        onReconnect,
        offReconnect,
        onRoomJoined,
        onErrorEvent,
        flashUpdates,
        connectFlashSocket,
    };

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};

/**
 * Hook to use socket context
 */
export const useSocket = (): SocketContextType => {
    const context = useContext(SocketContext);

    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider');
    }

    return context;
};

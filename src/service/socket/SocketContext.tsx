import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import * as socketService from './socketService';
import { Message, TeamCounts, PollData, MatchScore, FinalLeaderboard } from './socketService';

interface SocketContextType {
    isConnected: boolean;
    currentRoomId: string | null;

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
        uploadKey: string;
        contentType: string;
        caption?: string;
        replyToId?: string;
    }) => void;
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
    onRoomJoined: (callback: (data: any) => void) => void;
    onErrorEvent: (callback: (data: any) => void) => void;
    offEvent: (event: string, callback?: (...args: any[]) => void) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
    children: ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
    const [isConnected, setIsConnected] = useState(false);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);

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


        setCurrentRoomId(roomId);
        socketService.joinRoom(roomId, supportedTeamId);
    }, []);

    /**
     * Leave room
     */
    const leaveRoom = useCallback((roomId: string) => {
        socketService.leaveRoom(roomId);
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
        uploadKey: string;
        contentType: string;
        caption?: string;
        replyToId?: string;
    }) => {
        socketService.createMediaPost(payload);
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
        offEvent,
        onRoomJoined,
        onErrorEvent,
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

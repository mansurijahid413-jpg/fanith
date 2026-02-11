import * as socketService from './socketService';
export { socketService };
export { SocketProvider, useSocket } from './SocketContext';
export type {
    Message,
    PollData,
    PollOption,
    TeamCounts,
    MatchScore,
    FinalLeaderboard
} from './socketService';

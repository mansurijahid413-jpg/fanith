import { baseApi } from '../baseApi';
import { ENDPOINTS } from '../../config';
import { WeeklyChallengeData } from '@/components/layout/profileCopmponent/WeeklyChallengeComponent';

export interface Sponsor {
    logoUrl?: string;
    name?: string;
    websiteUrl?: string;
    id?: string;
}

export interface RoomInfo {
    id: string;
    matchId: string;
    teamACount: number;
    teamBCount: number;
    teamAPoints?: number;
    teamBPoints?: number;
    participants: Participant[];
    chatEnabled: boolean;
    status: string;
    statusReason: string;
    homeTeam?: {
        id: string;
        name: string;
        shortName: string;
        logoUrl: string;
        score?: string;
        wickets?: number;
        colorCode?: string;
    };
    awayTeam?: {
        id: string;
        name: string;
        shortName: string;
        logoUrl: string;
        score?: string;
        wickets?: number;
        colorCode?: string;
        color?: string;
    };
    activeSponsor: Sponsor | null;
    finalLeaderboard?: {
        leaderboard: {
            rank: number;
            userId: string;
            username: string;
            profilePhoto?: string;
            points: number;
        }[];
        capturedAt: string;
    };
    activeDoublePointsHour?: {
        id: string;
        startTime: string;
        endTime: string;
        remainingMinutes: number;
        multiplier: number;
    };
    myParticipation?: {
        supportedTeamId: string;
        joinedAt: string;
    };
}

export interface Participant {
    userId: string;
    userName: string;
    team: 'teamA' | 'teamB';
    isActive: boolean;
}

export interface Message {
    id: string;
    userId: string;
    userName: string;
    userAvatar?: string;
    content: string;
    team: 'teamA' | 'teamB';
    supportedTeamId?: string;
    timestamp: string;
    type: 'text' | 'poll' | 'sticker' | 'trivia' | 'media_post';
    messageType?: 'text' | 'poll' | 'sticker' | 'trivia' | 'media_post';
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
    poll?: Poll;
    trivia?: Trivia;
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
    messageId?: any;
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
    messageId?: any;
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

export interface Sticker {
    id: string;
    imageUrl: string;
    name: string;
}

export interface PaginatedStickersResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        data: Sticker[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNext: boolean;
            hasPrevious: boolean;
        };
    };
    timestamp: string;
}

export interface StickerCategory {
    id: string;
    name: string;
}

export interface StickerCategoriesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: StickerCategory[];
    timestamp: string;
}

const gameRoomEndpoints = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get room info by matchId
        getRoomInfo: builder.query<RoomInfo, string>({
            query: (matchId) => ({
                url: ENDPOINTS.gameRoom.GET_ROOM_INFO(matchId),
                method: 'GET',
            }),
        }),

        // Join a room
        joinRoom: builder.mutation<{ success: boolean; message: string }, { roomId: string; supportedTeam: string }>({
            query: ({ roomId, supportedTeam }) => ({
                url: ENDPOINTS.gameRoom.JOIN_ROOM(roomId),
                method: 'POST',
                body: { supportedTeam },
            }),
            invalidatesTags: ['Matches'],
        }),

        // Get message history
        getMessages: builder.query<Message[], string>({
            query: (roomId) => ({
                url: ENDPOINTS.gameRoom.GET_MESSAGES(roomId),
                method: 'GET',
            }),
        }),

        // Get stickers
        getStickers: builder.query<Sticker[], string>({
            query: (roomId) => ({
                url: ENDPOINTS.gameRoom.GET_STICKERS(roomId),
                method: 'GET',
            }),
        }),

        // Get all polls
        getAllPolls: builder.query<{ data: Poll[]; meta: any }, { roomId: string; limit?: number; page?: number }>({
            query: ({ roomId, limit = 10, page = 1 }) => ({
                url: `${ENDPOINTS.gameRoom.ALL_POLLS(roomId)}?limit=${limit}&page=${page}`,
                method: 'GET',
            }),
        }),

        // Get all trivia
        getAllTrivia: builder.query<{ data: Trivia[]; meta: any }, { roomId: string; limit?: number; page?: number }>({
            query: ({ roomId, limit = 10, page = 1 }) => ({
                url: `${ENDPOINTS.gameRoom.ALL_TRIVIA(roomId)}?limit=${limit}&page=${page}`,
                method: 'GET',
            }),
        }),

        // Get old game room messages
        getOldGameRoomMessages: builder.query<
            Message[],
            { roomId: string; limit?: number; beforeId?: string; afterId?: string }
        >({
            query: ({ roomId, limit = 10, beforeId, afterId }) => {
                const params = new URLSearchParams();
                params.append('limit', String(limit));
                if (beforeId) {
                    params.append('beforeId', beforeId);
                }
                if (afterId) {
                    params.append('afterId', afterId);
                }
                return {
                    url: `${ENDPOINTS.gameRoom.OLD_GAME_ROOM_MESSAGES(roomId)}?${params.toString()}`,
                    method: 'GET',
                };
            },
        }),
        getGameRoomStickers: builder.query<PaginatedStickersResponse, { search?: string; categoryId?: string; page?: number; limit?: number } | void>({
            query: (params) => {
                const queryParams = new URLSearchParams();
                if (params) {
                    if (params.search) queryParams.append('search', params.search);
                    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
                    if (params.page) queryParams.append('page', String(params.page));
                    if (params.limit) queryParams.append('limit', String(params.limit));
                }
                const queryString = queryParams.toString();
                return {
                    url: queryString ? `${ENDPOINTS.gameRoom.GAME_ROOM_STICKERS}?${queryString}` : ENDPOINTS.gameRoom.GAME_ROOM_STICKERS,
                    method: 'GET',
                };
            },
        }),
        getStickerCategories: builder.query<StickerCategoriesResponse, void>({
            query: () => ({
                url: ENDPOINTS.gameRoom.STICKER_CATEGORIES,
                method: 'GET',
            }),
        }),
        getEventTags: builder.query<{ data: any[] }, { search?: string; limit?: number }>({
            query: ({ search, limit }) => {
                const params = new URLSearchParams();
                if (search) params.append('search', search);
                if (limit) params.append('limit', String(limit));
                const queryString = params.toString();
                return {
                    url: queryString ? `${ENDPOINTS.gameRoom.GET_TAGS}?${queryString}` : ENDPOINTS.gameRoom.GET_TAGS,
                    method: 'GET',
                };
            },
        }),
        getGameRoomLeaderboard: builder.query<{ data: any[] }, { roomId: string }>(
            {
                query: ({ roomId }) => ({
                    url: ENDPOINTS.user.GET_GAMEROOM_LEADERBOARD(roomId),
                    method: 'GET',
                }),
            }
        ),
        getOtherUserStreakInfo: builder.query<{ data: any[] }, { userId: string }>(
            {
                query: ({ userId }) => ({
                    url: ENDPOINTS.user.OTHER_USER_STREAK_INFO(userId),
                    method: 'GET',
                }),
            }
        ),
        getCategoryPointBreakdown: builder.query<{ data: any }, { userId: string, category: string }>(
            {
                query: ({ userId, category }) => ({
                    url: ENDPOINTS.user.CATOGERY_POINT_BREAKDOWN(category, userId),
                    method: 'GET',
                }),
            }
        ),
        getWeeklyChallenge: builder.query<{ data: WeeklyChallengeData }, { category: string }>(
            {
                query: ({ category }) => ({
                    url: ENDPOINTS.user.GET_WEEKLY_CHALLENGE(category),
                    method: 'GET',
                }),
            }
        ),
        setReminder: builder.mutation<{ success: boolean; message: string }, string>({
            query: (roomId) => ({
                url: ENDPOINTS.gameRoom.ROOM_REMINDER(roomId),
                method: 'POST',
            }),
        }),
        getMessageReactions: builder.query<{ data: any[] }, { messageId: string; page?: number; limit?: number }>({
            query: ({ messageId, page = 1, limit = 20 }) => ({
                url: `${ENDPOINTS.gameRoom.GET_MESSAGE_REACTIONS(messageId)}?page=${page}&limit=${limit}`,
                method: 'GET',
            }),
        }),
        getRoomCoupons: builder.query<any, string>({
            query: (roomId) => ({
                url: ENDPOINTS.gameRoom.GET_ROOM_COUPONS(roomId),
                method: 'GET',
            }),
        }),
    }),
});

export const {
    useGetRoomInfoQuery,
    useJoinRoomMutation,
    useGetMessagesQuery,
    useGetStickersQuery,
    useLazyGetRoomInfoQuery,
    useLazyGetMessagesQuery,
    useLazyGetStickersQuery,
    useLazyGetAllPollsQuery,
    useLazyGetAllTriviaQuery,
    useGetAllPollsQuery,
    useGetAllTriviaQuery,
    useLazyGetOldGameRoomMessagesQuery,
    useGetGameRoomStickersQuery,
    useGetStickerCategoriesQuery,
    useGetEventTagsQuery,
    useLazyGetEventTagsQuery,
    useGetGameRoomLeaderboardQuery,
    useGetOtherUserStreakInfoQuery,
    useGetCategoryPointBreakdownQuery,
    useGetWeeklyChallengeQuery,
    useSetReminderMutation,
    useGetMessageReactionsQuery,
    useLazyGetMessageReactionsQuery,
    useGetRoomCouponsQuery,
} = gameRoomEndpoints;

import { baseApi } from '../baseApi';
import { ENDPOINTS } from '../../config';
import { WeeklyChallengeData } from '@/components/layout/profileCopmponent/WeeklyChallengeComponent';
import type { RoomScorecardResponse } from '../types/scorecard.type';
import type { Sport } from '../types/match.type';
import type { RoomSquadResponse } from '../types/squad.type';

export interface Sponsor {
    logoUrl?: string;
    name?: string;
    websiteUrl?: string;
    id?: string;
}

export type MatchInfoState = 'UPCOMING' | 'LIVE' | 'DELAYED' | 'COMPLETED' | 'ABANDONED';

export interface RoomMatchInfo {
    matchTitle: string;
    series: string | null;
    venue: string | null;
    venueCity: string | null;
    startTime: string | null;
    state: MatchInfoState;
    statusText: string | null;
    toss: {
        wonTeamId: string;
        wonTeamName: string;
        wonTeamShortName: string;
        decision: 'batting' | 'bowling' | null;
        text: string;
    } | null;
    officials: {
        onFieldUmpires: string[];
        tvUmpire: string | null;
        matchReferee: string | null;
    } | null;
    weather: string | null;
}

export interface RoomInfo {
    id: string;
    matchId: string;
    sport?: Sport;
    leagueName?: string | null;
    seasonName?: string | null;
    venue?: string | null;
    startTime?: string | null;
    matchInfo?: RoomMatchInfo | null;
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
        overs?: string | number | null;
        colorCode?: string;
    };
    awayTeam?: {
        id: string;
        name: string;
        shortName: string;
        logoUrl: string;
        score?: string;
        wickets?: number;
        overs?: string | number | null;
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

interface RoomPaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface PaginatedStickersResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        data: Sticker[];
        meta: RoomPaginationMeta;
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

export interface RoomRankingUser {
    userId: string;
    rank: number;
    username: string;
    points: number;
    fullName?: string | null;
    profileImage?: string | null;
    currentBadgeImageUrl?: string | null;
    isCurrentUser?: boolean;
}

export type TribeFollowStatus = 'NONE' | 'FOLLOWING' | 'REQUESTED';

export interface RoomTribeUser extends RoomRankingUser {
    fullName: string | null;
    profileImage: string | null;
    followStatus: TribeFollowStatus;
    isFollowing: boolean;
    isCurrentUser: boolean;
}

interface RoomTribePage {
    data: RoomTribeUser[];
    meta: RoomPaginationMeta;
}

interface RoomLeaderboardResponse {
    data: RoomRankingUser[] | { topUsers: RoomRankingUser[]; currentUser?: RoomRankingUser | null };
}

interface RoomCoupon {
    rank: number;
    amount?: number | string | null;
    imageUrl?: string | null;
    brandImageUrl?: string | null;
    brandName: string;
}

export const gameRoomEndpoints = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get room info by matchId
        getRoomInfo: builder.query<RoomInfo, string>({
            query: (matchId) => ({
                url: ENDPOINTS.gameRoom.GET_ROOM_INFO(matchId),
                method: 'GET',
            }),
            transformResponse: (response: RoomInfo | { data: RoomInfo }) => 'data' in response ? response.data : response,
        }),

        getRoomScorecard: builder.query<RoomScorecardResponse, string>({
            query: roomId => ({ url: ENDPOINTS.gameRoom.GET_ROOM_SCORECARD(roomId), method: 'GET' }),
        }),

        getRoomSquad: builder.query<RoomSquadResponse, string>({
            query: roomId => ({ url: ENDPOINTS.gameRoom.GET_ROOM_SQUAD(roomId), method: 'GET' }),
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
        getGameRoomLeaderboard: builder.query<RoomLeaderboardResponse, { roomId: string }>(
            {
                query: ({ roomId }) => ({
                    url: ENDPOINTS.user.GET_GAMEROOM_LEADERBOARD(roomId),
                    method: 'GET',
                }),
            }
        ),
        getRoomTribe: builder.infiniteQuery<RoomTribePage, { roomId: string; teamId: string; visitId: string }, number>({
            keepUnusedDataFor: 0,
            infiniteQueryOptions: {
                initialPageParam: 1,
                getNextPageParam: ({ meta }) => meta.hasNext ? meta.page + 1 : undefined,
            },
            query: ({ queryArg: { roomId, teamId }, pageParam }) => ({
                url: ENDPOINTS.gameRoom.GET_ROOM_TRIBE(roomId, teamId),
                method: 'GET',
                params: { page: pageParam, limit: 20 },
            }),
            transformResponse: (response: { data: RoomTribePage }) => response.data,
        }),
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
        setReminder: builder.mutation<{ success: boolean; message: string; data?: { reminderEnabled: boolean } }, string>({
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
        getRoomCoupons: builder.query<{ data: RoomCoupon[] }, string>({
            query: (roomId) => ({
                url: ENDPOINTS.gameRoom.GET_ROOM_COUPONS(roomId),
                method: 'GET',
            }),
        }),
    }),
});

export const {
    useGetRoomInfoQuery,
    useLazyGetRoomScorecardQuery,
    useGetRoomSquadQuery,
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
    useGetRoomTribeInfiniteQuery,
    useGetOtherUserStreakInfoQuery,
    useGetCategoryPointBreakdownQuery,
    useGetWeeklyChallengeQuery,
    useSetReminderMutation,
    useGetMessageReactionsQuery,
    useLazyGetMessageReactionsQuery,
    useGetRoomCouponsQuery,
} = gameRoomEndpoints;

import { ENDPOINTS, LeaderboardPeriod } from '@/service/config';
import { baseApi } from '../baseApi';

export interface LeaderboardUser {
    userId: string;
    username: string;
    points: number;
    rank: number;
    profileImage?: string;
    currentBadgeImageUrl?: string;
    overallBadgeImageUrl?: string;
    isCurrentUser?: boolean;
}

export interface LeaderboardData {
    users: LeaderboardUser[];
    currentUserRank?: number;
    currentUser?: LeaderboardUser;
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    hasNext?: boolean;
    hasPrevious?: boolean;
}

export interface LeaderboardResponse {
    data: LeaderboardData;
}

export const pointsEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        getPointLeaderboard: builder.query<LeaderboardResponse, {
            period?: LeaderboardPeriod;
            page?: number;
            limit?: number;
        }>({
            query: (params) => ({
                url: ENDPOINTS.points.GET_POINT_LEADERBOARD,
                method: 'GET',
                params: params,
            }),
            providesTags: ['Leaderboard'],
        }),
        getNearMePointLeaderboard: builder.query<LeaderboardResponse, {
            period?: LeaderboardPeriod;
            window?: number;
        }>({
            query: (params) => ({
                url: ENDPOINTS.points.GET_NEAR_ME_POINT_LEADERBOARD,
                method: 'GET',
                params: params,
            }),
            providesTags: ['Leaderboard'],
        }),
    }),
});

export const {
    useGetPointLeaderboardQuery,
    useGetNearMePointLeaderboardQuery,
} = pointsEndpoints;

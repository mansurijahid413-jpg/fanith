import { ENDPOINTS, LeaderboardPeriod } from '@/service/config';
import { baseApi } from '../baseApi';

export const pointsEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        getPointLeaderboard: builder.query<any, { period?: LeaderboardPeriod }>({
            query: (params) => ({
                url: ENDPOINTS.points.GET_POINT_LEADERBOARD,
                method: 'GET',
                params: params,
            }),
            providesTags: ['Leaderboard'],
        }),
    }),
});

export const {
    useGetPointLeaderboardQuery,
} = pointsEndpoints;

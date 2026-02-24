import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';

export enum MatchStatusFilter {
    SCHEDULED = 'scheduled',
    ONGOING = 'ongoing',
    COMPLETED = 'completed',
}

export const matchEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        getLiveMatches: builder.query<any, void>({
            query: () => ({
                url: `${ENDPOINTS.matches.LIVE_MATCHES}`,
                method: 'GET',
            }),
            providesTags: ['Matches'],
        }),
        getUpcomingMatches: builder.query<any, string>({
            query: (id) => ({
                url: ENDPOINTS.matches.UPCOMING_MATCHES(id),
                method: 'GET',
            }),
            providesTags: ['Matches'],
        }),
        getTeamPediaStandings: builder.query<any, string | undefined>({
            query: (seasonId) => ({
                url: `${ENDPOINTS.matches.TEAM_PEDIA_STANDINGS(seasonId ?? '1730')}`,
                method: 'GET',
            }),
        }),
        getAllMatches: builder.query<any, { matchStatus?: MatchStatusFilter; page?: number; limit?: number, search?: string }>({
            query: (params) => ({
                url: `${ENDPOINTS.matches.ALL_MATCHES}`,
                method: 'GET',
                params
            }),
            providesTags: ['Matches'],
            serializeQueryArgs: ({ endpointName, queryArgs }) => {
                const { page, ...rest } = queryArgs;
                return `${endpointName}-${JSON.stringify(rest)}`;
            },
            merge: (currentCache, newItems, { arg }) => {
                if (arg.page && arg.page > 1) {
                    return [...(currentCache || []), ...(newItems || [])];
                }
                return newItems;
            },
            forceRefetch({ currentArg, previousArg }) {
                return currentArg !== previousArg;
            },
        }),
        getMatchById: builder.query<any, string>({
            query: (roomId) => ({
                url: ENDPOINTS.matches.GET_MATCH_BY_ID(roomId),
                method: 'GET',
            }),
            providesTags: ['Matches'],
        }),
    }),
});

export const { useGetLiveMatchesQuery, useGetUpcomingMatchesQuery, useGetTeamPediaStandingsQuery, useGetAllMatchesQuery, useGetMatchByIdQuery, useLazyGetMatchByIdQuery } = matchEndpoints;

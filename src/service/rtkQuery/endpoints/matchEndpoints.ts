import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';
import type { RoomList, RoomListItem } from '../types/match.type';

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
                url: `${ENDPOINTS.matches.TEAM_PEDIA_STANDINGS(seasonId ?? '')}`,
                method: 'GET',
            }),
        }),
        getAllMatches: builder.query<RoomList, { matchStatus?: MatchStatusFilter; page?: number; limit?: number, search?: string }>({
            query: (params) => ({
                url: `${ENDPOINTS.matches.ALL_MATCHES}`,
                method: 'GET',
                params
            }),
            transformResponse: (response: RoomListItem[] | RoomList): RoomList =>
                Array.isArray(response) ? { data: response } : response,
            providesTags: ['Matches'],
            serializeQueryArgs: ({ endpointName, queryArgs }) => {
                const { page, ...rest } = queryArgs;
                return `${endpointName}-${JSON.stringify(rest)}`;
            },
            merge: (currentCache, newItems, { arg }) => {
                if (arg.page && arg.page > 1) {
                    const roomsById = new Map(currentCache.data?.map(room => [String(room.id), room]));
                    for (const room of newItems.data) roomsById.set(String(room.id), room);
                    return { data: Array.from(roomsById.values()), meta: newItems.meta };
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

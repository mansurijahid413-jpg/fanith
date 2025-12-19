import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';

export const matchEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        getLiveMatches: builder.query<any, void>({
            query: () => ({
                url: `${ENDPOINTS.matches.LIVE_MATCHES}`,
                method: 'GET',
            }),
        }),
        getUpcomingMatches: builder.query<any, string>({
            query: (id) => ({
                url: ENDPOINTS.matches.UPCOMING_MATCHES(id),
                method: 'GET',
            }),
        }),
        getTeamPediaStandings: builder.query<any, void>({
            query: () => ({
                url: `${ENDPOINTS.matches.TEAM_PEDIA_STANDINGS}`,
                method: 'GET',
            }),
        }),
    }),
});

export const { useGetLiveMatchesQuery, useGetUpcomingMatchesQuery, useGetTeamPediaStandingsQuery } = matchEndpoints;

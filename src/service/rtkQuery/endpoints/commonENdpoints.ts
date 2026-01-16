import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';

export const commonEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        globalSearch: builder.query<any, string>({
            query: (query) => ({
                url: `${ENDPOINTS.common.GLOBAL_SEARCH}`,
                method: 'GET',
                params: {
                    query: query,
                },
            }),
        }),
        getPlayerDetail: builder.query<any, string>({
            query: (playerId) => ({
                url: `${ENDPOINTS.common.GET_PLAYER_DETAIL(playerId)}`,
                method: 'GET',
            }),
        }),
        searchPlayers: builder.query<any, { query: string; limit?: number; leagueId?: string }>({
            query: ({ query, limit = 10, leagueId }) => {
                const params = new URLSearchParams();
                params.append('query', query);
                params.append('limit', String(limit));
                if (leagueId) params.append('leagueId', leagueId);
                return {
                    url: `${ENDPOINTS.common.SEARCH_PLAYERS}?${params.toString()}`,
                    method: 'GET',
                };
            },
        }),
    }),
});

export const {
    useGlobalSearchQuery,
    useGetPlayerDetailQuery,
    useSearchPlayersQuery,
    useLazySearchPlayersQuery,
} = commonEndpoints;

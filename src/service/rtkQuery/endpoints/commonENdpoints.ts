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
    }),
});

export const {
    useGlobalSearchQuery,
    useGetPlayerDetailQuery,
} = commonEndpoints;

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
            providesTags: (result, error, playerId) => [
                { type: 'PlayerDetail', id: playerId },
                { type: 'PlayerDetail', id: result?.data?.id || result?.data?._id || result?.id || result?._id }
            ],
        }),
        getPlayerPosts: builder.query<any, { playerId: string; page?: number; limit?: number; beforeId?: string; postType?: string; feedType?: string; eventTag?: string }>({
            query: ({ playerId, page, limit, beforeId, postType, feedType, eventTag }) => ({
                url: ENDPOINTS.common.GET_PLAYER_POSTS(playerId),
                method: 'GET',
                params: { page, limit, beforeId, postType, feedType, eventTag },
            }),
        }),
        searchPlayers: builder.query<any, { query?: string; limit?: number; leagueId?: string; page?: number }>({
            query: ({ query, limit = 10, leagueId, page = 1 }) => ({
                url: `${ENDPOINTS.common.SEARCH_PLAYERS}`,
                method: 'GET',
                params: {
                    query,
                    limit,
                    leagueId: leagueId || undefined,
                    page,
                },
            }),
            serializeQueryArgs: ({ endpointName, queryArgs }) => {
                const { page, ...others } = queryArgs;
                return `${endpointName}-${JSON.stringify(others)}`;
            },
            merge: (currentCache, newItems) => {
                if (currentCache && newItems && Array.isArray(currentCache) && Array.isArray(newItems)) {
                    currentCache.push(...newItems);
                }
            },
            forceRefetch({ currentArg, previousArg }) {
                return currentArg?.page !== previousArg?.page || currentArg?.query !== previousArg?.query;
            },
        }),
        getTeamDetail: builder.query<any, string>({
            query: (teamId) => ({
                url: `${ENDPOINTS.common.GET_TEAM_DETAIL(teamId)}`,
                method: 'GET',
            }),
            providesTags: (result, error, teamId) => [
                { type: 'TeamDetail', id: teamId },
                { type: 'TeamDetail', id: result?.data?.id || result?.data?._id || result?.id || result?._id }
            ],
        }),
        getTeamPosts: builder.query<any, { teamId: string; page?: number; limit?: number; beforeId?: string; postType?: string; feedType?: string; eventTag?: string }>({
            query: ({ teamId, page, limit, beforeId, postType, feedType, eventTag }) => ({
                url: ENDPOINTS.common.GET_TEAM_POSTS(teamId),
                method: 'GET',
                params: { page, limit, beforeId, postType, feedType, eventTag },
            }),
        }),
        searchTeams: builder.query<any, { query: string; limit?: number; leagueId?: string; page?: number }>({
            query: ({ query, limit = 10, leagueId, page = 1 }) => {
                console.log('Fetching teams with:', { query, limit, leagueId, page });
                return {
                    url: `${ENDPOINTS.common.SEARCH_TEAMS}`,
                    method: 'GET',
                    params: {
                        query,
                        limit,
                        leagueId: leagueId || undefined,
                        page,
                    },
                };
            },
        }),
        followPlayer: builder.mutation<any, string>({
            query: (playerId) => ({
                url: ENDPOINTS.common.FOLLOW_ENTITY,
                method: 'POST',
                body: { type: 'PLAYER', entityId: playerId },
            }),
            invalidatesTags: (result, error, playerId) => [
                { type: 'PlayerDetail', id: playerId },
                { type: 'PlayerDetail', id: result?.data?.id || result?.data?._id || result?.id || result?._id }
            ],
        }),
        unfollowPlayer: builder.mutation<any, string>({
            query: (playerId) => ({
                url: ENDPOINTS.common.UNFOLLOW_ENTITY,
                method: 'DELETE',
                body: { type: 'PLAYER', entityId: playerId },
            }),
            invalidatesTags: (result, error, playerId) => [
                { type: 'PlayerDetail', id: playerId },
                { type: 'PlayerDetail', id: result?.data?.id || result?.data?._id || result?.id || result?._id }
            ],
        }),
        followTeam: builder.mutation<any, string>({
            query: (teamId) => ({
                url: ENDPOINTS.common.FOLLOW_ENTITY,
                method: 'POST',
                body: { type: 'TEAM', entityId: teamId },
            }),
            invalidatesTags: (result, error, teamId) => [
                { type: 'TeamDetail', id: teamId },
                { type: 'TeamDetail', id: result?.data?.id || result?.data?._id || result?.id || result?._id }
            ],
        }),
        unfollowTeam: builder.mutation<any, string>({
            query: (teamId) => ({
                url: ENDPOINTS.common.UNFOLLOW_ENTITY,
                method: 'DELETE',
                body: { type: 'TEAM', entityId: teamId },
            }),
            invalidatesTags: (result, error, teamId) => [
                { type: 'TeamDetail', id: teamId },
                { type: 'TeamDetail', id: result?.data?.id || result?.data?._id || result?.id || result?._id }
            ],
        }),
        followEntity: builder.mutation<any, { type: 'USER' | 'PLAYER' | 'TEAM'; entityId: string }>({
            query: (body) => {
                console.log('Following entity:', body);
                return {
                    url: ENDPOINTS.common.FOLLOW_ENTITY,
                    method: 'POST',
                    body,
                };
            },
        }),
        unfollowEntity: builder.mutation<any, { type: 'USER' | 'PLAYER' | 'TEAM'; entityId: string }>({
            query: (body) => ({
                url: ENDPOINTS.common.UNFOLLOW_ENTITY,
                method: 'DELETE',
                body,
            }),
        }),
        searchTagging: builder.query<any, { query: string }>({
            query: ({ query }) => ({
                url: ENDPOINTS.common.SEARCH_TAGGING,
                method: 'GET',
                params: {
                    query,
                    limit: 10,
                },
            }),
        }),
        getPlayerStates: builder.query<any, string>({
            query: (playerId) => ({
                url: ENDPOINTS.common.GET_PLAYERS_STATES(playerId),
                method: 'GET',
            }),
        }),
        getInternationalTeamsRanking: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.common.GET_INTERNATIONAL_TEAMS_RANKING,
                method: 'GET',
            }),
        }),
        getTermsAndConditions: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.common.TERMS_AND_CONDITIONS,
                method: 'GET',
            }),
        }),
        getPrivacyPolicy: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.common.PRIVACY_POLICY,
                method: 'GET',
            }),
        }),
        getTeamContributors: builder.query<any, { teamId: string; limit?: number; page?: number }>({
            query: ({ teamId, limit, page }) => ({
                url: ENDPOINTS.common.GET_TEAM_CONTRIBUTORS(teamId),
                method: 'GET',
                params: { limit, page },
            }),
        }),
        getTeamPostCounts: builder.query<any, string>({
            query: (teamId) => ({
                url: ENDPOINTS.common.GET_TEAM_POST_COUNTS(teamId),
                method: 'GET',
            }),
        }),
    }),
});

export const {
    useGlobalSearchQuery,
    useGetPlayerDetailQuery,
    useSearchPlayersQuery,
    useLazySearchPlayersQuery,
    useGetPlayerPostsQuery,
    useGetTeamDetailQuery,
    useSearchTeamsQuery,
    useLazySearchTeamsQuery,
    useGetTeamPostsQuery,
    useFollowPlayerMutation,
    useUnfollowPlayerMutation,
    useFollowTeamMutation,
    useUnfollowTeamMutation,
    useFollowEntityMutation,
    useUnfollowEntityMutation,
    useSearchTaggingQuery,
    useLazySearchTaggingQuery,
    useGetPlayerStatesQuery,
    useGetInternationalTeamsRankingQuery,
    useGetTermsAndConditionsQuery,
    useGetPrivacyPolicyQuery,
    useGetTeamContributorsQuery,
    useGetTeamPostCountsQuery,
} = commonEndpoints;

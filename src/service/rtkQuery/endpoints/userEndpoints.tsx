import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';

export const userEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        getOtherUserProfile: builder.query<any, string>({
            query: (id) => ({
                url: ENDPOINTS.user.GET_OTHER_USER_PROFILE(id),
                method: 'GET',
            }),
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        followUser: builder.mutation<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.user.FOLLOW_USER_UNFOLLOW_USER(userId),
                method: 'POST',
            }),
            invalidatesTags: (result, error, userId) => [{ type: 'User', id: userId }, { type: 'User', id: 'me' }],
        }),
        unfollowUser: builder.mutation<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.user.FOLLOW_USER_UNFOLLOW_USER(userId),
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, userId) => [{ type: 'User', id: userId }, { type: 'User', id: 'me' }],
        }),
        getFollowers: builder.query<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.user.GET_FOLLOWERS(userId),
                method: 'GET',
            }),
        }),
        getFollowing: builder.query<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.user.GET_FOLLOWING(userId),
                method: 'GET',
            }),
        }),
        getFollowRequests: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.user.GET_FOLLOW_REQUESTS,
                method: 'GET',
            }),
        }),
        acceptFollowRequest: builder.mutation<any, string>({
            query: (requestId) => ({
                url: ENDPOINTS.user.ACCEPT_FOLLOW_REQUEST(requestId),
                method: 'POST',
            }),
        }),
        rejectFollowRequest: builder.mutation<any, string>({
            query: (requestId) => ({
                url: ENDPOINTS.user.REJECT_FOLLOW_REQUEST(requestId),
                method: 'POST',
            }),
        }),
        cancelFollowRequest: builder.mutation<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.user.CANCEL_FOLLOW_REQUEST(userId),
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, userId) => [{ type: 'User', id: userId }],
        }),
        getAllConversations: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.chat.GET_ALL_CONVERSATIONS,
                method: 'GET',
            }),
        }),
        getConversationById: builder.query<any, string>({
            query: (conversationId) => ({
                url: ENDPOINTS.chat.GET_CONVERSATION_BY_ID(conversationId),
                method: 'GET',
            }),
        }),
        getDMMessages: builder.query<any, string>({
            query: (roomId) => ({
                url: ENDPOINTS.chat.GET_DM_MESSAGES(roomId),
                method: 'GET',
            }),
        }),
    }),
});

export const {
    useGetOtherUserProfileQuery,
    useFollowUserMutation,
    useUnfollowUserMutation,
    useGetFollowersQuery,
    useGetFollowingQuery,
    useGetFollowRequestsQuery,
    useAcceptFollowRequestMutation,
    useRejectFollowRequestMutation,
    useCancelFollowRequestMutation,
    useGetAllConversationsQuery,
    useGetConversationByIdQuery,
    useGetDMMessagesQuery
} = userEndpoints;

import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';
import type { Sport } from '../types/match.type';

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
                url: ENDPOINTS.common.FOLLOW_ENTITY,
                method: 'POST',
                body: { type: 'USER', entityId: userId },
            }),
            invalidatesTags: (result, error, userId) => [{ type: 'User', id: userId }],
        }),
        unfollowUser: builder.mutation<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.common.UNFOLLOW_ENTITY,
                method: 'DELETE',
                body: { type: 'USER', entityId: userId },
            }),
            invalidatesTags: (result, error, userId) => [{ type: 'User', id: userId }],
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
        getAllConversations: builder.query<any, { page?: number; limit?: number; search?: string }>({
            query: ({ page = 1, limit = 20, search = '' }) => ({
                url: ENDPOINTS.chat.GET_ALL_CONVERSATIONS,
                method: 'GET',
                params: {
                    page,
                    limit,
                    search,
                },
            }),
        }),
        getConversationById: builder.query<any, string>({
            query: (conversationId) => ({
                url: ENDPOINTS.chat.GET_CONVERSATION_BY_ID(conversationId),
                method: 'GET',
            }),
        }),
        getDMMessages: builder.query<any, { roomId: string; beforeId?: any; limit?: number }>({
            query: ({ roomId, beforeId, limit = 20 }) => ({
                url: ENDPOINTS.chat.GET_DM_MESSAGES(roomId),
                method: 'GET',
                params: { beforeId, limit }
            }),
        }),
        updateUserProfile: builder.mutation<any, { userId: string; body: any }>({
            query: ({ userId, body }) => ({
                url: ENDPOINTS.auth.UPDATE_USER(userId),
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (result, error, { userId }) => [{ type: 'User', id: userId }, { type: 'User', id: 'me' }],
        }),
        updateCoverPhoto: builder.mutation<any, { userId: string; formData: FormData }>({
            query: ({ userId, formData }) => ({
                url: ENDPOINTS.auth.UPDATE_COVER_PHOTO_OLD(userId),
                method: 'POST',
                body: formData,
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }),
            invalidatesTags: (result, error, { userId }) => [{ type: 'User', id: userId }, { type: 'User', id: 'me' }],
        }),
        getProfilePhotoPresignedUrl: builder.mutation<any, { userId: string; contentType: string; contentLength: number; originalName?: string }>({
            query: ({ userId, ...body }) => ({
                url: ENDPOINTS.auth.GET_PROFILE_PHOTO_PRESIGNED(userId),
                method: 'POST',
                body,
            }),
        }),
        confirmProfilePhoto: builder.mutation<any, { userId: string; uploadKey: string; contentType: string }>({
            query: ({ userId, ...body }) => ({
                url: ENDPOINTS.auth.CONFIRM_PROFILE_PHOTO(userId),
                method: 'POST',
                body,
            }),
            invalidatesTags: (result, error, { userId }) => [{ type: 'User', id: userId }, { type: 'User', id: 'me' }],
        }),
        getCoverPhotoPresignedUrl: builder.mutation<any, { userId: string; contentType: string; contentLength: number; originalName?: string }>({
            query: ({ userId, ...body }) => ({
                url: ENDPOINTS.auth.GET_COVER_PHOTO_PRESIGNED(userId),
                method: 'POST',
                body,
            }),
        }),
        confirmCoverPhoto: builder.mutation<any, { userId: string; uploadKey: string; contentType: string }>({
            query: ({ userId, ...body }) => ({
                url: ENDPOINTS.auth.CONFIRM_COVER_PHOTO(userId),
                method: 'POST',
                body,
            }),
            invalidatesTags: (result, error, { userId }) => [{ type: 'User', id: userId }, { type: 'User', id: 'me' }],
        }),
        sendContactOtp: builder.mutation<any, { contactValue: string; contactType: 'email' | 'phone' }>({
            query: (body) => ({
                url: ENDPOINTS.auth.SEND_CONTACT_OTP,
                method: 'POST',
                body,
            }),
        }),
        verifyContactOtp: builder.mutation<any, { contactValue: string; code: string; contactType: 'email' | 'phone' }>({
            query: (body) => ({
                url: ENDPOINTS.auth.VERIFY_CONTACT_OTP,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['User'],
        }),
        getAllFollowing: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.user.GET_ALL_FOLLOWING,
                method: 'GET',
            }),
        }),
        getUserBadges: builder.query<any, string>({
            query: (category) => ({
                url: ENDPOINTS.user.GET_USER_BADGES(category),
                method: 'GET',
            }),
        }),
        getLeaderboardByCategory: builder.query<any, string>({
            query: (category) => ({
                url: ENDPOINTS.user.GET_LEADERBOARD_BY_CATEGORY(category),
                method: 'GET',
            }),
        }),
        getOtherUserBadges: builder.query<any, { userId: string; category: string }>({
            query: ({ userId, category }) => ({
                url: ENDPOINTS.user.GET_OTHER_USER_BADGES(userId, category),
                method: 'GET',
            }),
        }),
        getStreakInfo: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.user.GET_STREAK_INFO,
                method: 'GET',
            }),
        }),
        recoverLostStreaks: builder.mutation<any, void>({
            query: () => ({
                url: ENDPOINTS.user.RECOVER_LOST_STREAKS,
                method: 'POST',
            }),
        }),
        recoverPostStreaks: builder.mutation<any, void>({
            query: () => ({
                url: ENDPOINTS.user.RECOVER_POST_STREAKS,
                method: 'POST',
            }),
        }),
        getPointsBreakdown: builder.query<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.user.GET_POINTS_BREAKDOWN(userId),
                method: 'GET',
            }),
        }),
        getTeamLeaderboard: builder.query<any, { sport: Sport; page?: number; limit?: number }>({
            query: ({ sport, page = 1, limit = 20 }) => ({
                url: ENDPOINTS.user.GET_TEAM_LEADERBOARD,
                method: 'GET',
                params: { page, limit, sport },
            }),
        }),
        getPlayerLeaderboard: builder.query<any, { page?: number; limit?: number } | void>({
            query: (params) => ({
                url: ENDPOINTS.user.GET_PLAYER_LEADERBOARD,
                method: 'GET',
                params: params ? { page: params.page, limit: params.limit } : undefined
            }),
        }),
        getPredictionsToday: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.user.GET_PREDICTIONS_TODAY,
                method: 'GET',
            }),
        }),
        getNotifications: builder.query<any, { page?: number; limit?: number; category?: 'MATCH_ALERT' | 'ENGAGEMENT' }>({
            query: ({ page = 1, limit = 20, category }) => {
                const params = new URLSearchParams();
                params.append('page', page.toString());
                params.append('limit', limit.toString());
                if (category) {
                    params.append('category', category);
                }
                return {
                    url: `${ENDPOINTS.user.GET_NOTIFICATION}?${params.toString()}`,
                    method: 'GET',
                };
            },
            providesTags: ['Notifications'],
        }),
        getUnreadCount: builder.query<any, void>({
            query: () => ({
                url: ENDPOINTS.user.UNREAD_COUNT,
                method: 'GET',
            }),
            providesTags: ['NotificationCount'],
        }),
        markAllAsRead: builder.mutation<any, void>({
            query: () => ({
                url: ENDPOINTS.user.MARK_ALL_READ,
                method: 'POST',
            }),
            invalidatesTags: ['Notifications', 'NotificationCount'],
        }),
        deleteDMMessage: builder.mutation<any, string>({
            query: (messageId) => ({
                url: ENDPOINTS.chat.DELETE_DM_MESSAGE(messageId),
                method: 'DELETE',
            }),
        }),
        deleteAccount: builder.mutation<any, void>({
            query: () => ({
                url: ENDPOINTS.auth.ME,
                method: 'DELETE',
            }),
        }),
        blockUser: builder.mutation<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.user.BLOCK_USER(userId),
                method: 'POST',
            }),
            invalidatesTags: (result, error, userId) => [{ type: 'User', id: userId }],
        }),
        unblockUser: builder.mutation<any, string>({
            query: (userId) => ({
                url: ENDPOINTS.user.UNBLOCK_USER(userId),
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, userId) => [{ type: 'User', id: userId }],
        }),
        updateNotificationPreferences: builder.mutation<any, { emailNotificationEnabled?: boolean; matchNotificationEnabled?: boolean; engagementNotificationEnabled?: boolean }>({
            query: (body) => ({
                url: ENDPOINTS.user.PATCH_NOTIFICATION_PREFERENCES,
                method: 'PATCH',
                body,
            }),
            async onQueryStarted(body, { dispatch, queryFulfilled }) {
                const patchResult1 = dispatch(
                    (baseApi.util as any).updateQueryData('getOtherUserProfile', 'me', (draft: any) => {
                        Object.assign(draft, body);
                    })
                );
                const patchResult2 = dispatch(
                    (baseApi.util as any).updateQueryData('getUser', undefined, (draft: any) => {
                        if (draft?.data) {
                            Object.assign(draft.data, body);
                        } else {
                            Object.assign(draft, body);
                        }
                    })
                );
                // Also update the AuthManager state for real-time reflect in Redux
                dispatch({ type: 'auth/updateUser', payload: body });

                try {
                    await queryFulfilled;
                } catch {
                    patchResult1.undo();
                    patchResult2.undo();
                    // We might need a way to undo Redux update if needed, but usually updateUser will be overwritten by next fetch
                }
            },
        }),
        getMyRewards: builder.query<any, { page?: number; limit?: number } | void>({
            query: (params) => ({
                url: ENDPOINTS.user.ME_REWARDS,
                method: 'GET',
                params: params ? { page: params.page ?? 1, limit: params.limit ?? 20 } : undefined,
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
    useGetDMMessagesQuery,
    useLazyGetDMMessagesQuery,
    useUpdateUserProfileMutation,
    useUpdateCoverPhotoMutation,
    useGetProfilePhotoPresignedUrlMutation,
    useConfirmProfilePhotoMutation,
    useGetCoverPhotoPresignedUrlMutation,
    useConfirmCoverPhotoMutation,
    useSendContactOtpMutation,
    useVerifyContactOtpMutation,
    useGetAllFollowingQuery,
    useGetUserBadgesQuery,
    useGetOtherUserBadgesQuery,
    useGetLeaderboardByCategoryQuery,
    useGetStreakInfoQuery,
    useRecoverLostStreaksMutation,
    useRecoverPostStreaksMutation,
    useGetPointsBreakdownQuery,
    useGetTeamLeaderboardQuery,
    useLazyGetTeamLeaderboardQuery,
    useGetPlayerLeaderboardQuery,
    useLazyGetPlayerLeaderboardQuery,
    useGetNotificationsQuery,
    useGetUnreadCountQuery,
    useGetPredictionsTodayQuery,
    useMarkAllAsReadMutation,
    useLazyGetAllConversationsQuery,
    useDeleteDMMessageMutation,
    useDeleteAccountMutation,
    useBlockUserMutation,
    useUnblockUserMutation,
    useUpdateNotificationPreferencesMutation,
    useGetMyRewardsQuery,
} = userEndpoints;


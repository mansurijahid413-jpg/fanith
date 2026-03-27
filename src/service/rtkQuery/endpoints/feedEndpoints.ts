import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';
import { FlagReason } from '@Interface/feed.type';


export const feedEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        getPresignedUrl: builder.mutation<any, { contentType: string; contentLength: number; originalName?: string }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.GET_AND_UPDATE_PRESIGNED_URL,
                method: 'POST',
                body,
            }),
        }),
        createPost: builder.mutation<any, {
            uploadKey?: string;
            mediaUrl?: string;
            postType: 'REGULAR' | 'MEME' | 'STATS' | 'NEWS' | 'ANALYSIS';
            caption?: string;
            contentType: string;
            statValue?: number;
        }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.UPLOAD_POST_AND_MEME,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Posts', 'User', 'Leaderboard'],
        }),
        createTextPost: builder.mutation<any, {
            postType: 'REGULAR' | 'MEME' | 'STATS' | 'NEWS' | 'ANALYSIS';
            caption?: string;
            statValue?: number;
        }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.UPLOAD_POST_AND_MEME_WITHOUT_IMAGE,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Posts', 'User', 'Leaderboard'],
        }),
        getFeed: builder.query<any, {
            postType?: 'REGULAR' | 'MEME' | 'POLL' | string;
            feedType?: 'TRENDING' | string;
            beforeId?: string;
            eventTag?: string;
        }>({
            query: (params) => ({
                url: ENDPOINTS.feedUpload.GET_FEED,
                method: 'GET',
                params,
            }),
            serializeQueryArgs: ({ endpointName, queryArgs }) => {
                const { beforeId, ...rest } = queryArgs;
                return `${endpointName}-${JSON.stringify(rest)}`;
            },
            merge: (currentCache, newItems, { arg }) => {
                if (arg.beforeId) {
                    return {
                        ...newItems,
                        data: [...(currentCache.data || []), ...(newItems.data || [])],
                    };
                }
                return newItems;
            },
            forceRefetch({ currentArg, previousArg }) {
                return currentArg !== previousArg;
            },
            providesTags: (result) =>
                result?.data
                    ? [
                        ...result.data.map(({ id }: { id: string }) => ({ type: 'Posts' as const, id })),
                        { type: 'Posts', id: 'LIST' },
                    ]
                    : [{ type: 'Posts', id: 'LIST' }],
        }),
        likePost: builder.mutation<any, string>({
            query: (postId) => ({
                url: ENDPOINTS.feedUpload.LIKE_POST(postId),
                method: 'POST',
            }),
            invalidatesTags: ['User', 'Leaderboard'],
        }),
        unlikePost: builder.mutation<any, string>({
            query: (postId) => ({
                url: ENDPOINTS.feedUpload.LIKE_POST(postId),
                method: 'DELETE',
            }),
            invalidatesTags: ['User', 'Leaderboard'],
        }),
        commentPost: builder.mutation<any, { postId: string; content: string; parentCommentId?: string }>({
            query: ({ postId, content, parentCommentId }) => ({
                url: ENDPOINTS.feedUpload.COMMENT_POST(postId),
                method: 'POST',
                body: { content, parentCommentId },
            }),
            invalidatesTags: (result, error, { postId }) => [
                { type: 'Posts', id: postId },
                { type: 'Comments', id: `LIST_${postId}` },
                'User',
                'Leaderboard'
            ],
        }),
        getComments: builder.query<any, { postId: string; limit?: number; beforeId?: string }>({
            query: ({ postId, ...params }) => ({
                url: ENDPOINTS.feedUpload.GET_COMMENTS(postId),
                method: 'GET',
                params,
            }),
            providesTags: (result, error, { postId }) => [
                { type: 'Comments', id: `LIST_${postId}` }
            ],
        }),
        getCommentReplies: builder.query<any, { commentId: string; beforeId?: string }>({
            query: ({ commentId, ...params }) => ({
                url: ENDPOINTS.feedUpload.GET_COMMENT_REPLIES(commentId),
                method: 'GET',
                params,
            }),
        }),
        viewPost: builder.mutation<any, { postIds: string[] }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.VIEW_POST,
                method: 'POST',
                body,
            }),
        }),
        deletePost: builder.mutation<any, string>({
            query: (postId) => ({
                url: ENDPOINTS.feedUpload.DELETE_POST(postId),
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'Posts', id: 'LIST' }],
        }),
        getUserPosts: builder.query<any, { authorId?: string; postType?: string; feedType?: string; beforeId?: string; hasMentions?: boolean; eventTag?: string }>({
            query: ({ authorId, postType, feedType, beforeId, hasMentions, eventTag }) => ({
                url: ENDPOINTS.feedUpload.GET_USER_POSTS,
                method: 'GET',
                params: { authorId, postType, feedType, beforeId, hasMentions, eventTag },
            }),
        }),
        flagPost: builder.mutation<any, { postId: string; reason: FlagReason; details?: string }>({
            query: ({ postId, ...body }) => ({
                url: ENDPOINTS.feedUpload.FLAG_POST(postId),
                method: 'POST',
                body,
            }),
            invalidatesTags: (result, error, { postId }) => [{ type: 'Posts', id: postId }],
        }),
        votePoll: builder.mutation<any, { postId: string; optionNumber: 1 | 2 | 3 | 4 }>({
            query: ({ postId, optionNumber }) => ({
                url: ENDPOINTS.feedUpload.VOTE_POLL(postId),
                method: 'POST',
                body: { optionNumber },
            }),
            invalidatesTags: (result, error, { postId }) => [{ type: 'Posts', id: postId }, 'User', 'Leaderboard'],
        }),
        createPoll: builder.mutation<any, {
            question: string;
            options: string[];
            durationSeconds: number;
        }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.CREATE_POLL,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Posts', 'User', 'Leaderboard'],
        }),
        createTrivia: builder.mutation<any, {
            question: string;
            options: string[];
            correctOption: number;
            durationSeconds: number;
        }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.CREATE_TRIVIA,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Posts', 'User', 'Leaderboard'],
        }),
        voteTrivia: builder.mutation<any, { postId: string; optionNumber: 1 | 2 | 3 | 4 }>({
            query: ({ postId, optionNumber }) => ({
                url: ENDPOINTS.feedUpload.VOTE_TRIVIA(postId),
                method: 'POST',
                body: { optionNumber },
            }),
            invalidatesTags: (result, error, { postId }) => [{ type: 'Posts', id: postId }, 'User', 'Leaderboard'],
        }),
        getPostById: builder.query<any, string>({
            query: (postId) => ({
                url: `posts/${postId}`,
                method: 'GET',
            }),
            providesTags: (result, error, postId) => [{ type: 'Posts', id: postId }],
        }),
        updatePost: builder.mutation<any, { postId: string; caption: string }>({
            query: ({ postId, caption }) => ({
                url: ENDPOINTS.feedUpload.DELETE_POST(postId),
                method: 'PUT',
                body: { caption },
            }),
            invalidatesTags: (result, error, { postId }) => [{ type: 'Posts', id: postId }, { type: 'Posts', id: 'LIST' }],
        }),
        sharePost: builder.mutation<any, string>({
            query: (postId) => ({
                url: ENDPOINTS.feedUpload.SHARE_POST(postId),
                method: 'POST',
            }),
            invalidatesTags: (result, error, postId) => [{ type: 'Posts', id: postId }, 'User', 'Leaderboard'],
        }),
        getCommentPresignedUrl: builder.mutation<any, { postId: string; contentType: string; contentLength: number; originalName?: string }>({
            query: ({ postId, ...body }) => ({
                url: ENDPOINTS.feedUpload.COMMENT_UPLOAD_PRESIGNED_URL(postId),
                method: 'POST',
                body,
            }),
        }),
        uploadCommentMedia: builder.mutation<any, { postId: string; uploadKey: string; contentType: string; content?: string; parentCommentId?: string }>({
            query: ({ postId, ...body }) => ({
                url: ENDPOINTS.feedUpload.COMMENT_UPLOAD_CONFIRM(postId),
                method: 'POST',
                body,
            }),
            invalidatesTags: (result, error, { postId }) => [
                { type: 'Posts', id: postId },
                { type: 'Comments', id: `LIST_${postId}` },
                'User',
                'Leaderboard'
            ],
        }),
        updateComment: builder.mutation<any, { commentId: string; content: string; postId: string }>({
            query: ({ commentId, content }) => ({
                url: ENDPOINTS.feedUpload.UPDATE_COMMENT(commentId),
                method: 'PATCH',
                body: { content },
            }),
            invalidatesTags: (result, error, { postId }) => [
                { type: 'Comments', id: `LIST_${postId}` }
            ],
        }),
        deleteComment: builder.mutation<any, { commentId: string; postId: string }>({
            query: ({ commentId }) => ({
                url: ENDPOINTS.feedUpload.DELETE_COMMENT(commentId),
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, { postId }) => [
                { type: 'Comments', id: `LIST_${postId}` }
            ],
        }),
        getEventTags: builder.query<any, { search?: string; page?: number; limit?: number }>({
            query: (params) => ({
                url: 'posts/event-tags/search',
                method: 'GET',
                params,
            }),
        }),
        likeComment: builder.mutation<any, { commentId: string; postId: string }>({
            query: ({ commentId }) => ({
                url: ENDPOINTS.feedUpload.LIKE_COMMENT(commentId),
                method: 'POST',
            }),
            invalidatesTags: (result, error, { postId }) => [
                { type: 'Comments', id: `LIST_${postId}` }
            ],
        }),
        unlikeComment: builder.mutation<any, { commentId: string; postId: string }>({
            query: ({ commentId }) => ({
                url: ENDPOINTS.feedUpload.LIKE_COMMENT(commentId),
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, { postId }) => [
                { type: 'Comments', id: `LIST_${postId}` }
            ],
        }),
        getPostLikes: builder.query<any, { postId: string; page?: number; limit?: number }>({
            query: ({ postId, ...params }) => ({
                url: ENDPOINTS.feedUpload.GET_POST_LIKES(postId),
                method: 'GET',
                params,
            }),
        }),
    }),
});

export const {
    useGetPresignedUrlMutation,
    useCreatePostMutation,
    useCreateTextPostMutation,
    useGetFeedQuery,
    useLikePostMutation,
    useUnlikePostMutation,
    useCommentPostMutation,
    useGetCommentsQuery,
    useGetCommentRepliesQuery,
    useLazyGetCommentRepliesQuery,
    useViewPostMutation,
    useDeletePostMutation,
    useUpdatePostMutation,
    useGetUserPostsQuery,
    useFlagPostMutation,
    useVotePollMutation,
    useCreatePollMutation,
    useCreateTriviaMutation,
    useVoteTriviaMutation,
    useGetPostByIdQuery,
    useLazyGetPostByIdQuery,
    useSharePostMutation,
    useGetCommentPresignedUrlMutation,
    useUploadCommentMediaMutation,
    useUpdateCommentMutation,
    useDeleteCommentMutation,
    useGetEventTagsQuery,
    useLikeCommentMutation,
    useUnlikeCommentMutation,
    useGetPostLikesQuery,
} = feedEndpoints;

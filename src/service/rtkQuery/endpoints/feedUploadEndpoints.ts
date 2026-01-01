import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';

export const feedUploadEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        getPresignedUrl: builder.mutation<any, { contentType: string; contentLength: number; originalName?: string }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.GET_AND_UPDATE_PRESIGNED_URL,
                method: 'POST',
                body,
            }),
        }),
        createPost: builder.mutation<any, {
            uploadKey: string;
            postType: 'REGULAR' | 'MEME';
            caption?: string;
            contentType: string;
        }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.UPLOAD_POST_AND_MEME,
                method: 'POST',
                body,
            }),
        }),
        createTextPost: builder.mutation<any, {
            postType: 'REGULAR' | 'MEME';
            caption?: string;
        }>({
            query: (body) => ({
                url: ENDPOINTS.feedUpload.UPLOAD_POST_AND_MEME_WITHOUT_IMAGE,
                method: 'POST',
                body,
            }),
        }),
        getFeed: builder.query<any, {
            postType?: 'REGULAR' | 'MEME' | 'POLL' | string;
            beforeId?: string;
        }>({
            query: (params) => ({
                url: ENDPOINTS.feedUpload.GET_FEED,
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
} = feedUploadEndpoints;

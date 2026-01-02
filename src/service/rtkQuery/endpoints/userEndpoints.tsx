import { ENDPOINTS } from '@/service/config';
import { baseApi } from '../baseApi';

export const userEndpoints = baseApi.injectEndpoints({
    endpoints: builder => ({
        getOtherUserProfile: builder.query<any, string>({
            query: (id) => ({
                url: ENDPOINTS.user.GET_OTHER_USER_PROFILE(id),
                method: 'GET',
            }),
        }),
    }),
});

export const { useGetOtherUserProfileQuery } = userEndpoints;

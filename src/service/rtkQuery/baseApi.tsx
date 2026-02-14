import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BASE_URL } from '../config';
import { getAsyncStorage } from '../../utils/helper.utils';
import { ASYNC_KEYS } from '../../utils/content.utils';


export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: async (args, api, extraOptions) => {
    const baseQuery = fetchBaseQuery({
      baseUrl: BASE_URL,

      prepareHeaders: async headers => {
        const token = await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);

        if (token) {
          headers.set('authorization', `Bearer ${token}`);
        }
        return headers;
      },
    });

    const result: any = await baseQuery(args, api, extraOptions);
    console.log('API ENDPOINTS: ', result?.meta?.request?.url);

    return result;
  },

  endpoints: () => ({}),
  refetchOnMountOrArgChange: true,
  tagTypes: [
    'Posts',
    'Comments',
    'User',
    'PlayerDetail',
    'TeamDetail',
    'Notifications',
    'NotificationCount',
    'Leaderboard',
    'Matches',
  ],
});

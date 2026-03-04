import { baseApi } from '../baseApi';

export const affiliateEndpoints = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        trackAffiliateImpression: builder.mutation<any, { productId: string }>({
            query: ({ productId }) => ({
                url: 'affiliate/impressions',
                method: 'POST',
                body: { productId },
            }),
        }),

        trackAffiliateClick: builder.mutation<
            {
                id: number;
                handle: string;
                title?: string;
                body_html?: string;
                created_at?: string;
                image?: { id: number; src: string; width: number; height: number };
                images?: Array<{ src: string }>;
                redirectUrl?: string;
                url?: string;
            },
            string
        >({
            query: (productId) => ({
                url: `affiliate/click/${productId}`,
                method: 'GET',
                redirect: 'follow',
            }),
        }),
    }),
    overrideExisting: false,
});

export const {
    useTrackAffiliateImpressionMutation,
    useTrackAffiliateClickMutation,
} = affiliateEndpoints;
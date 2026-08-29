import { ENDPOINTS } from '@/service/config';
import type {
  ApiSuccessResponse,
  ChallengeLeaderboard,
  ChallengeLeaderboardArgs,
  ChallengePredictionSet,
  MatchPredictionChallenge,
  MatchPredictionResultSet,
  PendingPredictionSet,
  PredictionSubmissionReceipt,
  SubmitMatchPredictionArgs,
  UpcomingPredictionSet,
} from '../types/matchPrediction.type';
import { baseApi } from '../baseApi';

export const matchPredictionEndpoints = baseApi.injectEndpoints({
  endpoints: builder => ({
    getUpcomingMatchPredictions: builder.query<
      ApiSuccessResponse<UpcomingPredictionSet[]>,
      void
    >({
      query: () => ({
        url: ENDPOINTS.matchPredictions.UPCOMING,
        method: 'GET',
      }),
      providesTags: [{ type: 'MatchPredictions', id: 'UPCOMING' }],
    }),
    getMatchPredictionResults: builder.query<
      ApiSuccessResponse<MatchPredictionResultSet[]>,
      void
    >({
      query: () => ({
        url: ENDPOINTS.matchPredictions.RESULTS,
        method: 'GET',
      }),
      providesTags: [{ type: 'MatchPredictions', id: 'RESULTS' }],
    }),
    getPendingMatchPredictions: builder.query<
      ApiSuccessResponse<PendingPredictionSet[]>,
      void
    >({
      query: () => ({
        url: ENDPOINTS.matchPredictions.PENDING,
        method: 'GET',
      }),
      providesTags: [{ type: 'MatchPredictions', id: 'PENDING' }],
    }),
    submitMatchPrediction: builder.mutation<
      ApiSuccessResponse<PredictionSubmissionReceipt>,
      SubmitMatchPredictionArgs
    >({
      query: ({ setId, answers, challengeCode }) => ({
        url: ENDPOINTS.matchPredictions.SUBMIT(setId),
        method: 'POST',
        body: { answers, ...(challengeCode ? { challengeCode } : {}) },
      }),
      invalidatesTags: [
        { type: 'MatchPredictions', id: 'UPCOMING' },
        { type: 'MatchPredictions', id: 'PENDING' },
      ],
    }),
    createMatchPredictionChallenge: builder.mutation<
      ApiSuccessResponse<MatchPredictionChallenge>,
      string
    >({
      query: setId => ({
        url: ENDPOINTS.matchPredictions.CREATE_CHALLENGE(setId),
        method: 'POST',
      }),
    }),
    getChallengeMatchPrediction: builder.query<
      ApiSuccessResponse<ChallengePredictionSet>,
      string
    >({
      query: challengeCode => ({
        url: ENDPOINTS.matchPredictions.CHALLENGE_TARGET(challengeCode),
        method: 'GET',
      }),
    }),
    getChallengeLeaderboard: builder.query<
      ApiSuccessResponse<ChallengeLeaderboard>,
      ChallengeLeaderboardArgs
    >({
      query: ({ challengeCode, page, limit }) => ({
        url: ENDPOINTS.matchPredictions.CHALLENGE_LEADERBOARD(challengeCode),
        method: 'GET',
        params: { page, limit },
      }),
    }),
  }),
});

export const {
  useGetMatchPredictionResultsQuery,
  useGetPendingMatchPredictionsQuery,
  useGetUpcomingMatchPredictionsQuery,
  useSubmitMatchPredictionMutation,
  useCreateMatchPredictionChallengeMutation,
  useGetChallengeMatchPredictionQuery,
  useGetChallengeLeaderboardQuery,
} = matchPredictionEndpoints;

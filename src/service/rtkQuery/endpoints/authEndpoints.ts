import { ENDPOINTS } from '../../config';
import { baseApi } from '../baseApi';
import type {
  AuthResponse,
  AuthSession,
  GuestSignInRequest,
  MobileOtpTiming,
  ProviderSignInRequest,
  RegisterRequest,
  SendMobileOtpRequest,
  VerifyMobileOtpRequest,
  VerifyOtpRequest,
} from '../types/auth.type';

export const authEndpoints = baseApi.injectEndpoints({
  endpoints: builder => ({
    sendMobileOtp: builder.mutation<AuthResponse<MobileOtpTiming>, SendMobileOtpRequest>({
      query: body => ({ url: ENDPOINTS.auth.SEND_MOBILE_OTP, method: 'POST', body }),
    }),
    verifyMobileOtp: builder.mutation<AuthResponse<AuthSession>, VerifyMobileOtpRequest>({
      query: body => ({ url: ENDPOINTS.auth.VERIFY_MOBILE_OTP, method: 'POST', body }),
    }),
    register: builder.mutation<any, RegisterRequest>({
      query: userData => ({
        url: ENDPOINTS.auth.REGISTER,
        method: 'POST',
        body: userData,
      }),
    }),
    verifyOtp: builder.mutation<any, VerifyOtpRequest>({
      query: userData => ({
        url: ENDPOINTS.auth.VERIFY_OTP,
        method: 'POST',
        body: userData,
      }),
    }),
    setPassword: builder.mutation<any, any>({
      query: userData => ({
        url: ENDPOINTS.auth.CONFIRM_PASSWORD,
        method: 'POST',
        body: userData,
      }),
    }),
    login: builder.mutation<any, any>({
      query: userData => ({
        url: ENDPOINTS.auth.LOGIN,
        method: 'POST',
        body: userData,
      }),
    }),
    sendLoginOtp: builder.mutation<any, { identifier: string }>({
      query: body => ({
        url: ENDPOINTS.auth.SEND_LOGIN_OTP,
        method: 'POST',
        body,
      }),
    }),
    verifyLoginOtp: builder.mutation<any, { identifier: string; code: string }>({
      query: body => ({
        url: ENDPOINTS.auth.VERIFY_LOGIN_OTP,
        method: 'POST',
        body,
      }),
    }),
    profileUpdate: builder.mutation<any, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: ENDPOINTS.auth.UPDATE_PROFILE_PHOTO(id),
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    }),
    forgotPassword: builder.mutation<any, any>({
      query: userData => ({
        url: ENDPOINTS.auth.FORGOT_PASSWORD,
        method: 'POST',
        body: userData,
      }),
    }),
    forgotUsername: builder.mutation<any, any>({
      query: userData => ({
        url: ENDPOINTS.auth.FORGOT_USERNAME,
        method: 'POST',
        body: userData,
      }),
    }),
    verifyUsernameOtp: builder.mutation<any, VerifyOtpRequest>({
      query: userData => ({
        url: ENDPOINTS.auth.VERIFY_USERNAME,
        method: 'POST',
        body: userData,
      }),
    }),
    verifyPasswordOtp: builder.mutation<any, VerifyOtpRequest>({
      query: userData => ({
        url: ENDPOINTS.auth.VERIFY_PASSWORD,
        method: 'POST',
        body: userData,
      }),
    }),
    resetPassword: builder.mutation<any, any>({
      query: userData => ({
        url: ENDPOINTS.auth.RESET_PASSWORD,
        method: 'POST',
        body: userData,
      }),
    }),
    guestOnboarding: builder.mutation<AuthResponse<AuthSession>, GuestSignInRequest>({
      query: userData => ({
        url: ENDPOINTS.auth.GUEST_ONBOARDING,
        method: 'POST',
        body: userData,
        timeout: 10000,
      }),
    }),
    googleSignIn: builder.mutation<AuthResponse<AuthSession>, ProviderSignInRequest>({
      query: userData => ({
        url: ENDPOINTS.auth.GOOGLE_SIGNIN,
        method: 'POST',
        body: userData,
      }),
    }),
    appleSignIn: builder.mutation<AuthResponse<AuthSession>, ProviderSignInRequest>({
      query: userData => ({
        url: ENDPOINTS.auth.APPLE_SIGNIN,
        method: 'POST',
        body: userData,
      }),
    }),
    getTeamData: builder.query<any, any>({
      query: () => ({
        url: ENDPOINTS.auth.GET_TEAMS,
        method: 'GET',
      }),
    }),
    getUser: builder.query<any, any>({
      query: () => ({
        url: ENDPOINTS.auth.ME,
        method: 'GET',
      }),
      providesTags: ['User'],
    }),
    selectTeam: builder.mutation<any, { id: string; teamIds: string[] }>({
      query: ({ id, teamIds }) => ({
        url: ENDPOINTS.auth.SELECT_TEAM(id),
        method: 'PUT',
        body: { teamIds },
      }),
    }),
    skipStep: builder.mutation<any, any>({
      query: step => ({
        url: ENDPOINTS.auth.SKIP_STEP,
        method: 'POST',
        body: { step },
      }),
    }),
    getSelectedTeam: builder.query<any, any>({
      query: (id: string) => ({
        url: ENDPOINTS.auth.GET_SELECTED_TEAM(id),
        method: 'GET',
      }),
    }),
    selectPlayers: builder.mutation<any, { id: string; playerIds: string[] }>({
      query: ({ id, playerIds }) => ({
        url: ENDPOINTS.auth.SELECT_PLAYERS(id),
        method: 'PUT',
        body: { playerIds },
      }),
    }),
    getSelectedPlayers: builder.query<any, string>({
      query: (id: string) => ({
        url: ENDPOINTS.auth.GET_SELECTED_PLAYERS(id),
        method: 'GET',
      }),
    }),
    getLeagues: builder.query<any, { type: string } | any | void>({
      query: (params) => ({
        url: ENDPOINTS.auth.GET_LEAGUES,
        method: 'GET',
        params: {
          type: params?.type,
        },
      }),
    }),
    getLeagueTeams: builder.query<any, string>({
      query: (leagueId: string) => ({
        url: ENDPOINTS.auth.GET_LEAGUE_TEAMS(leagueId),
        method: 'GET',
      }),
    }),
    getInternationalTeams: builder.query<any, any>({
      query: () => ({
        url: ENDPOINTS.auth.GET_INTERNATIONAL_TEAMS,
        method: 'GET',
      }),
    }),
    getPhaseRankings: builder.query<any, string>({
      query: (leagueId: string) => ({
        url: ENDPOINTS.auth.GET_PHASE_RANKINGS(leagueId),
        method: 'GET',
      }),
    }),
    changePassword: builder.mutation<any, any>({
      query: (body) => ({
        url: ENDPOINTS.auth.CHANGE_PASSWORD,
        method: 'POST',
        body,
      }),
    }),
    setUsername: builder.mutation<any, { username: string; referral?: string }>({
      query: (body) => ({
        url: ENDPOINTS.auth.SET_USERNAME,
        method: 'POST',
        body,
      }),
    }),
    suggestUsername: builder.mutation<any, { fullName: string }>({
      query: (body) => ({
        url: ENDPOINTS.auth.SUGGEST_USERNAME,
        method: 'POST',
        body,
      }),
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: ENDPOINTS.auth.LOGOUT,
        method: 'POST',
        timeout: 3000,
      }),
    }),
  }),
});

export const {
  useSendMobileOtpMutation,
  useVerifyMobileOtpMutation,
  useRegisterMutation,
  useVerifyOtpMutation,
  useSetPasswordMutation,
  useLoginMutation,
  useSendLoginOtpMutation,
  useVerifyLoginOtpMutation,
  useProfileUpdateMutation,
  useForgotPasswordMutation,
  useForgotUsernameMutation,
  useVerifyUsernameOtpMutation,
  useVerifyPasswordOtpMutation,
  useResetPasswordMutation,
  useGuestOnboardingMutation,
  useGoogleSignInMutation,
  useAppleSignInMutation,
  useGetTeamDataQuery,
  useGetUserQuery,
  useLazyGetUserQuery,
  useSelectTeamMutation,
  useSkipStepMutation,
  useGetSelectedTeamQuery,
  useSelectPlayersMutation,
  useGetSelectedPlayersQuery,
  useGetLeaguesQuery,
  useGetLeagueTeamsQuery,
  useGetInternationalTeamsQuery,
  useGetPhaseRankingsQuery,
  useChangePasswordMutation,
  useSetUsernameMutation,
  useSuggestUsernameMutation,
  useLogoutMutation,
} = authEndpoints;

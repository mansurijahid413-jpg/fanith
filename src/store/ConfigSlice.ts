import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type PendingPredictionChallenge = {
  challengeCode: string;
  receivedAt: string;
};

export type JoinedPredictionChallenge = {
  setId: string;
  challengeCode: string;
  joinedAt: string;
  resultExpiresAt?: string;
};

export interface ConfigState {
  isLoading: boolean;
  hasNotifications: boolean;
  notificationPermissionStatus: boolean;
  referralCode: string | null;
  pendingPredictionChallenge: PendingPredictionChallenge | null;
  joinedPredictionChallenges: Record<string, JoinedPredictionChallenge>;
}

const initialState: ConfigState = {
  isLoading: false,
  hasNotifications: false,
  notificationPermissionStatus: false,
  referralCode: null,
  pendingPredictionChallenge: null,
  joinedPredictionChallenges: {},
};

const ConfigSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    showLoading: state => {
      state.isLoading = true;
    },
    hideLoading: state => {
      state.isLoading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setHasNotifications: (state, action: PayloadAction<boolean>) => {
      state.hasNotifications = action.payload;
    },
    setNotificationPermissionStatus: (state, action: PayloadAction<boolean>) => {
      state.notificationPermissionStatus = action.payload;
    },
    setReferralCode: (state, action: PayloadAction<string | null>) => {
      state.referralCode = action.payload;
    },
    setPendingPredictionChallenge: (
      state,
      action: PayloadAction<PendingPredictionChallenge | null>,
    ) => {
      state.pendingPredictionChallenge = action.payload;
    },
    upsertJoinedPredictionChallenge: (
      state,
      action: PayloadAction<JoinedPredictionChallenge>,
    ) => {
      state.joinedPredictionChallenges[action.payload.setId] = action.payload;
    },
    setJoinedPredictionChallenges: (
      state,
      action: PayloadAction<Record<string, JoinedPredictionChallenge>>,
    ) => {
      state.joinedPredictionChallenges = action.payload;
    },
    removeJoinedPredictionChallenge: (state, action: PayloadAction<string>) => {
      delete state.joinedPredictionChallenges[action.payload];
    },
    clearPredictionChallenges: state => {
      state.pendingPredictionChallenge = null;
      state.joinedPredictionChallenges = {};
    },
  },
});

export const {
  showLoading,
  hideLoading,
  setLoading,
  setHasNotifications,
  setNotificationPermissionStatus,
  setReferralCode,
  setPendingPredictionChallenge,
  upsertJoinedPredictionChallenge,
  setJoinedPredictionChallenges,
  removeJoinedPredictionChallenge,
  clearPredictionChallenges,
} = ConfigSlice.actions;

export default ConfigSlice.reducer;

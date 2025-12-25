import { createSlice } from '@reduxjs/toolkit';
import { User } from '../interface/user.type';
import { authEndpoints } from '../service/rtkQuery/endpoints/authEndpoints';

type initialStateType = {
  token?: string | null;
  user?: User;
  onBoarding?: boolean;
  profilePhotoSkipped?: boolean;
  isGuest?: boolean;
};

const initialState: initialStateType = {
  token: null,
  user: {},
  onBoarding: true,
  profilePhotoSkipped: false,
  isGuest: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUserData: (state, { payload }) => {
      state.token = payload.accessToken;
      state.user = payload.user;
      state.isGuest = false;
    },
    resetUser: state => {
      state.token = null;
      state.user = {};
      state.isGuest = false;
    },
    setProfilePhotoSkipped: (state, { payload }) => {
      state.profilePhotoSkipped = payload;
    },
    updateUser: (state, { payload }) => {
      state.user = { ...state.user, ...payload };
    },

    setGuest: (state, { payload }) => {
      state.isGuest = payload;
    },
  },
  extraReducers: builder => {
    builder.addMatcher(
      authEndpoints.endpoints.getUser.matchFulfilled,
      (state, { payload }) => {
        state.user = payload?.data;
        // Don't override isGuest if user is already a guest (preserve persisted value)
        if (!state.isGuest) {
          state.isGuest = false;
        }
      },
    );
  },
});

export const AuthManager = authSlice.reducer;
export const {
  setUserData,
  resetUser,
  setProfilePhotoSkipped,
  updateUser,
  setGuest,
} = authSlice.actions;

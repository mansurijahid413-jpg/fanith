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
  isGuest: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUserData: (state, { payload }) => {
      state.token = payload.accessToken;
      state.user = payload.user;
      state.isGuest = payload.isGuest === true;
    },
    resetUser: state => {
      state.token = null;
      state.user = {};
      state.isGuest = true;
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
        if (state.token && !state.isGuest && payload?.data?.id &&
            (!state.user?.id || state.user.id === payload.data.id)) {
          state.user = payload.data;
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

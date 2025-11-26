import { createSlice } from '@reduxjs/toolkit';
import { User } from '../interface/user.type';
import { authEndpoints } from '../service/rtkQuery/endpoints/authEndpoints';

type initialStateType = {
  token?: string | null;
  user?: User;
  onBoarding?: boolean;
  profilePhotoSkipped?: boolean;
};

const initialState: initialStateType = {
  token: null,
  user: {},
  onBoarding: true,
  profilePhotoSkipped: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUserData: (state, { payload }) => {
      state.token = payload.accessToken;
      state.user = payload.user;
    },
    resetUser: state => {
      state.token = null;
      state.user = {};
    },
    setProfilePhotoSkipped: (state, { payload }) => {
      state.profilePhotoSkipped = payload;
    },
    updateUser: (state, { payload }) => {
      state.user = { ...state.user, ...payload };
    },
  },
  extraReducers: builder => {
    builder.addMatcher(
      authEndpoints.endpoints.getUser.matchFulfilled,
      (state, { payload }) => {
        state.user = payload?.data;
      },
    );
  },
});

export const AuthManager = authSlice.reducer;
export const { setUserData, resetUser, setProfilePhotoSkipped, updateUser } = authSlice.actions;

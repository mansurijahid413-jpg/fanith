import { createSlice } from '@reduxjs/toolkit';
import { User } from '../interface/user.type';
import { authEndpoints } from '../service/rtkQuery/endpoints/authEndpoints';

type initialStateType = {
  token?: string | null;
  user?: User;
  onBoarding?: boolean;
};

const initialState: initialStateType = {
  token: null,
  user: {},
  onBoarding: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUserData: (state, { payload }) => {
      state.token = payload.token;
      state.user = payload.user;
    },
    resetUser: state => {
      state.token = null;
      state.user = {};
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
export const { setUserData, resetUser } = authSlice.actions;

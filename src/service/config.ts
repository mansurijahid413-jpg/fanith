export const BASE_URL = 'https://d1293v22-3000.inc1.devtunnels.ms/api/v1/';

export const ENDPOINTS = {
  auth: {
    USER: 'user/profile',
    REGISTER: 'auth/register',
    VERIFY_OTP: 'auth/verify-otp',
    CONFIRM_PASSWORD: 'auth/set-password',
    LOGIN: 'auth/login',
    UPDATE_PROFILE_PHOTO: (id: string | any) => `users/${id}/profile-photo`,
  },
};

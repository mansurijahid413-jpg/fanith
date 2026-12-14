import type { User } from '@/interface/user.type';

export interface AuthResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface AuthSession {
  accessToken: string;
  user: User;
  isNewUser?: boolean;
}

export interface SendMobileOtpRequest {
  mobile: string;
  referralCode?: string;
}

export interface MobileOtpTiming {
  isNewUser: boolean;
  resendAfterSeconds: number;
  expiresInSeconds: number;
}

export interface VerifyMobileOtpRequest {
  mobile: string;
  code: string;
  fcmToken?: string;
  deviceId?: string;
  deviceType?: 'android' | 'ios';
}

export interface ProviderSignInRequest {
  token: string;
  fcmToken?: string;
  referralCode?: string;
  deviceType?: string;
}

export interface GuestSignInRequest {
  platform: string;
  deviceId: string;
  deviceModel: string;
  fcmToken?: string;
  challengeCode?: string;
}

export interface RegisterRequest {
  username: string;
  email?: string;
  mobile?: string;
  referralCode: string;
  fullName: string;
  dateOfBirth: string
}

export interface VerifyOtpRequest {
  identifier: string;
  code: string;
  type: string;
  countryCode?: string;
}

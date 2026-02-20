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
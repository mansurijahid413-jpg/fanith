export interface User {
  id?: string;
  name?: string;
  phone?: number;
  username?: string;
  skipSync?: boolean;
  updatedAt?: Date | null;
  createdAt?: Date | null | any;
  email?: string;
  profilePhoto?: string;
  mobile?: string;
  dob?: string;
  onboardingStep?: number;
}

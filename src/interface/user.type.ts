export interface User {
  id?: string;
  name?: string;
  fullName?: string;
  phone?: number;
  username?: string;
  skipSync?: boolean;
  updatedAt?: Date | null;
  createdAt?: Date | null | any;
  email?: string;
  profilePhoto?: string;
  coverPhoto?: string | null;
  mobile?: string;
  dob?: string;
  onboardingStep?: number;
  totalPosts?: number;
  followersCount?: number;
  followingCount?: number;
  isPublic?: boolean;
  referralCode?: string;
  totalPoints?: number;
  totalReferrals?: number;
  totalReferralRewards?: number;
  referrals?: any[];
  unreadNotificationCount?: number;
  unreadDmCountByPeople?: number;
}

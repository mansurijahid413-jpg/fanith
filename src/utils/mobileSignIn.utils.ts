import type { MobileOtpTiming } from '@/service/rtkQuery/types/auth.type';

export const isIndianMobile = (value: string) => /^[6-9]\d{9}$/.test(value);

export function getNationalMobile(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== 'object' || error === null) return fallback;
  const failure = error as { status?: unknown; data?: { message?: unknown }; message?: unknown; error?: unknown };
  if (failure.status === 404 || failure.status === 503) return fallback;
  const message = failure.data?.message ?? failure.message;
  if (typeof message === 'string' && message) return message;
  if (failure.error === 'Connect to the internet to continue.') return failure.error;
  return fallback;
}

export function getOtpDeadlines(timing: MobileOtpTiming, now = Date.now()) {
  return {
    resendAt: now + timing.resendAfterSeconds * 1000,
    expiresAt: now + timing.expiresInSeconds * 1000,
  };
}

export function getOtpErrorKind(message: string) {
  if (/too many otp requests|24 hours/i.test(message)) return 'dailyLimit';
  if (/before requesting a new otp/i.test(message)) return 'cooldown';
  if (/invalid referral code/i.test(message)) return 'referral';
  if (/valid 10-digit indian mobile/i.test(message)) return 'mobile';
  if (/^invalid otp$/i.test(message)) return 'wrongCode';
  if (/too many wrong attempts|otp expired|otp already used/i.test(message)) return 'deadCode';
  if (/deactivated|restricted to admin panel/i.test(message)) return 'restricted';
  return 'other';
}

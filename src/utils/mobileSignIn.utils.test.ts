import { getNationalMobile, getOtpDeadlines, getOtpErrorKind, isIndianMobile } from './mobileSignIn.utils';

test.each(['98765 43210', '+91 98765 43210', '919876543210'])('normalizes %s as an Indian national number', input => {
  expect(getNationalMobile(input)).toBe('9876543210');
  expect(isIndianMobile(getNationalMobile(input))).toBe(true);
});

test('rejects extra digits and invalid starting digits', () => {
  expect(isIndianMobile(getNationalMobile('98765432101'))).toBe(false);
  expect(isIndianMobile('5876543210')).toBe(false);
});

test('uses independent server intervals for resend and expiry', () => {
  expect(getOtpDeadlines({ isNewUser: true, resendAfterSeconds: 30, expiresInSeconds: 300 }, 1000))
    .toEqual({ resendAt: 31000, expiresAt: 301000 });
});

test.each([
  ['Invalid referral code', 'referral'],
  ['Invalid OTP', 'wrongCode'],
  ['OTP expired. Please request a new OTP.', 'deadCode'],
  ['OTP already used. Please request a new OTP.', 'deadCode'],
  ['Too many wrong attempts. Please request a new OTP.', 'deadCode'],
  ['Please wait 30 seconds before requesting a new OTP', 'cooldown'],
  ['Too many OTP requests for this number. Please try again after 24 hours.', 'dailyLimit'],
  ['This account is restricted to admin panel access only', 'restricted'],
])('classifies %s', (message, expected) => {
  expect(getOtpErrorKind(message)).toBe(expected);
});

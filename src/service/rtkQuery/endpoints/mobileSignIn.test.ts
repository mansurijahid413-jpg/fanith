/** @jest-environment-options {"customExportConditions":["node","node-addons"]} */
import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENDPOINTS } from '../../config';
import { baseApi } from '../baseApi';
import { authEndpoints } from './authEndpoints';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));
jest.mock('@react-native-community/netinfo', () => ({
  fetch: async () => ({ isConnected: true, isInternetReachable: true }),
}));

const originalFetch = globalThis.fetch;
const fetchRequest = jest.fn<Promise<Response>, [Request]>();
const mobile = '9876543210';

function makeStore(isGuest: boolean, token: string) {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      AuthManager: (state = { isGuest, token, user: { id: 'test-user' } }) => state,
    },
    middleware: getDefaultMiddleware => getDefaultMiddleware().concat(baseApi.middleware),
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  fetchRequest.mockReset();
  fetchRequest.mockImplementation(async () => new Response(JSON.stringify({
    success: true,
    data: { resendAfterSeconds: 30, expiresInSeconds: 300 },
  }), { status: 200, headers: { 'content-type': 'application/json' } }));
  globalThis.fetch = input => {
    if (!(input instanceof Request)) throw new TypeError('Expected fetchBaseQuery to construct a Request');
    return fetchRequest(input);
  };
});

afterEach(() => {
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  globalThis.fetch = originalFetch;
  jest.clearAllTimers();
  jest.useRealTimers();
});

test('mobile send and resend omit authorization and submit only mobile and referral', async () => {
  const store = makeStore(true, 'guest-token');
  const body = { mobile, referralCode: 'TESTCODE' };
  await store.dispatch(authEndpoints.endpoints.sendMobileOtp.initiate(body, { track: false })).unwrap();
  await store.dispatch(authEndpoints.endpoints.sendMobileOtp.initiate(body, { track: false })).unwrap();

  expect(fetchRequest).toHaveBeenCalledTimes(2);
  for (const [request] of fetchRequest.mock.calls) {
    expect(request.url).toContain(ENDPOINTS.auth.SEND_MOBILE_OTP);
    expect(request.method).toBe('POST');
    expect(request.headers.get('authorization')).toBeNull();
    expect(await request.json()).toEqual(body);
  }
});

test.each([
  [true, 'guest-token', 'Bearer guest-token'],
  [false, 'registered-token', null],
  [true, '', null],
])('verify selects the guest credential only (%s, %s)', async (isGuest, token, authorization) => {
  const store = makeStore(isGuest, token);
  const body = { mobile, code: '123456', fcmToken: 'test-fcm', deviceId: 'test-device', deviceType: 'android' as const };
  await store.dispatch(authEndpoints.endpoints.verifyMobileOtp.initiate(body, { track: false })).unwrap();

  const [[request]] = fetchRequest.mock.calls;
  expect(request.url).toContain(ENDPOINTS.auth.VERIFY_MOBILE_OTP);
  expect(request.headers.get('authorization')).toBe(authorization);
  expect(await request.json()).toEqual(body);
});

test.each(['googleSignIn', 'appleSignIn'] as const)('%s can promote the current guest', async endpoint => {
  const store = makeStore(true, 'guest-token');
  const body = { token: 'provider-id-token', referralCode: 'TESTCODE' };
  await store.dispatch(authEndpoints.endpoints[endpoint].initiate(body, { track: false })).unwrap();

  const [[request]] = fetchRequest.mock.calls;
  expect(request.headers.get('authorization')).toBe('Bearer guest-token');
  expect(await request.json()).toEqual(body);
});

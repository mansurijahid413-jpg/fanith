/** @jest-environment-options {"customExportConditions":["node","node-addons"]} */
import React, { useState } from 'react';
import { FlatList, Text } from 'react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ReactTestRenderer, { act, type ReactTestRenderer as Renderer } from 'react-test-renderer';
import { baseApi } from '@/service/rtkQuery/baseApi';
import type { RoomInfo, RoomTribeUser } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { DarkThemeColors } from '@/utils/theme.utils';
import RoomFanPoints, { type RoomFanPointsTab } from './RoomFanPoints';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('@react-native-community/netinfo', () => ({
  fetch: async () => ({ isConnected: true, isInternetReachable: true }),
}));
jest.mock('@/assets', () => ({ IMAGES: { normalUser: 1 } }));
jest.mock('@/assets/svg/GameRoomComponentSvg', () => ({ TrophyIcon: () => null }));
jest.mock('@/components/layout/fanithComponent/TopThreeFandomPlayer', () => () => null);
jest.mock('@/hooks/useToastMessage', () => ({ useToastMessage: () => ({ showError: jest.fn() }) }));

const team = (id: string, shortName: string) => ({ id, shortName, name: shortName, logoUrl: '' });
const room: RoomInfo = {
  id: 'room-1',
  matchId: 'match-1',
  homeTeam: team('home-id', 'RCB'),
  awayTeam: team('away-id', 'MI'),
  teamACount: 0,
  teamBCount: 0,
  participants: [],
  chatEnabled: true,
  status: 'ONGOING',
  statusReason: '',
  activeSponsor: null,
};
const supporter = (overrides: Partial<RoomTribeUser> = {}): RoomTribeUser => ({
  userId: 'fan-1',
  rank: 1,
  username: 'fan-one',
  fullName: 'Fan One',
  profileImage: null,
  points: 12,
  followStatus: 'NONE',
  isFollowing: false,
  isCurrentUser: false,
  ...overrides,
});
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json' },
});
const page = (pageNumber: number, data: RoomTribeUser[], hasNext = false) => json({
  success: true,
  data: { data, meta: { page: pageNumber, limit: 20, total: data.length, totalPages: hasNext ? pageNumber + 1 : pageNumber, hasNext, hasPrevious: pageNumber > 1 } },
});

const originalFetch = globalThis.fetch;
const fetchRequest = jest.fn<Promise<Response>, [Request]>();
let renderer: Renderer | undefined;
let store: ReturnType<typeof createStore>;

function createStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      AuthManager: (state = { token: 'test-token', isGuest: false, user: { id: 'me' } }) => state,
      ThemeManager: (state = { themeColor: DarkThemeColors, isDarkTheme: true }) => state,
    },
    middleware: getDefaultMiddleware => getDefaultMiddleware().concat(baseApi.middleware),
  });
}

function Fixture() {
  const [tab, setTab] = useState<RoomFanPointsTab>('home');
  return <RoomFanPoints activeTab={tab} room={room} loadingRoom={false} onTabChange={setTab} onProfilePress={jest.fn()} onSignIn={jest.fn()} />;
}

async function settle() {
  await act(() => jest.advanceTimersByTimeAsync(50));
}

async function mount() {
  await act(() => {
    renderer = ReactTestRenderer.create(<Provider store={store}><Fixture /></Provider>);
  });
  await settle();
}

function button(label: string) {
  return renderer!.root.findAllByProps({ accessibilityLabel: label }).find(node => typeof node.props.onPress === 'function');
}

async function press(label: string) {
  const control = button(label);
  expect(control).toBeDefined();
  await act(() => { control!.props.onPress(); });
  await settle();
}

function list() {
  return renderer!.root.findByType(FlatList);
}

function texts() {
  return renderer!.root.findAllByType(Text).map(node => node.props.children);
}

function requestPaths() {
  return fetchRequest.mock.calls.map(([request]) => request.url.split('/api/v1/')[1]);
}

beforeEach(() => {
  jest.useFakeTimers();
  fetchRequest.mockReset();
  store = createStore();
  globalThis.fetch = input => {
    if (!(input instanceof Request)) throw new TypeError('Expected a Request');
    return fetchRequest(input);
  };
});

afterEach(async () => {
  await act(() => renderer?.unmount());
  renderer = undefined;
  store.dispatch(baseApi.util.resetApiState());
  globalThis.fetch = originalFetch;
  jest.clearAllTimers();
  jest.useRealTimers();
});

test('uses the room ID, the selected team ID and authenticated pagination, and keeps loaded fans on a page error', async () => {
  const first = supporter();
  const zero = supporter({ userId: 'me', rank: 2, fullName: null, username: 'self', points: 0, isCurrentUser: true });
  fetchRequest
    .mockResolvedValueOnce(page(1, [first], true))
    .mockResolvedValueOnce(json({}, 503))
    .mockResolvedValueOnce(page(2, [first, zero]))
    .mockResolvedValueOnce(page(1, []));
  await mount();

  await act(() => { list().props.onEndReached(); });
  await settle();
  expect(list().props.data).toEqual([first]);
  expect(texts()).toContain('Could not load more fans.');
  await press('Retry');
  expect(list().props.data).toEqual([first, zero]);
  expect(texts()).toEqual(expect.arrayContaining(['self', 0]));
  expect(button('Follow self')).toBeUndefined();
  await act(() => { list().props.onEndReached(); });
  await settle();

  await press('MI Tribe');
  expect(texts()).toContain('No supporters in this tribe yet.');
  expect(requestPaths()).toEqual([
    'rooms/room-1/tribe/home-id?page=1&limit=20',
    'rooms/room-1/tribe/home-id?page=2&limit=20',
    'rooms/room-1/tribe/home-id?page=2&limit=20',
    'rooms/room-1/tribe/away-id?page=1&limit=20',
  ]);
  expect(fetchRequest.mock.calls.every(([request]) => request.headers.get('Authorization') === 'Bearer test-token')).toBe(true);
});

test('starts at page 1 when reopening a tribe while its old page request is in flight', async () => {
  let finishOldPage!: (response: Response) => void;
  const oldPage = new Promise<Response>(resolve => { finishOldPage = resolve; });
  const fresh = supporter({ userId: 'fresh' });
  fetchRequest
    .mockResolvedValueOnce(page(1, [supporter()], true))
    .mockReturnValueOnce(oldPage)
    .mockResolvedValueOnce(page(1, [supporter({ userId: 'away' })]))
    .mockResolvedValueOnce(page(1, [fresh]));
  await mount();
  await act(() => { list().props.onEndReached(); });
  await settle();

  await press('MI Tribe');
  expect(list().props.data[0].userId).toBe('away');
  await press('RCB Tribe');
  await act(() => finishOldPage(page(2, [supporter({ userId: 'old' })])));
  await settle();
  expect(list().props.data).toEqual([fresh]);
  expect(requestPaths()).toEqual([
    'rooms/room-1/tribe/home-id?page=1&limit=20',
    'rooms/room-1/tribe/home-id?page=2&limit=20',
    'rooms/room-1/tribe/away-id?page=1&limit=20',
    'rooms/room-1/tribe/home-id?page=1&limit=20',
  ]);
});

test.each([
  [400, 'Invalid team', 'This team is unavailable in this room.'],
  [404, 'Room not found', 'This room could not be found.'],
  [404, 'Cannot GET /api/v1/rooms/room-1/tribe/home-id', 'Tribe rankings are unavailable.'],
])('shows the correct Tribe error for HTTP %i with %s', async (status, backendMessage, message) => {
  fetchRequest.mockResolvedValueOnce(json({ message: backendMessage }, status));
  await mount();
  expect(texts()).toContain(message);
});

test.each([
  [{ success: true, data: { followStatus: 'FOLLOWING' } }, null, 'Following'],
  [{ success: true }, { followStatus: 'pending', isFollowing: false }, 'Requested'],
])('updates only the followed row after confirming its status', async (postResult, profile, label) => {
  fetchRequest
    .mockResolvedValueOnce(page(1, [supporter(), supporter({ userId: 'fan-2', fullName: 'Fan Two' })]))
    .mockResolvedValueOnce(json(postResult));
  if (profile) fetchRequest.mockResolvedValueOnce(json({ data: profile }));
  await mount();
  await press('Follow Fan One');

  expect(button(`${label} Fan One`)?.props.disabled).toBe(true);
  expect(button('Follow Fan Two')?.props.disabled).toBe(false);
  expect(requestPaths()).toEqual([
    'rooms/room-1/tribe/home-id?page=1&limit=20',
    'follow/entity',
    ...(profile ? ['users/fan-1'] : []),
  ]);
  expect(fetchRequest.mock.calls[1][0].method).toBe('POST');
  expect(await fetchRequest.mock.calls[1][0].json()).toEqual({ type: 'USER', entityId: 'fan-1' });
});

test('retries an unconfirmed follow with a profile read only', async () => {
  fetchRequest
    .mockResolvedValueOnce(page(1, [supporter()]))
    .mockResolvedValueOnce(json({ success: true }))
    .mockResolvedValueOnce(json({}, 503))
    .mockResolvedValueOnce(json({ data: { followStatus: 'requested' } }));
  await mount();
  await press('Follow Fan One');
  await press('Retry status Fan One');
  expect(button('Requested Fan One')?.props.disabled).toBe(true);
  expect(requestPaths()).toEqual([
    'rooms/room-1/tribe/home-id?page=1&limit=20',
    'follow/entity',
    'users/fan-1',
    'users/fan-1',
  ]);
});

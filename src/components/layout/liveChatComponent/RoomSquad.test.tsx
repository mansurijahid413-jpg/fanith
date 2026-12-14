/** @jest-environment-options {"customExportConditions":["node","node-addons"]} */
import React from 'react';
import { SectionList, Text } from 'react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ReactTestRenderer, { act, type ReactTestRenderer as Renderer } from 'react-test-renderer';
import { baseApi } from '@/service/rtkQuery/baseApi';
import type { RoomSquadResponse, SquadPlayer } from '@/service/rtkQuery/types/squad.type';
import { navigate } from '@/utils/navigation.utils';
import { DarkThemeColors } from '@/utils/theme.utils';
import RoomSquad from './RoomSquad';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('@react-native-community/netinfo', () => ({
  fetch: async () => ({ isConnected: true, isInternetReachable: true }),
}));
jest.mock('@/assets', () => ({ IMAGES: { normalUser: 1 } }));
jest.mock('@/assets/svg/MainSvg', () => ({ FollowIcon: () => null }));
jest.mock('@/hooks/useToastMessage', () => ({ useToastMessage: () => ({ showError: jest.fn() }) }));
jest.mock('@/utils/navigation.utils', () => ({ navigate: jest.fn() }));
jest.mock('react-native-svg', () => ({ __esModule: true, default: () => null, Path: () => null, Circle: () => null }));

const roomId = '68519';
const playerId = '3f0c6a8e-1b5f-4c1e-9d7a-2a4f1b9e7c11';
const batter: SquadPlayer = {
  playerId, externalPlayerId: '54', name: 'Virat Kohli', imageUrl: null, role: 'BATSMAN',
  isCaptain: true, isWicketKeeper: false, isSubstitute: false,
  globalRank: 150, fanithPoints: 2209, isFollowing: false,
};
const keeper: SquadPlayer = {
  ...batter, playerId: '9a1d2c33-7e4b-4f8a-b1c2-5d6e7f8a9b00', externalPlayerId: '71', name: 'Dinesh Karthik',
  role: 'WICKET_KEEPER', isCaptain: false, isWicketKeeper: true, isFollowing: true,
};
const substitute: SquadPlayer = {
  ...batter, playerId: null, externalPlayerId: '90412', name: 'New Player', role: null,
  isCaptain: false, isSubstitute: true, globalRank: null, fanithPoints: 0,
};
const roster: RoomSquadResponse = {
  roomId, sport: 'CRICKET', source: 'LINEUP', isLineupAnnounced: true,
  teams: [
    { teamId: '8', name: 'Royal Challengers Bengaluru', shortCode: 'RCB', logo: null, isHome: true, players: [batter, keeper], substitutes: [substitute] },
    { teamId: '6', name: 'Mumbai Indians', shortCode: 'MI', logo: null, isHome: false, players: [{ ...batter, playerId: 'away-player', name: 'Hardik Pandya' }], substitutes: [] },
  ],
};

function createStore(isGuest = false) {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      AuthManager: (state = { token: 'test-token', isGuest }) => state,
      ThemeManager: (state = { themeColor: DarkThemeColors, isDarkTheme: true }) => state,
    },
    middleware: getDefaultMiddleware => getDefaultMiddleware().concat(baseApi.middleware),
  });
}

const originalFetch = globalThis.fetch;
const fetchRequest = jest.fn<Promise<Response>, [Request]>();
const json = (data: object, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
let store: ReturnType<typeof createStore>;
let renderer: Renderer | undefined;

async function settle() {
  await act(() => jest.advanceTimersByTimeAsync(50));
}

async function mount(onSignIn = jest.fn()) {
  await act(() => {
    renderer = ReactTestRenderer.create(<Provider store={store}><RoomSquad roomId={roomId} onSignIn={onSignIn} /></Provider>);
  });
  await settle();
}

function control(label: string) {
  return renderer!.root.findAllByProps({ accessibilityLabel: label }).find(node => typeof node.props.onPress === 'function');
}

async function press(label: string) {
  expect(control(label)).toBeDefined();
  await act(() => { control(label)!.props.onPress(); });
  await settle();
}

function texts() {
  return renderer!.root.findAllByType(Text).map(node => node.props.children);
}

beforeEach(() => {
  jest.useFakeTimers();
  store = createStore();
  fetchRequest.mockReset();
  jest.mocked(navigate).mockClear();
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

test('loads both teams once and renders rank, FP, role badges and substitutes', async () => {
  fetchRequest.mockResolvedValueOnce(json(roster));
  await mount();
  expect(fetchRequest.mock.calls[0][0].url).toMatch(/\/api\/v1\/rooms\/68519\/squad$/);
  expect(fetchRequest.mock.calls[0][0].headers.get('authorization')).toBe('Bearer test-token');

  expect(control('RCB')?.props.accessibilityState.selected).toBe(true);
  expect(texts()).toEqual(expect.arrayContaining([150, '2,209', 'C', 'WK', 'Substitutes', 'New Player', '-', '0']));
  expect(control('New Player')?.props.disabled).toBe(true);
  expect(control('Follow New Player')).toBeUndefined();
  await press('Virat Kohli');
  expect(navigate).toHaveBeenCalledWith('TeamPediaDetailScreen', { playerId });

  await press('MI');
  expect(texts()).toContain('Hardik Pandya');
  expect(texts()).not.toContain('Virat Kohli');
  expect(fetchRequest).toHaveBeenCalledTimes(1);
});

test('changes only the selected follow row using the internal player ID', async () => {
  fetchRequest.mockResolvedValueOnce(json(roster)).mockResolvedValueOnce(json({ success: true })).mockResolvedValueOnce(json({ success: true }));
  await mount();
  await press('Follow Virat Kohli');
  expect(control('Unfollow Virat Kohli')).toBeDefined();
  expect(control('Unfollow Dinesh Karthik')).toBeDefined();
  await press('Unfollow Virat Kohli');
  expect(control('Follow Virat Kohli')).toBeDefined();
  expect(fetchRequest.mock.calls.map(([request]) => request.method)).toEqual(['GET', 'POST', 'DELETE']);

  for (const [request] of fetchRequest.mock.calls.slice(1)) {
    expect(request.url).toMatch(/\/api\/v1\/follow\/entity$/);
    expect(await request.json()).toEqual({ type: 'PLAYER', entityId: playerId });
  }
});

test('allows guests to read the squad and opens sign-in for a follow action', async () => {
  store = createStore(true);
  fetchRequest.mockResolvedValueOnce(json(roster));
  const onSignIn = jest.fn();
  await mount(onSignIn);
  await press('Follow Virat Kohli');
  expect(onSignIn).toHaveBeenCalledTimes(1);
  expect(fetchRequest).toHaveBeenCalledTimes(1);
  expect(fetchRequest.mock.calls[0][0].headers.get('authorization')).toBe('Bearer test-token');
});

test('recovers from a server failure and supports pull-to-refresh for announced lineups', async () => {
  fetchRequest
    .mockResolvedValueOnce(json({}, 500))
    .mockResolvedValueOnce(json({ ...roster, source: 'SQUAD', isLineupAnnounced: false }))
    .mockResolvedValueOnce(json(roster));
  await mount();
  expect(texts()).toContain('Could not load the squad.');
  const retry = renderer!.root.findAll(node => node.props.accessibilityRole === 'button' && typeof node.props.onPress === 'function')[0];
  await act(() => { retry.props.onPress(); });
  await settle();
  expect(texts()).toContain('Playing XI not announced yet');

  await act(() => { renderer!.root.findByType(SectionList).props.onRefresh(); });
  await settle();
  expect(texts()).not.toContain('Playing XI not announced yet');
  expect(fetchRequest).toHaveBeenCalledTimes(3);
});

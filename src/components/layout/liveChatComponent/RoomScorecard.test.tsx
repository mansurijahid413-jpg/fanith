/** @jest-environment-options {"customExportConditions":["node","node-addons"]} */
import React from 'react';
import { Image, Text } from 'react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ReactTestRenderer, { act, type ReactTestRenderer as Renderer } from 'react-test-renderer';
import { io, type Socket } from 'socket.io-client';
import { baseApi } from '@/service/rtkQuery/baseApi';
import type { CricketScorecard, ScorecardInnings } from '@/service/rtkQuery/types/scorecard.type';
import { connectSocket, disconnectSocket } from '@/service/socket/socketService';
import { DarkThemeColors } from '@/utils/theme.utils';
import RoomMatchCenter from './RoomMatchCenter';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('@react-native-community/netinfo', () => ({
  fetch: async () => ({ isConnected: true, isInternetReachable: true }),
}));
jest.mock('@react-navigation/native', () => ({ useIsFocused: () => true }));
jest.mock('@/assets', () => ({ IMAGES: { normalUser: 1 } }));
jest.mock('@/utils/navigation.utils', () => ({ navigate: jest.fn() }));
jest.mock('@/utils/helper.utils', () => ({ getAsyncStorage: async () => 'test-socket-token' }));
jest.mock('socket.io-client', () => ({ io: jest.fn() }));

const roomId = '72065';
const jordan = { id: '43328', name: 'Jordan Hermann', shortName: 'Hermann' };
const beuran = { id: '657', name: 'Beuran Hendricks', shortName: 'Hendricks' };
const gerald = { id: '6463', name: 'Gerald Coetzee', shortName: 'Coetzee' };
const warriors = { id: '63', name: 'Warriors', code: 'WAR' };
const lions = { id: '64', name: 'Lions', code: 'HL' };

const first: ScorecardInnings = {
  inningsNumber: 1,
  isCurrent: false,
  isSuperOver: false,
  battingTeam: warriors,
  bowlingTeam: lions,
  total: { runs: 219, wickets: 4, overs: 20, runRate: 10.95 },
  extras: { total: 4, byes: 0, legByes: 1, wides: 3, noBalls: 0, penalty: 0 },
  batting: [{
    ...jordan, imageUrl: 'https://example.test/placeholder.png', isCaptain: true, isWicketKeeper: false,
    battingOrder: 1, runs: 24, balls: 10, fours: 3, sixes: 1, strikeRate: 240, dismissal: 'c Fortuin b Manack',
    isOut: true, isBatting: false,
  }],
  yetToBat: [{ ...beuran, imageUrl: null, isCaptain: false, isWicketKeeper: false }],
  bowling: [{
    ...gerald, imageUrl: null, overs: 4, maidens: 0, runs: 47, wickets: 0, economy: 11.75,
    noBalls: 0, wides: 2, isBowling: false,
  }],
  fallOfWickets: [{ wicket: 1, score: 36, overs: 2.4, player: jordan, playerRuns: 24 }],
  partnerships: [{
    wicket: 1, runs: 36, balls: 16, endedAtOvers: null, isUnbroken: true,
    batters: [{ ...jordan, runs: 24, balls: 10 }, { ...beuran, runs: 11, balls: 6 }],
  }],
};
const current: ScorecardInnings = {
  ...first,
  inningsNumber: 2,
  isCurrent: true,
  battingTeam: lions,
  bowlingTeam: warriors,
  total: { runs: 183, wickets: 5, overs: 18, runRate: 10.17 },
};

function snapshot(updatedAt: string, overrides: Partial<CricketScorecard> = {}): CricketScorecard {
  return { matchId: roomId, updatedAt, status: '2nd Innings', note: '', isFinal: false, innings: [first, current], ...overrides };
}

const response = (scorecard: CricketScorecard | null) => new Response(JSON.stringify({ roomId, scorecard }), {
  headers: { 'content-type': 'application/json' },
});

type Listener = (...args: unknown[]) => void;

class TestSocket {
  connected = false;
  listeners = new Map<string, Set<Listener>>();
  emit = jest.fn((event: string, _body: unknown) => { timeline.push(event); });

  on(event: string, listener: Listener) {
    const listeners = this.listeners.get(event) ?? new Set<Listener>();
    listeners.add(listener);
    this.listeners.set(event, listeners);
    return this;
  }

  once(event: string, listener: Listener) {
    const wrapper: Listener = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    return this.on(event, wrapper);
  }

  off(event: string, listener: Listener) {
    this.listeners.get(event)?.delete(listener);
    return this;
  }

  fire(event: string, ...args: unknown[]) {
    for (const listener of [...(this.listeners.get(event) ?? [])]) listener(...args);
  }

  connect() {
    this.connected = true;
    this.fire('connect');
  }

  disconnect() {
    this.connected = false;
    this.fire('disconnect', 'transport close');
  }

  removeAllListeners() {
    this.listeners.clear();
  }
}

function createStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      AuthManager: (state = { token: null, isGuest: true }) => state,
      ThemeManager: (state = { themeColor: DarkThemeColors, isDarkTheme: true }) => state,
    },
    middleware: getDefaultMiddleware => getDefaultMiddleware().concat(baseApi.middleware),
  });
}

const originalFetch = globalThis.fetch;
const fetchRequest = jest.fn<Promise<Response>, [Request]>();
const timeline: string[] = [];
let store: ReturnType<typeof createStore>;
let renderer: Renderer | undefined;
let socket: TestSocket;

async function settle() {
  await act(() => jest.advanceTimersByTimeAsync(50));
}

async function showMatchCenter() {
  await act(() => {
    renderer = ReactTestRenderer.create(
      <Provider store={store}><RoomMatchCenter roomId={roomId} loadingRoom={false} /></Provider>,
    );
  });
  await settle();
}

function control(label: string) {
  return renderer!.root.findAllByProps({ accessibilityLabel: label }).find(node => typeof node.props.onPress === 'function');
}

function texts() {
  return renderer!.root.findAllByType(Text).map(node => node.props.children);
}

beforeEach(async () => {
  jest.useFakeTimers();
  timeline.length = 0;
  store = createStore();
  socket = new TestSocket();
  jest.mocked(io).mockReturnValue(socket as unknown as Socket);
  fetchRequest.mockReset();
  globalThis.fetch = input => {
    if (!(input instanceof Request)) throw new TypeError('Expected fetchBaseQuery Request');
    timeline.push('GET');
    return fetchRequest(input);
  };

  const connection = connectSocket();
  await jest.advanceTimersByTimeAsync(0);
  socket.connect();
  await connection;
});

afterEach(async () => {
  await act(() => renderer?.unmount());
  renderer = undefined;
  disconnectSocket();
  store.dispatch(baseApi.util.resetApiState());
  globalThis.fetch = originalFetch;
  jest.clearAllTimers();
  jest.useRealTimers();
});

test('subscribes before fetching and renders the current innings from the newest snapshot', async () => {
  let completeFetch!: (result: Response) => void;
  fetchRequest.mockReturnValueOnce(new Promise(resolve => { completeFetch = resolve; }));
  await showMatchCenter();
  expect(timeline).toEqual(['scorecard:subscribe', 'GET']);
  expect(socket.emit).toHaveBeenCalledWith('scorecard:subscribe', { roomId });
  const [[request]] = fetchRequest.mock.calls;
  expect(request.url).toMatch(/\/api\/v1\/rooms\/72065\/scorecard$/);
  expect(request.headers.get('authorization')).toBeNull();

  const latest = snapshot('2026-12-10T14:32:05.120Z');
  await act(() => { socket.fire('scorecard:updated', latest); });
  expect(control('HL')?.props.accessibilityState.selected).toBe(true);
  expect(texts()).toEqual(expect.arrayContaining(['183/5 (18 ov)', '4 (lb1 w3)', 'C', 'Overs', '11.75', '36*', 'Hermann (24) & Hendricks (11)']));
  expect(texts().some(value => Array.isArray(value) && value[0]?.props?.children === 'Yet to bat')).toBe(true);
  expect(renderer!.root.findAllByType(Image).map(node => node.props.source)).toEqual([1, 1]);

  const stale = snapshot('2026-12-10T14:31:00.000Z', { innings: [first] });
  await act(() => { completeFetch(response(stale)); });
  await settle();
  expect(texts()).toContain('183/5 (18 ov)');

  await act(() => { control('WAR')!.props.onPress(); });
  expect(texts()).toContain('219/4 (20 ov)');
  expect(texts().some(value => Array.isArray(value) && value[0]?.props?.children === 'Did not bat')).toBe(true);

  await act(() => { control('Graphs')!.props.onPress(); });
  expect(socket.emit).toHaveBeenLastCalledWith('scorecard:unsubscribe', { roomId });
  await act(() => { socket.disconnect(); socket.connect(); });
  expect(timeline).toEqual(['scorecard:subscribe', 'GET', 'scorecard:unsubscribe']);
});

test('reloads after reconnect, ignores other rooms and unsubscribes on a final card', async () => {
  fetchRequest.mockResolvedValueOnce(response(null));
  await showMatchCenter();
  expect(texts()).toContain('Scorecard will appear once play starts.');

  await act(() => { socket.fire('scorecard:updated', snapshot('2026-12-10T14:32:05.120Z', { matchId: 'another-room' })); });
  expect(texts()).toContain('Scorecard will appear once play starts.');

  const final: CricketScorecard = snapshot('2026-12-10T14:35:00.000Z', {
    isFinal: true,
    innings: [
      first,
      { ...current, isCurrent: false },
      { ...first, inningsNumber: 3 },
      { ...current, inningsNumber: 4, isCurrent: false },
      { ...current, inningsNumber: 5, isCurrent: false, isSuperOver: true },
    ],
  });
  fetchRequest.mockResolvedValueOnce(response(final));
  await act(() => { socket.disconnect(); socket.connect(); });
  await settle();

  expect(timeline).toEqual(['scorecard:subscribe', 'GET', 'scorecard:subscribe', 'GET', 'scorecard:unsubscribe']);
  expect(control('WAR 1st Inn')?.props.accessibilityState.selected).toBe(true);
  for (const label of ['HL 1st Inn', 'WAR 2nd Inn', 'HL 2nd Inn', 'Super Over (HL)']) expect(control(label)).toBeDefined();
  expect(socket.listeners.get('scorecard:updated')?.size).toBe(0);
});

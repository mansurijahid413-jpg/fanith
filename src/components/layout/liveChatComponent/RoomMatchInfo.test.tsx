/** @jest-environment-options {"customExportConditions":["node","node-addons"]} */
import React from 'react';
import { Text } from 'react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ReactTestRenderer, { act, type ReactTestRenderer as Renderer } from 'react-test-renderer';
import { io, type Socket } from 'socket.io-client';
import { baseApi } from '@/service/rtkQuery/baseApi';
import type { RoomMatchInfo as MatchInfo } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { connectSocket, disconnectSocket } from '@/service/socket/socketService';
import { DarkThemeColors } from '@/utils/theme.utils';
import RoomMatchInfo from './RoomMatchInfo';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('@react-native-community/netinfo', () => ({
  fetch: async () => ({ isConnected: true, isInternetReachable: true }),
}));
jest.mock('@react-navigation/native', () => ({ useIsFocused: () => true }));
jest.mock('@/utils/helper.utils', () => ({ getAsyncStorage: async () => null }));
jest.mock('socket.io-client', () => ({ io: jest.fn() }));
jest.mock('react-native-svg', () => ({ __esModule: true, default: () => null, Path: () => null }));

const roomId = '71033';
const room = { id: roomId, sport: 'CRICKET', status: '1st Innings' };
const info: MatchInfo = {
  matchTitle: 'RCB vs MI',
  series: 'IPL 2027',
  venue: 'Chinnaswamy Stadium',
  venueCity: 'Bengaluru',
  startTime: new Date(2027, 10, 21, 19, 30).toISOString(),
  state: 'LIVE',
  statusText: 'RCB batting',
  toss: {
    wonTeamId: '6', wonTeamName: 'Mumbai Indians', wonTeamShortName: 'MI', decision: 'bowling', text: 'MI won, chose to bowl',
  },
  officials: { onFieldUmpires: ['Nitin Menon', 'Anil Chaudhary'], tvUmpire: null, matchReferee: null },
  weather: null,
};

type Listener = (value?: unknown) => void;

function socketMock() {
  const listeners = new Map<string, Listener[]>();
  return {
    connected: false,
    on(event: string, listener: Listener) {
      listeners.set(event, [...listeners.get(event) ?? [], listener]);
    },
    once(event: string, listener: Listener) {
      const wrapper: Listener = value => {
        listeners.set(event, (listeners.get(event) ?? []).filter(item => item !== wrapper));
        listener(value);
      };
      this.on(event, wrapper);
    },
    fire(event: string, value?: unknown) {
      (listeners.get(event) ?? []).forEach(listener => listener(value));
    },
    connect() {
      this.connected = true;
      this.fire('connect');
    },
    disconnect() {
      this.connected = false;
    },
    removeAllListeners() {
      listeners.clear();
    },
  };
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
const json = (data: object) => new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } });
let roomSocket: ReturnType<typeof socketMock>;
let flashSocket: ReturnType<typeof socketMock>;
let store: ReturnType<typeof createStore>;
let renderer: Renderer | undefined;

async function settle() {
  await act(() => jest.advanceTimersByTimeAsync(50));
}

async function mount() {
  await act(() => {
    renderer = ReactTestRenderer.create(<Provider store={store}><RoomMatchInfo matchId={roomId} roomId={roomId} /></Provider>);
  });
  await settle();
  flashSocket.connect();
}

function texts() {
  return renderer!.root.findAllByType(Text).flatMap(node => node.props.children).filter(value => typeof value === 'string');
}

beforeEach(async () => {
  jest.useFakeTimers();
  roomSocket = socketMock();
  flashSocket = socketMock();
  store = createStore();
  fetchRequest.mockReset();
  jest.mocked(io).mockImplementation(url => (String(url).endsWith('/flash-updates') ? flashSocket : roomSocket) as unknown as Socket);
  globalThis.fetch = input => {
    if (!(input instanceof Request)) throw new TypeError('Expected a Request');
    return fetchRequest(input);
  };
  const connection = connectSocket();
  await jest.advanceTimersByTimeAsync(0);
  roomSocket.connect();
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

test('renders the enveloped match data, local kickoff, live badge, and unknown values', async () => {
  fetchRequest.mockResolvedValueOnce(json({ success: true, data: { ...room, matchInfo: info } }));
  await mount();

  expect(fetchRequest.mock.calls[0][0].url).toMatch(/\/api\/v1\/rooms\/match\/71033$/);
  expect(texts()).toEqual(expect.arrayContaining([
    'RCB vs MI', 'IPL 2027', 'Chinnaswamy Stadium,\nBengaluru', '21 Nov, 7:30 PM',
    '• LIVE', '  —  RCB batting', 'MI won, chose to bowl', 'Nitin Menon, Anil Chaudhary', 'Weather', '-',
  ]));
});

test('refreshes on matching status and toss events and ignores unrelated or closed-tab events', async () => {
  const upcoming = { ...info, state: 'UPCOMING', statusText: null, toss: null, officials: null };
  let finishFirst!: (result: Response) => void;
  fetchRequest
    .mockReturnValueOnce(new Promise(resolve => { finishFirst = resolve; }))
    .mockResolvedValueOnce(json({ ...room, matchInfo: info }))
    .mockResolvedValueOnce(json({ ...room, matchInfo: { ...info, state: 'COMPLETED', statusText: 'MI won by 5 runs' } }));
  await mount();

  await act(() => {
    roomSocket.fire('room:status', { matchId: 'other' });
    flashSocket.fire('flash:update', { type: 'GOAL', matchId: roomId });
  });
  await settle();
  expect(fetchRequest).toHaveBeenCalledTimes(1);

  await act(() => {
    flashSocket.fire('flash:update', { updates: [
      { type: 'TOSS_RESULT', matchId: 'other' },
      { type: 'TOSS_RESULT', matchId: Number(roomId) },
    ] });
  });
  await settle();
  expect(fetchRequest).toHaveBeenCalledTimes(1);
  await act(() => finishFirst(json({ ...room, matchInfo: upcoming })));
  await settle();
  expect(fetchRequest).toHaveBeenCalledTimes(2);
  expect(texts()).toContain('MI won, chose to bowl');

  await act(() => roomSocket.fire('room:status', { roomId }));
  await settle();
  expect(fetchRequest).toHaveBeenCalledTimes(3);
  expect(texts()).toContain('  —  MI won by 5 runs');

  await act(() => renderer?.unmount());
  renderer = undefined;
  roomSocket.fire('room:status', { roomId });
  flashSocket.fire('flash:update', { type: 'TOSS_RESULT', matchId: roomId });
  await settle();
  expect(fetchRequest).toHaveBeenCalledTimes(3);
});

test('shows dashes for unknown football metadata and omits cricket-only rows', async () => {
  fetchRequest.mockResolvedValueOnce(json({
    ...room, sport: 'FOOTBALL', matchInfo: {
      ...info, matchTitle: 'ARS vs CHE', venueCity: null, series: null,
      state: 'UPCOMING', statusText: null, toss: null, officials: null,
    },
  }));
  await mount();

  expect(texts()).toEqual(expect.arrayContaining(['ARS vs CHE', 'UPCOMING', 'CONDITIONS', 'Weather', '-']));
  expect(texts()).not.toContain('Toss');
  expect(texts()).not.toContain('Umpires');
});

test('shows known details for older cricket rooms that omit the matchInfo block', async () => {
  fetchRequest.mockResolvedValueOnce(json({
    ...room, homeTeam: { shortName: 'AUS' }, awayTeam: { shortName: 'ENG' },
    leagueName: 'Twenty20 International', venue: 'Manuka Oval', startTime: info.startTime,
    status: 'Completed', statusReason: 'Australia won by 33 runs',
  }));
  await mount();

  expect(texts()).toEqual(expect.arrayContaining([
    'AUS vs ENG', 'Twenty20 International', 'Manuka Oval', '21 Nov, 7:30 PM',
    'COMPLETED', '  —  Australia won by 33 runs', 'Toss', 'Umpires', 'Weather', '-',
  ]));
});

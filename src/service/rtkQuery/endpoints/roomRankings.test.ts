/** @jest-environment-options {"customExportConditions":["node","node-addons"]} */
import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '../baseApi';
import { MatchStatusFilter, matchEndpoints } from './matchEndpoints';
import { userEndpoints } from './userEndpoints';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('@react-native-community/netinfo', () => ({
  fetch: async () => ({ isConnected: true, isInternetReachable: true }),
}));

const originalFetch = globalThis.fetch;
let store: ReturnType<typeof createStore>;

function createStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      AuthManager: (state = { token: null, isGuest: true }) => state,
    },
    middleware: getDefaultMiddleware => getDefaultMiddleware().concat(baseApi.middleware),
  });
}

const json = (body: unknown) => new Response(JSON.stringify(body), {
  headers: { 'content-type': 'application/json' },
});

beforeEach(() => {
  jest.useFakeTimers();
  store = createStore();
});
afterEach(() => {
  store.dispatch(baseApi.util.resetApiState());
  globalThis.fetch = originalFetch;
  jest.clearAllTimers();
  jest.useRealTimers();
});

it('reads flat and paginated room lists and keeps team standings when pages merge', async () => {
  const room = { id: 'room-1', homeTeam: { id: 'team-1', fanRank: 1, fanPoints: 8845 } };
  const updatedRoom = { ...room, homeTeam: { ...room.homeTeam, fanPoints: 8850 } };
  const nextRoom = { id: 'room-2', awayTeam: { id: 'team-2', fanRank: null, fanPoints: 0 } };
  const meta = { page: 2, limit: 1, total: 2, totalPages: 2, hasNext: false, hasPrevious: true };
  const fetchRequest = jest.fn()
    .mockResolvedValueOnce(json([room]))
    .mockResolvedValueOnce(json({ data: [updatedRoom, nextRoom], meta }));
  globalThis.fetch = fetchRequest;
  const list = matchEndpoints.endpoints.getAllMatches;
  const filters = { matchStatus: MatchStatusFilter.ONGOING, limit: 1 };

  const page1 = store.dispatch(list.initiate({ ...filters, page: 1 }, { subscribe: false }));
  await expect(page1.unwrap()).resolves.toEqual({ data: [room] });

  const page2 = store.dispatch(list.initiate({ ...filters, page: 2 }, { subscribe: false }));
  await expect(page2.unwrap()).resolves.toEqual({ data: [updatedRoom, nextRoom], meta });
});

it('sends the sport and pagination for every team leaderboard request', async () => {
  const fetchRequest = jest.fn<Promise<Response>, [Request]>().mockImplementation(async () => json({ data: { teams: [] } }));
  globalThis.fetch = input => {
    if (!(input instanceof Request)) throw new TypeError('Expected a Request');
    return fetchRequest(input);
  };
  const leaderboard = userEndpoints.endpoints.getTeamLeaderboard;
  await store.dispatch(leaderboard.initiate({ sport: 'CRICKET' }, { subscribe: false })).unwrap();
  await store.dispatch(leaderboard.initiate({ sport: 'FOOTBALL', page: 2 }, { subscribe: false })).unwrap();

  const urls = fetchRequest.mock.calls.map(([request]) => new URL(request.url));
  expect(urls.map(url => Object.fromEntries(url.searchParams))).toEqual([
    { sport: 'CRICKET', page: '1', limit: '20' },
    { sport: 'FOOTBALL', page: '2', limit: '20' },
  ]);
});

import {
  getCompactLeaderboardUsers,
  getLeaderboardDelta,
} from './leaderboard.utils';

const user = (rank: number, points: number, userId = `user-${rank}`) => ({
  userId,
  username: userId,
  points,
  rank,
});

describe('leaderboard utilities', () => {
  it('keeps the near-me response rank ordered and marks You', () => {
    const users = getCompactLeaderboardUsers({
      users: [user(113, 90), { ...user(112, 100), isCurrentUser: true }, user(111, 110)],
      currentUserRank: 112,
    }, true);

    expect(users.map(item => item.rank)).toEqual([111, 112, 113]);
    expect(users.find(item => item.isCurrentUser)?.userId).toBe('user-112');
  });

  it('uses four global users plus You when You is outside the preview', () => {
    const currentUser = { ...user(112, 100, 'me'), isCurrentUser: true };
    const users = getCompactLeaderboardUsers({
      users: [user(1, 500), user(2, 400), user(3, 300), user(4, 200), user(5, 150)],
      currentUser,
      currentUserRank: 112,
    }, false);

    expect(users).toHaveLength(5);
    expect(users.slice(0, 4).map(item => item.rank)).toEqual([1, 2, 3, 4]);
    expect(users[4]).toMatchObject({ userId: 'me', rank: 112, isCurrentUser: true });
  });

  it('keeps the global top five when You is 999 or more ranks away', () => {
    const users = getCompactLeaderboardUsers({
      users: [user(1, 500), user(2, 400), user(3, 300), user(4, 200), user(5, 150)],
      currentUser: { ...user(1000, 100, 'me'), isCurrentUser: true },
      currentUserRank: 1000,
    }, false);

    expect(users.map(item => item.rank)).toEqual([1, 2, 3, 4, 5]);
  });

  it('calculates only positive point gaps', () => {
    expect(getLeaderboardDelta(205, 100)).toBe(105);
    expect(getLeaderboardDelta(100, 100)).toBeUndefined();
    expect(getLeaderboardDelta(95, 100)).toBeUndefined();
  });
});

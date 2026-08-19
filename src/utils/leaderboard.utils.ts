import type {
    LeaderboardData,
    LeaderboardUser,
} from '@/service/rtkQuery/endpoints/pointsEndpoints';

export const getLeaderboardCurrentUser = (
    data?: LeaderboardData,
): LeaderboardUser | undefined => {
    if (!data) return undefined;

    const currentUser = data.currentUser || data.users?.find(user => user.isCurrentUser);
    if (!currentUser) return undefined;

    return {
        ...currentUser,
        rank: currentUser.rank ?? data.currentUserRank ?? 0,
        isCurrentUser: true,
    };
};

export const getCompactLeaderboardUsers = (
    data: LeaderboardData | undefined,
    isNearMe: boolean,
): LeaderboardUser[] => {
    if (!data?.users?.length) return [];

    const users = [...data.users].sort((first, second) => first.rank - second.rank);
    const currentUser = getLeaderboardCurrentUser(data);

    if (isNearMe || !currentUser) {
        return users.slice(0, 5).map(user => ({
            ...user,
            isCurrentUser: user.isCurrentUser || user.userId === currentUser?.userId,
        }));
    }

    const currentUserIsInPreview = users.slice(0, 5).some(
        user => user.userId === currentUser.userId,
    );

    if (currentUserIsInPreview) {
        return users.slice(0, 5).map(user => ({
            ...user,
            isCurrentUser: user.userId === currentUser.userId,
        }));
    }

    const globalRankGap = Math.abs(currentUser.rank - users[0].rank);
    if (globalRankGap >= 999) {
        return users.slice(0, 5);
    }

    return [
        ...users.slice(0, 4),
        currentUser,
    ];
};

export const getLeaderboardDelta = (
    points: number,
    currentUserPoints?: number,
): number | undefined => {
    if (typeof currentUserPoints !== 'number') return undefined;

    const delta = points - currentUserPoints;
    return delta > 0 ? delta : undefined;
};

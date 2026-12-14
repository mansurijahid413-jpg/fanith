import { useEffect, useRef, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { useLazyGetRoomScorecardQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import type { CricketScorecard } from '@/service/rtkQuery/types/scorecard.type';
import { watchRoomScorecard } from '@/service/socket/socketService';

export function useRoomScorecard(roomId: string) {
  const focused = useIsFocused();
  const [getScorecard] = useLazyGetRoomScorecardQuery({ refetchOnReconnect: false });
  const [scorecard, setScorecard] = useState<CricketScorecard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<ReturnType<typeof getScorecard> | null>(null);
  const reload = useRef<(() => void) | null>(null);
  const final = scorecard?.isFinal === true;

  useEffect(() => {
    if (!focused || final) return;

    let active = true;
    let version = 0;

    const accept = (next: CricketScorecard | null) => {
      if (!active || !next || String(next.matchId) !== roomId) return;
      setScorecard(previous => {
        if (previous && Date.parse(previous.updatedAt) >= Date.parse(next.updatedAt)) return previous;
        return next;
      });
    };

    const refresh = async () => {
      const currentVersion = ++version;
      setLoading(true);
      setError(null);

      const previous = request.current;
      if (previous) {
        previous.abort();
        await previous;
        if (!active || version !== currentVersion) return;
      }

      const pending = getScorecard(roomId);
      request.current = pending;
      try {
        const result = await pending.unwrap();
        if (active && version === currentVersion && String(result.roomId) === roomId) accept(result.scorecard);
      } catch (failure) {
        if (!active || version !== currentVersion) return;
        const missing = typeof failure === 'object' && failure !== null && 'status' in failure && failure.status === 404;
        setError(missing ? 'Scorecard is unavailable for this room.' : 'Could not load the scorecard.');
      } finally {
        if (request.current === pending) request.current = null;
        if (active && version === currentVersion) setLoading(false);
      }
    };

    reload.current = refresh;
    const unwatch = watchRoomScorecard(roomId, accept, refresh);
    return () => {
      active = false;
      reload.current = null;
      unwatch();
      request.current?.abort();
    };
  }, [final, focused, getScorecard, roomId]);

  return { scorecard, loading, error, retry: () => reload.current?.() };
}

import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';

import type { UpcomingPredictionSet } from '@/service/rtkQuery/types/matchPrediction.type';
import { navigate } from '@/utils/navigation.utils';
import Matchday from './Matchday';

jest.mock('@d11/react-native-fast-image', () => 'FastImage');
jest.mock('@/utils/navigation.utils', () => ({ navigate: jest.fn() }));
jest.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => selector({
    ThemeManager: { themeColor: require('@/utils/theme.utils').DarkThemeColors, isDarkTheme: true },
  }),
}));

const at = (day: number, hour: number) => new Date(2026, 4, day, hour);
const fixture = (id: string, day: number, homeName: string) => ({
  id,
  startTime: at(day, 19).toISOString(),
  homeTeam: { name: homeName },
  awayTeam: { name: 'Away XI' },
});

it('filters by date and opens saved picks for the same match after submission and lock', async () => {
  jest.useFakeTimers().setSystemTime(at(27, 9));
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  const prediction: UpcomingPredictionSet = {
    setId: 'set-2', roomId: 'thursday-open', sport: 'cricket', matchFormat: 'T20',
    scheduledStartTime: at(28, 19).toISOString(), locksAt: at(28, 18).toISOString(), hasSubmitted: false,
    questions: [{
      id: 'winner', questionType: 'MATCH_WINNER', questionText: 'Who wins?', displayOrder: 0, points: 1,
      options: [{ key: 'HOME', label: 'Home' }, { key: 'AWAY', label: 'Away' }],
    }],
  };
  const matches = [
    fixture('wednesday', 27, 'Wednesday XI'),
    fixture('thursday-open', 28, 'Thursday XI'),
    fixture('thursday-unavailable', 28, 'Second XI'),
  ];

  try {
    await act(() => {
      renderer = ReactTestRenderer.create(
        <Matchday
          matches={matches}
          predictions={[prediction]}
          isLoading={false}
          isError={false}
        />,
      );
    });
    const root = renderer!.root;
    const text = () => root.findAllByType(Text).map(node => node.props.children);
    const pressables = (role: string) => root.findAll(node =>
      node.props.accessibilityRole === role && typeof node.props.onPress === 'function',
    );
    const buttons = () => pressables('button');
    expect(text()).toContain('Wednesday XI');
    expect(text()).not.toContain('Thursday XI');
    expect(buttons()).toHaveLength(0);

    const thursday = pressables('tab').find(node => node.props.accessibilityLabel === 'Thursday, 28 May');
    expect(thursday).toBeDefined();
    await act(() => thursday!.props.onPress());
    expect(text()).toEqual(expect.arrayContaining(['Thursday XI', 'Second XI']));
    expect(text()).not.toContain('Wednesday XI');
    expect(buttons()).toHaveLength(1);

    await act(() => buttons()[0].props.onPress());
    expect(navigate).toHaveBeenCalledWith('PredictionScreen', expect.objectContaining({ matchId: 'thursday-open' }));

    await act(() => {
      renderer!.update(
        <Matchday matches={matches} predictions={[{ ...prediction, hasSubmitted: true }]} isLoading={false} isError={false} />,
      );
    });
    expect(text()).toContain('My prediction');
    expect(buttons()).toHaveLength(1);
    await act(() => buttons()[0].props.onPress());
    expect(navigate).toHaveBeenLastCalledWith('PredictionScreen', expect.objectContaining({
      matchId: 'thursday-open', submittedSetId: 'set-2',
    }));

    await act(() => { jest.advanceTimersByTime(at(28, 0).getTime() - at(27, 9).getTime()); });
    await act(() => { jest.advanceTimersByTime(at(28, 18).getTime() - at(28, 0).getTime()); });
    await act(() => {
      renderer!.update(
        <Matchday
          matches={matches}
          pendingPredictions={[{ ...prediction, submittedAt: at(28, 17).toISOString(), setStatus: 'LOCKED', roomStatus: 'SCHEDULED' }]}
          isLoading={false}
          isError={false}
        />,
      );
    });
    expect(text()).toContain('Thursday XI');
    expect(buttons()).toHaveLength(1);
    expect(text()).toContain('My prediction');
    await act(() => buttons()[0].props.onPress());
    expect(navigate).toHaveBeenLastCalledWith('PredictionScreen', expect.objectContaining({
      matchId: 'thursday-open', submittedSetId: 'set-2',
    }));

    await act(() => {
      renderer!.update(<Matchday matches={matches} predictions={[prediction]} isLoading={false} isError={false} />);
    });
    expect(buttons()).toHaveLength(0);
  } finally {
    await act(() => renderer?.unmount());
    jest.useRealTimers();
  }
});

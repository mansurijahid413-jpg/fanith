import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Image, Text } from 'react-native';

import TeamSelectionModal from './TeamSelectionModal';

jest.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => selector({
    ThemeManager: { themeColor: require('@/utils/theme.utils').DarkThemeColors, isDarkTheme: true },
  }),
}));

it('shows server rank and points, including zero points for an unranked team', async () => {
  const logoUrl = 'https://example.test/home.png';
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  try {
    await act(() => {
      renderer = ReactTestRenderer.create(
        <TeamSelectionModal
          visible
          onClose={jest.fn()}
          onSelectTeam={jest.fn()}
          teamA={{ name: 'Home XI', logoUrl, fanRank: 1, fanPoints: 8845 }}
          teamB={{ name: 'Away XI', shortName: 'AXI', fanRank: null, fanPoints: 0 }}
        />,
      );
    });
    const root = renderer!.root;
    const choices = root.findAll(node => node.props.accessibilityRole === 'radio' && typeof node.props.onPress === 'function');
    expect(choices.map(choice => choice.props.accessibilityLabel)).toEqual([
      'Home XI, Ranks #1 in the Fan Tribe, 8845 FP',
      'Away XI, 0 FP',
    ]);
    expect(root.findByType(Image).props.source).toEqual({ uri: logoUrl });
    const labels = root.findAllByType(Text).map(node => node.props.children);
    expect(labels).toEqual(expect.arrayContaining(['#1', '8845 FP', '0 FP']));
    expect(choices[1].findAllByType(Text).map(node => node.props.children)).toEqual(['AXI', '0 FP']);
  } finally {
    await act(() => renderer?.unmount());
  }
});

it('enables confirmation for the selected side and resets after dismissal', async () => {
  const onClose = jest.fn();
  const onSelectTeam = jest.fn();
  const teams = { teamA: { name: 'Home XI' }, teamB: { name: 'Away XI' } };
  const modal = (visible: boolean) => (
    <TeamSelectionModal visible={visible} {...teams} onClose={onClose} onSelectTeam={onSelectTeam} />
  );
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  try {
    await act(() => { renderer = ReactTestRenderer.create(modal(true)); });
    const root = renderer!.root;
    const action = (role: string, name?: string) => root.find(node =>
      node.props.accessibilityRole === role &&
      node.props.accessibilityLabel === name &&
      typeof node.props.onPress === 'function',
    );
    const confirm = () => action('button');
    const away = () => action('radio', 'Away XI');

    expect(confirm().props.disabled).toBe(true);
    await act(() => away().props.onPress());
    expect(away().props.accessibilityState.checked).toBe(true);
    expect(confirm().props.disabled).toBe(false);
    await act(() => confirm().props.onPress());
    expect(onSelectTeam).toHaveBeenCalledWith('teamB');
    expect(onClose).toHaveBeenCalledTimes(1);

    await act(() => away().props.onPress());
    await act(() => renderer?.update(modal(false)));
    await act(() => renderer?.update(modal(true)));
    expect(confirm().props.disabled).toBe(true);
    expect(away().props.accessibilityState.checked).toBe(false);
  } finally {
    await act(() => renderer?.unmount());
  }
});

import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import FastImage from '@d11/react-native-fast-image';
import { IMAGES } from '@/assets';
import { useSharePost } from '@/utils/helper.utils';
import HomeFeedCard, { type SpotlightPost } from './HomeFeedCard';

jest.mock('@d11/react-native-fast-image', () => {
  const MockFastImage = (props: object) => require('react').createElement('FastImage', props);
  return Object.assign(MockFastImage, { resizeMode: { cover: 'cover' } });
});
jest.mock('react-native-video', () => ({
  __esModule: true,
  default: 'Video',
  ViewType: { TEXTURE: 'textureView' },
}));
jest.mock('@/hooks/useToastMessage', () => ({ useToastMessage: () => ({ showError: jest.fn() }) }));
jest.mock('@/service/rtkQuery/endpoints/feedEndpoints', () => ({
  useLikePostMutation: () => [jest.fn()],
  useUnlikePostMutation: () => [jest.fn()],
}));
jest.mock('@/utils/helper.utils', () => ({ useSharePost: jest.fn() }));
jest.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => selector({
    ThemeManager: { themeColor: require('@/utils/theme.utils').DarkThemeColors, isDarkTheme: true },
    AuthManager: { isGuest: true },
  }),
}));

const textPost: SpotlightPost = {
  id: 'text-post',
  postType: 'REGULAR',
  caption: 'Great match today!',
  sport: 'CRICKET',
  createdAt: '2026-08-10T09:00:00Z',
  author: { fullName: 'Test Fan', profilePhoto: null },
  mediaUrl: null,
  mediaType: null,
  likeCount: 17,
  commentCount: 0,
  viewCount: 43,
};

it('renders a text-only API post with real counts and keeps guest actions usable', async () => {
  const sharePost = jest.fn();
  jest.mocked(useSharePost).mockReturnValue({ sharePost });
  const onPress = jest.fn();
  const onGuestAction = jest.fn();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  try {
    await act(() => {
      renderer = ReactTestRenderer.create(
        <HomeFeedCard width={350} item={textPost} onPress={onPress} onGuestAction={onGuestAction} onReactionChange={jest.fn()} />,
      );
    });
    const root = renderer!.root;
    expect(root.findAllByType(FastImage).map(node => node.props.source)).toEqual([IMAGES.normalUser]);
    expect(root.findAllByType(Text).map(node => node.props.children)).toEqual(
      expect.arrayContaining(['Test Fan', 'Great match today!', '17', '0', '43']),
    );
    expect(root.findAllByProps({ accessibilityLabel: 'Pinned post' })).toHaveLength(0);

    await act(() => {
      for (const label of ['React, 17 reactions', 'Open comments, 0 comments', 'Share post']) {
        root.findAllByProps({ accessibilityLabel: label }).find(node => typeof node.props.onPress === 'function')?.props.onPress();
      }
    });
    expect(onGuestAction).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(sharePost).toHaveBeenCalledWith(textPost.id, textPost.caption);
  } finally {
    await act(() => renderer?.unmount());
  }
});

it('renders supplied media and a confirmed pin, and removes a failed preview', async () => {
  jest.mocked(useSharePost).mockReturnValue({ sharePost: jest.fn() });
  const mediaUrl = 'https://example.test/shout.jpg';
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  try {
    await act(() => {
      renderer = ReactTestRenderer.create(
        <HomeFeedCard
          width={350}
          item={{ ...textPost, mediaType: 'IMAGE', mediaUrl, isPinned: true, likeCount: 1200 }}
          onPress={jest.fn()}
          onGuestAction={jest.fn()}
          onReactionChange={jest.fn()}
        />,
      );
    });
    const root = renderer!.root;
    const preview = root.findAllByType(FastImage).find(node => node.props.source?.uri === mediaUrl);
    expect(preview).toBeDefined();
    expect(root.findAllByProps({ accessibilityLabel: 'Pinned post' }).length).toBeGreaterThan(0);
    expect(root.findAllByType(Text).map(node => node.props.children)).toContain('1.2k');

    await act(() => preview!.props.onError());
    expect(root.findAllByType(FastImage)).toHaveLength(1);
  } finally {
    await act(() => renderer?.unmount());
  }
});

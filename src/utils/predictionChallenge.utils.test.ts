jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import {
  getPredictionChallengeCodeFromUrl,
  getPredictionChallengeExpiry,
} from './predictionChallenge.utils';

describe('prediction challenge utilities', () => {
  it('parses only the registered custom challenge route', () => {
    expect(
      getPredictionChallengeCodeFromUrl(
        'fanithapp://prediction-challenge/mpc_ab12cd34ef56gh78?source=share',
      ),
    ).toBe('mpc_ab12cd34ef56gh78');
    expect(getPredictionChallengeCodeFromUrl('fanithapp://room/123')).toBeNull();
    expect(getPredictionChallengeCodeFromUrl('https://fanith.com/prediction-challenge/x')).toBeNull();
  });

  it('uses the Results visibility window for stored challenge cleanup', () => {
    expect(getPredictionChallengeExpiry('2026-08-24T10:00:00.000Z')).toBe(
      '2026-08-25T10:00:00.000Z',
    );
    expect(getPredictionChallengeExpiry('invalid')).toBeUndefined();
  });
});

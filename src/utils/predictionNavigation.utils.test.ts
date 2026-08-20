import { createPredictionScreenParams } from './predictionNavigation.utils';

describe('createPredictionScreenParams', () => {
  it('normalizes the selected match context for PredictionScreen', () => {
    expect(
      createPredictionScreenParams({
        id: 44,
        leagueName: 'IPL 2026',
        startTime: '2026-08-20T14:00:00.000Z',
        homeTeam: {
          id: 1,
          name: 'Royal Challengers Bengaluru',
          shortName: 'RCB',
          colorCode: '#d71920',
          logoUrl: 'https://cdn.example.com/rcb.png',
        },
        awayTeam: {
          id: '2',
          name: 'Mumbai Indians',
          shortName: 'MI',
          colorCode: '#004ba0',
          logoUrl: 'https://cdn.example.com/mi.png',
        },
      }),
    ).toEqual({
      matchId: '44',
      leagueName: 'IPL 2026',
      startTime: '2026-08-20T14:00:00.000Z',
      homeTeam: {
        id: '1',
        name: 'Royal Challengers Bengaluru',
        shortName: 'RCB',
        colorCode: '#d71920',
        logoUrl: 'https://cdn.example.com/rcb.png',
      },
      awayTeam: {
        id: '2',
        name: 'Mumbai Indians',
        shortName: 'MI',
        colorCode: '#004ba0',
        logoUrl: 'https://cdn.example.com/mi.png',
      },
    });
  });

  it('keeps optional team assets absent and rejects a match without an id', () => {
    expect(
      createPredictionScreenParams({
        id: 'match-1',
        homeTeam: { shortName: 'RCB' },
        awayTeam: { name: 'Mumbai Indians' },
      }),
    ).toEqual({
      matchId: 'match-1',
      leagueName: '',
      startTime: undefined,
      homeTeam: {
        id: '',
        name: 'RCB',
        shortName: 'RCB',
        colorCode: undefined,
        logoUrl: undefined,
      },
      awayTeam: {
        id: '',
        name: 'Mumbai Indians',
        shortName: 'Mumbai Indians',
        colorCode: undefined,
        logoUrl: undefined,
      },
    });
    expect(createPredictionScreenParams({ leagueName: 'IPL 2026' })).toBeNull();
  });
});

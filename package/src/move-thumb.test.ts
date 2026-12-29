import { getClosestThumbs, getThumbPositions, getTotal, moveThumb } from './move-thumb';

describe('move-thumb', () => {
  it('returns thumbs positions', () => {
    expect(getThumbPositions([4, 8, 4, 2])).toEqual([4, 12, 16]);
    expect(getThumbPositions([4])).toEqual([]);
  });

  it('returns all stacked thumbs', () => {
    expect(getClosestThumbs([4, 12, 16], 13)).toEqual([1]);
    expect(getClosestThumbs([4, 12, 12], 13)).toEqual([1, 2]);
  });

  it('changes only sections next to the thumb', () => {
    const values = [4, 8, 4, 2];
    const options = { values, step: 1, minRange: 0 };
    expect(moveThumb({ ...options, index: 0, target: 2 })).toEqual([2, 10, 4, 2]);
    expect(moveThumb({ ...options, index: 2, target: 17 })).toEqual([4, 8, 5, 1]);
    expect(values).toEqual([4, 8, 4, 2]);
  });

  it('stops at neighbors and respects minRange', () => {
    const options = { values: [4, 8, 4, 2], step: 1 };
    expect(moveThumb({ ...options, index: 0, target: 99, minRange: 0 })).toEqual([12, 0, 4, 2]);
    expect(moveThumb({ ...options, index: 1, target: -Infinity, minRange: 1 })).toEqual([
      4, 1, 11, 2,
    ]);
    expect(moveThumb({ ...options, index: 2, target: 14, minRange: 4 })).toEqual([4, 8, 4, 2]);
  });

  it('supports decimal steps and totals that are not a multiple of step', () => {
    expect(
      moveThumb({ values: [0.1, 0.9], index: 0, target: 0.3, step: 0.1, minRange: 0 })
    ).toEqual([0.3, 0.7]);
    expect(moveThumb({ values: [5, 5.4], index: 0, target: 11, step: 1, minRange: 0 })).toEqual([
      10.4, 0,
    ]);
  });

  it('never changes the total', () => {
    let values = [25, 25, 25, 25];
    for (let i = 0; i < 3000; i += 1) {
      const target = (i * 37.7) % 101;
      values = moveThumb({ values, index: i % 3, target, step: 0.1, minRange: 2 });
      expect(getTotal(values)).toBeCloseTo(100, 6);
      expect(Math.min(...values)).toBeGreaterThanOrEqual(2 - 1e-9);
    }
  });
});

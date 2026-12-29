/** Removes floating point noise, for example, `0.30000000000000004` => `0.3` */
function clean(value: number) {
  return Number(value.toPrecision(12));
}

export function getTotal(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0);
}

/** Position of each thumb measured from the start, there is one thumb less than sections */
export function getThumbPositions(values: number[]) {
  let sum = 0;
  return values.slice(0, -1).map((value) => {
    sum += value;
    return sum;
  });
}

/** Indices of the thumbs closest to the target, there are several when thumbs are stacked on top of each other */
export function getClosestThumbs(positions: number[], target: number) {
  const distances = positions.map((position) => Math.abs(position - target));
  const closest = positions[distances.indexOf(Math.min(...distances))];
  return positions.flatMap((position, index) => (position === closest ? [index] : []));
}

interface MoveThumbInput {
  values: number[];
  index: number;
  target: number;
  step: number;
  minRange: number;
}

/**
 * Moves one thumb to the target, thumb stops at its neighbors.
 * Only two sections next to the thumb change, the total always stays the same.
 */
export function moveThumb({ values, index, target, step, minRange }: MoveThumbInput) {
  const start = getTotal(values.slice(0, index));
  const end = start + values[index] + values[index + 1];
  const min = start + minRange;
  const max = end - minRange;

  if (min > max) {
    return values;
  }

  let position = Math.min(max, Math.max(min, Math.round(target / step) * step));

  // Limits are not required to be a multiple of step
  if (target <= min) {
    position = min;
  } else if (target >= max) {
    position = max;
  }

  return [
    ...values.slice(0, index),
    clean(position - start),
    clean(end - position),
    ...values.slice(index + 2),
  ];
}

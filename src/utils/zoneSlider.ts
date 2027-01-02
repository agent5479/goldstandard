/* ============================================================
   Pure math helpers for "Tap-a-Zone" histogram sliders
   ============================================================ */

export function snapSliderValue(
  raw: number,
  min: number,
  max: number,
  step: number
): number {
  const clamped = Math.max(min, Math.min(max, raw));
  const steps = Math.round((clamped - min) / step);
  return Math.max(min, Math.min(max, +(min + steps * step).toFixed(4)));
}

/**
 * Computes a [low, high] comfort window of radius `radius` centered on `center`,
 * shifting inward cleanly if either edge hits `min` or `max` so window width
 * stays consistent when possible.
 */
export function computeZoneAround(
  center: number,
  radius: number,
  min: number,
  max: number,
  step = 0.5
): [number, number] {
  const width = Math.min(max - min, Math.max(step, radius * 2));
  let low = center - width / 2;
  let high = center + width / 2;

  if (low < min) {
    low = min;
    high = min + width;
  } else if (high > max) {
    high = max;
    low = max - width;
  }

  const snappedLow = snapSliderValue(low, min, max, step);
  const snappedHigh = Math.max(snappedLow, snapSliderValue(high, min, max, step));
  return [snappedLow, snappedHigh];
}

/**
 * Pans an existing [low, high] window to center on `newCenter` while keeping
 * its exact width and clamping inside [min, max].
 */
export function panZoneTo(
  currentLow: number,
  currentHigh: number,
  newCenter: number,
  min: number,
  max: number,
  step = 0.5
): [number, number] {
  const width = Math.max(step, currentHigh - currentLow);
  return computeZoneAround(newCenter, width / 2, min, max, step);
}

/** Counts how many values fall inclusively inside [low, high]. */
export function countValuesInRange(
  values: readonly number[],
  low: number,
  high: number
): number {
  let count = 0;
  for (const v of values) {
    if (v >= low - 1e-6 && v <= high + 1e-6) count++;
  }
  return count;
}

/** Plain-English zone name for a selected range relative to [min, max]. */
export function describeZoneLabel(
  low: number,
  high: number,
  min: number,
  max: number
): string {
  if (low <= min + 1e-6 && high >= max - 1e-6) return 'Any';
  const span = Math.max(0.001, max - min);
  const midRatio = ((low + high) / 2 - min) / span;
  if (midRatio < 0.34) return 'Low';
  if (midRatio > 0.66) return 'High';
  return 'Moderate';
}

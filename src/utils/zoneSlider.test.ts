import { describe, expect, it } from 'vitest';
import {
  computeZoneAround,
  countValuesInRange,
  describeZoneLabel,
  panZoneTo,
} from './zoneSlider';

describe('zoneSlider math', () => {
  it('centers a ±2.0 window and clamps cleanly at both edges', () => {
    expect(computeZoneAround(5, 2, 1, 10, 0.5)).toEqual([3, 7]);
    expect(computeZoneAround(1.5, 2, 1, 10, 0.5)).toEqual([1, 5]);
    expect(computeZoneAround(9.5, 2, 1, 10, 0.5)).toEqual([6, 10]);
  });

  it('pans an existing window while preserving its width', () => {
    expect(panZoneTo(2, 5, 7, 1, 10, 0.5)).toEqual([5.5, 8.5]);
    expect(panZoneTo(2, 5, 9.5, 1, 10, 0.5)).toEqual([7, 10]);
  });

  it('counts values inside inclusive bounds accurately', () => {
    const vals = [1, 2.5, 4, 5.5, 7, 8.5, 10];
    expect(countValuesInRange(vals, 1, 10)).toBe(7);
    expect(countValuesInRange(vals, 2.5, 7)).toBe(4);
    expect(countValuesInRange(vals, 9, 9.5)).toBe(0);
  });

  it('returns plain-English zone labels', () => {
    expect(describeZoneLabel(1, 10, 1, 10)).toBe('Any');
    expect(describeZoneLabel(1, 4, 1, 10)).toBe('Low');
    expect(describeZoneLabel(3.5, 7.5, 1, 10)).toBe('Moderate');
    expect(describeZoneLabel(7, 10, 1, 10)).toBe('High');
  });
});

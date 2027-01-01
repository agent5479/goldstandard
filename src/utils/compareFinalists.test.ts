import { describe, expect, it } from 'vitest';
import { dogIntelligenceProfiles } from '../data/dogIntelligence';
import { compareFinalists } from './compareFinalists';

describe('compareFinalists', () => {
  it('surfaces real distinguishing factors between French Brittany and Vizsla', () => {
    const brittany = dogIntelligenceProfiles.find((p) => p.breed === 'French Brittany')!;
    const vizsla = dogIntelligenceProfiles.find((p) => p.breed === 'Vizsla')!;
    expect(brittany).toBeDefined();
    expect(vizsla).toBeDefined();

    const cmp = compareFinalists(brittany, vizsla, 'canine', 6);
    expect(cmp.topDifferences.length).toBeGreaterThanOrEqual(4);
    expect(cmp.topDifferences.length).toBeLessThanOrEqual(6);
    expect(cmp.headline.length).toBeGreaterThan(10);

    for (const diff of cmp.topDifferences) {
      expect(diff.absDelta).toBeGreaterThan(0);
      expect(['a', 'b']).toContain(diff.higherSide);
    }
  });

  it('uses human-mirror labels in human mode and omits NZD price', () => {
    const border = dogIntelligenceProfiles.find((p) => p.breed === 'Working Border Collie')!;
    const greyhound = dogIntelligenceProfiles.find((p) => p.breed === 'Greyhound')!;
    const cmp = compareFinalists(border, greyhound, 'human', 6);

    expect(cmp.allDifferences.some((d) => d.id === 'practical:price')).toBe(false);
    expect(cmp.allDifferences.some((d) => d.id === 'practical:coat')).toBe(false);
    expect(cmp.topDifferences.length).toBe(6);
  });
});

import { describe, expect, it } from 'vitest';
import { dogPersonalityProfiles } from './dogPersonalityCatalog';
import {
  computePersonalityRescueSuggestion,
  DEFAULT_PERSONALITY_STATE,
  filterAndRankPersonality,
  filterPersonalityProfiles,
  parsePersonalityHandoff,
  scorePersonalityAffinity,
  serializePersonalityHandoff,
} from './dogPersonalityFilterEngine';

describe('dogPersonalityFilterEngine', () => {
  it('returns the full catalog sorted by personalityRank when no filters are active', () => {
    const result = filterAndRankPersonality(dogPersonalityProfiles, DEFAULT_PERSONALITY_STATE);
    expect(result.length).toBe(dogPersonalityProfiles.length);
    expect(result[0]!.profile.personalityRank).toBe(1);
    expect(result[0]!.matchPercent).toBe(100);
  });

  it('filters cleanly by lineage, coat vibe, and size', () => {
    const crosses = filterPersonalityProfiles(dogPersonalityProfiles, {
      ...DEFAULT_PERSONALITY_STATE,
      lineage: 'crossbreed',
    });
    expect(crosses.length).toBeGreaterThan(0);
    expect(crosses.every((p) => p.isCrossbreed)).toBe(true);

    const lowShed = filterPersonalityProfiles(dogPersonalityProfiles, {
      ...DEFAULT_PERSONALITY_STATE,
      coatVibe: 'polished_low_shed',
    });
    expect(lowShed.length).toBeGreaterThan(0);
    expect(lowShed.every((p) => p.hypoallergenic)).toBe(true);

    const toys = filterPersonalityProfiles(dogPersonalityProfiles, {
      ...DEFAULT_PERSONALITY_STATE,
      sizes: ['toy'],
    });
    expect(toys.length).toBeGreaterThan(0);
    expect(toys.every((p) => p.sizeClass === 'toy')).toBe(true);
  });

  it('ranks midpoint-closest breeds highest with precision-weighted affinity', () => {
    const state = {
      ...DEFAULT_PERSONALITY_STATE,
      iqMin: 8.5,
      iqMax: 10,
      workloadMin: 7,
      workloadMax: 10,
    };
    const ranked = filterAndRankPersonality(dogPersonalityProfiles, state);
    expect(ranked.length).toBeGreaterThan(0);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1]!.matchPercent).toBeGreaterThanOrEqual(ranked[i]!.matchPercent);
    }

    const wideScore = scorePersonalityAffinity(ranked[0]!.profile, {
      ...DEFAULT_PERSONALITY_STATE,
      iqMin: 2,
      iqMax: 10,
    });
    expect(wideScore.matchedDimensions).toBe(1);
  });

  it('suggests relaxing the most restorative step on zero matches', () => {
    const impossible = {
      ...DEFAULT_PERSONALITY_STATE,
      sizes: ['toy' as const],
      workloadMin: 9.5,
      workloadMax: 10,
      iqMin: 9.5,
      iqMax: 10,
    };
    expect(filterPersonalityProfiles(dogPersonalityProfiles, impossible)).toHaveLength(0);
    const rescue = computePersonalityRescueSuggestion(dogPersonalityProfiles, impossible);
    expect(rescue).not.toBeNull();
    expect(rescue!.restoredCount).toBeGreaterThan(0);
  });

  it('round-trips URL handoff query params', () => {
    const subset = filterAndRankPersonality(dogPersonalityProfiles, {
      ...DEFAULT_PERSONALITY_STATE,
      lineage: 'crossbreed',
    });
    const href = serializePersonalityHandoff(subset, dogPersonalityProfiles.length, [
      subset[0]!.profile.slug,
      subset[1]!.profile.slug,
    ]);
    const url = new URL(href, 'https://example.com');
    const parsed = parsePersonalityHandoff(url.searchParams);
    expect(parsed.walkthroughSlugs?.size).toBe(subset.length);
    expect(parsed.pinnedSlugs).toEqual([subset[0]!.profile.slug, subset[1]!.profile.slug]);
  });
});

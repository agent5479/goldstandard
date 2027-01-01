import { describe, expect, it } from 'vitest';
import {
  INTELLIGENCE_DIMENSION_KEYS,
  NAMED_CROSS_BREEDS,
  findIntelligenceByBreedName,
  getNamedCrossParents,
} from './dogIntelligence';
import {
  dogPersonalityProfiles,
  findPersonalityProfileByName,
  findPersonalityProfileBySlug,
  PERSONALITY_CROSSBREED_COUNT,
  PERSONALITY_PUREBRED_COUNT,
} from './dogPersonalityCatalog';
import { getBreedSpiritReading } from './breedSpiritReadings';

describe('dogPersonalityCatalog', () => {
  it('combines all purebreds and named crosses without duplicates', () => {
    expect(PERSONALITY_PUREBRED_COUNT).toBeGreaterThan(180);
    expect(PERSONALITY_CROSSBREED_COUNT).toBe(NAMED_CROSS_BREEDS.size);
    expect(dogPersonalityProfiles.length).toBe(
      PERSONALITY_PUREBRED_COUNT + PERSONALITY_CROSSBREED_COUNT
    );

    const slugs = new Set(dogPersonalityProfiles.map((p) => p.slug));
    expect(slugs.size).toBe(dogPersonalityProfiles.length);
  });

  it('gives every profile valid 1-10 scores across all 14 dimensions', () => {
    for (const profile of dogPersonalityProfiles) {
      for (const dim of INTELLIGENCE_DIMENSION_KEYS) {
        const val = profile.scores[dim];
        expect(val).toBeGreaterThanOrEqual(1);
        expect(val).toBeLessThanOrEqual(10);
      }
      expect(profile.personalityRank).toBeGreaterThan(0);
    }
  });

  it('resolves two valid purebred parent profiles for every named cross', () => {
    for (const crossName of NAMED_CROSS_BREEDS) {
      const parents = getNamedCrossParents(crossName);
      expect(parents, `Missing parents for ${crossName}`).toBeDefined();
      expect(parents!.length).toBe(2);
      for (const parentName of parents!) {
        const resolved = findIntelligenceByBreedName(parentName);
        expect(resolved, `Could not resolve parent "${parentName}" for ${crossName}`).toBeDefined();
      }

      const catalogEntry = findPersonalityProfileByName(crossName);
      expect(catalogEntry).toBeDefined();
      expect(catalogEntry!.isCrossbreed).toBe(true);
      expect(catalogEntry!.parentBreeds).toEqual([parents![0], parents![1]]);
      expect(findPersonalityProfileBySlug(catalogEntry!.slug)?.breed).toBe(crossName);
    }
  });

  it('provides a Spirit Reading for every catalog profile', () => {
    for (const profile of dogPersonalityProfiles) {
      const reading = getBreedSpiritReading(profile.breed);
      expect(reading, `Missing spirit reading for ${profile.breed}`).toBeDefined();
      expect(reading!.epithet.length).toBeGreaterThan(0);
    }
  });

  it('derives instinctSegments from instinctScores so French Brittany & Vizsla both show scent + retrieve', () => {
    for (const name of ['French Brittany', 'Vizsla', 'American Brittany']) {
      const prof = findPersonalityProfileByName(name)!;
      const keys = prof.instinctSegments.map((s) => s.key);
      expect(keys, `${name} should include scent`).toContain('scent');
      expect(keys, `${name} should include retrieve`).toContain('retrieve');
    }

    // Ensure no breed with 2+ strong working instincts (>= 7.5) collapses to a single segment
    for (const prof of dogPersonalityProfiles) {
      if (prof.isCrossbreed) continue;
      const strongWorking = (
        Object.entries(prof.instinctScores) as [string, number][]
      ).filter(([k, v]) => k !== 'companion' && v >= 7.5);
      if (strongWorking.length >= 2) {
        expect(
          prof.instinctSegments.length,
          `${prof.breed} has ${strongWorking.length} working instincts >= 7.5 but only ${prof.instinctSegments.length} segment(s)`
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

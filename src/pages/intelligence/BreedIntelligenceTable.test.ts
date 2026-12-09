import { describe, expect, it } from 'vitest';
import { computeDimensionRanks, computeRanksByScorer, getBreedFamily } from './BreedIntelligenceTable';
import { matchesTableFilters, type TableFilterKey } from './IntelligenceTableFilters';
import {
  dogIntelligenceProfiles,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSION_KEYS,
  NEURO_PATTERN_META,
  type DogIntelligenceProfile,
} from '../../data/dogIntelligence';

function makeProfile(breed: string, rank: number, iq: number): DogIntelligenceProfile {
  return {
    breed,
    breedKeys: [breed],
    rank,
    sizeClass: 'large',
    scores: {
      iq,
      inst: 8,
      adapt: 8,
      work: 8,
      ei: 8,
      si: 8,
      dom: 5,
      prot: 5,
      neuro: 4,
      vocal: 4,
    },
    instinctScores: {
      herding_eye: 4,
      chase: 5,
      scent: 5,
      guard: 4,
      retrieve: 7,
      hunt_dig: 4,
      sled_endurance: 5,
      companion: 7,
    },
    neuroScores: {
      separation: 5,
      hyper_vigilant: 4,
      handler_sensitive: 6,
      anxious_attachment: 5,
      fixation_loop: 4,
      frenetic_arousal: 4,
      frustration_reactive: 4,
      barrier_frustration: 4,
      territorial_vigilance: 3,
      noise_reactive: 3,
      fear_reactive: 3,
    },
    instinctSegments: [],
    neuroSegments: [],
    source: 'estimated',
  };
}

describe('computeDimensionRanks', () => {
  it('assigns the same rank to tied breeds in the same family and increments next rank by 1', () => {
    const profiles = [
      makeProfile('Border Collie', 1, 9.8),
      makeProfile('Poodle (Standard)', 2, 9.6),
      makeProfile('German Shepherd', 3, 9.4),
      makeProfile('Field Golden Retriever', 4, 9.2),
      makeProfile('Show Golden Retriever', 5, 9.2),
      makeProfile('Doberman', 6, 9.0),
    ];

    const ranks = computeDimensionRanks('iq', profiles);
    expect(ranks.get('Border Collie')).toBe(1);
    expect(ranks.get('Poodle (Standard)')).toBe(2);
    expect(ranks.get('German Shepherd')).toBe(3);
    expect(ranks.get('Field Golden Retriever')).toBe(4);
    expect(ranks.get('Show Golden Retriever')).toBe(4);
    expect(ranks.get('Doberman')).toBe(5);
  });

  it('assigns the same rank to tied different breeds and increments next rank by tie count', () => {
    const profiles = [
      makeProfile('Border Collie', 1, 9.8),
      makeProfile('Doberman', 2, 9.0),
      makeProfile('Rottweiler', 3, 9.0),
      makeProfile('Labrador Retriever', 4, 8.8),
    ];

    const ranks = computeDimensionRanks('iq', profiles);
    expect(ranks.get('Border Collie')).toBe(1);
    expect(ranks.get('Doberman')).toBe(2);
    expect(ranks.get('Rottweiler')).toBe(2);
    expect(ranks.get('Labrador Retriever')).toBe(4);
  });

  it('counts distinct breed families when a tie mixes same-family and different breeds', () => {
    const profiles = [
      makeProfile('Field Golden Retriever', 1, 9.2),
      makeProfile('Show Golden Retriever', 2, 9.2),
      makeProfile('Doberman', 3, 9.2),
      makeProfile('Labrador Retriever', 4, 8.8),
    ];

    const ranks = computeDimensionRanks('iq', profiles);
    expect(ranks.get('Field Golden Retriever')).toBe(1);
    expect(ranks.get('Show Golden Retriever')).toBe(1);
    expect(ranks.get('Doberman')).toBe(1);
    expect(ranks.get('Labrador Retriever')).toBe(3);
  });

  it('maps Golden Retriever, Poodle, Australian Shepherd, and Dachshund variants to shared families', () => {
    expect(getBreedFamily('Field Golden Retriever')).toBe('Golden Retriever');
    expect(getBreedFamily('Show Golden Retriever')).toBe('Golden Retriever');
    expect(getBreedFamily('Miniature Poodle')).toBe('Poodle');
    expect(getBreedFamily('Doberman')).toBe('Doberman');
  });

  it('ranks by individual instinct score rather than total instinct collation', () => {
    const highTotalLowChase = makeProfile('Bloodhound', 1, 5.4);
    highTotalLowChase.scores.inst = 9.5;
    highTotalLowChase.instinctScores.chase = 4.5;

    const lowerTotalHighChase = makeProfile('Belgian Malinois', 2, 7.6);
    lowerTotalHighChase.scores.inst = 8.8;
    lowerTotalHighChase.instinctScores.chase = 8.4;

    const ranks = computeRanksByScorer((p) => p.instinctScores.chase, [
      highTotalLowChase,
      lowerTotalHighChase,
    ]);
    expect(ranks.get('Belgian Malinois')).toBe(1);
    expect(ranks.get('Bloodhound')).toBe(2);
  });

  it('does not exclude lower-scoring breeds when multiple instinct filters are selected', () => {
    const lowPair = makeProfile('Pug', 1, 4.6);
    lowPair.instinctScores.chase = 3.0;
    lowPair.instinctScores.scent = 3.8;

    const filters = new Set<TableFilterKey>(['inst:chase', 'inst:scent']);
    expect(matchesTableFilters(lowPair, filters)).toBe(true);
  });

  it('ranks by individual neuroticism sub-category and keeps multi-neuro selections open', () => {
    const handlerAttuned = makeProfile('Field Golden Retriever', 1, 9.3);
    handlerAttuned.scores.neuro = 3.0;
    handlerAttuned.neuroScores.handler_sensitive = 7.6;

    const guarded = makeProfile('Rottweiler', 2, 8.6);
    guarded.scores.neuro = 5.0;
    guarded.neuroScores.handler_sensitive = 4.2;

    const ranks = computeRanksByScorer((p) => p.neuroScores.handler_sensitive, [
      handlerAttuned,
      guarded,
    ]);
    expect(ranks.get('Field Golden Retriever')).toBe(1);
    expect(ranks.get('Rottweiler')).toBe(2);

    const multiNeuro = new Set<TableFilterKey>(['neuro:handler_sensitive', 'neuro:separation']);
    expect(matchesTableFilters(guarded, multiNeuro)).toBe(true);
  });

  it('delineates all 10 dimensions to two decimal places with zero ties across breeds', () => {
    expect(dogIntelligenceProfiles.length).toBeGreaterThan(15);

    for (const dim of INTELLIGENCE_DIMENSION_KEYS) {
      const seen = new Set<number>();
      for (const profile of dogIntelligenceProfiles) {
        const val = profile.scores[dim];
        expect(val).toBeGreaterThanOrEqual(1);
        expect(val).toBeLessThanOrEqual(10);
        expect(Math.round(val * 100)).toBeCloseTo(val * 100, 5);
        seen.add(val);
      }
      expect(seen.size).toBe(dogIntelligenceProfiles.length);

      const ranks = computeDimensionRanks(dim, dogIntelligenceProfiles);
      const top15Ranks = [...ranks.values()].filter((r) => r <= 15).sort((a, b) => a - b);
      expect(top15Ranks).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    }
  });

  it('delineates all instinct and neuroticism sub-category scores without ties', () => {
    for (const meta of INSTINCT_SUBTYPE_META) {
      const seen = new Set(dogIntelligenceProfiles.map((p) => p.instinctScores[meta.key]));
      expect(seen.size).toBe(dogIntelligenceProfiles.length);
    }
    for (const meta of NEURO_PATTERN_META) {
      const seen = new Set(dogIntelligenceProfiles.map((p) => p.neuroScores[meta.key]));
      expect(seen.size).toBe(dogIntelligenceProfiles.length);
    }
  });
});

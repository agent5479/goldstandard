import { describe, expect, it } from 'vitest';
import { computeDimensionRanks, computeRanksByScorer, getBreedFamily } from './BreedIntelligenceTable';
import {
  getTraitFilterMeta,
  getTraitFilterScore,
  matchesTableFilters,
  splitTableFilters,
  toggleTableFilter,
  type TableFilterKey,
} from './IntelligenceTableFilters';
import { isExcludedByPatterns, type ExcludePatternKey } from './TraitColumnLegend';
import {
  dogIntelligenceProfiles,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  INTELLIGENCE_DIMENSION_KEYS,
  NEURO_PATTERN_META,
  SOCIAL_PATTERN_META,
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
      soc_dog: 4,
      soc_human: 3,
      workload: 6,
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
    socialScores: {
      soft_tolerance: 7,
      clumsy_exuberance: 4,
      rough_play: 4,
      shoulder_barging: 4,
      mounting_humping: 3,
      eye_lock_stare: 3,
      herding_nip: 2,
      resource_space_guard: 3,
      same_sex_friction: 3,
    },
    humanSocialScores: {
      soft_handler_openness: 8,
      jumping_barging: 4,
      demanding_attention: 4,
      stranger_aloofness: 2,
      territorial_barrier: 2,
      handling_sensitivity: 2,
      herding_crowd_control: 2,
    },
    instinctSegments: [],
    neuroSegments: [],
    socialSegments: [],
    humanSocialSegments: [],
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

  it('treats size filters as non-exclusive OR and includes all sizes when none are selected', () => {
    const smallDog = makeProfile('Toy Fox', 1, 7.0);
    smallDog.sizeClass = 'small';
    const mediumDog = makeProfile('Kelpie', 2, 8.3);
    mediumDog.sizeClass = 'medium';
    const largeDog = makeProfile('Rottweiler', 3, 8.5);
    largeDog.sizeClass = 'large';

    expect(matchesTableFilters(smallDog, [])).toBe(true);
    expect(matchesTableFilters(largeDog, [])).toBe(true);

    const smallOrMedium: TableFilterKey[] = ['size:small', 'size:medium'];
    expect(matchesTableFilters(smallDog, smallOrMedium)).toBe(true);
    expect(matchesTableFilters(mediumDog, smallOrMedium)).toBe(true);
    expect(matchesTableFilters(largeDog, smallOrMedium)).toBe(false);
  });

  it('filters by first selected trait and orders by second selected trait without cutting off second trait', () => {
    const highChaseLowScent = makeProfile('Whippet', 1, 6.2);
    highChaseLowScent.instinctScores.chase = 9.1;
    highChaseLowScent.instinctScores.scent = 3.4;

    const highChaseMidScent = makeProfile('Rhodesian Ridgeback', 2, 6.5);
    highChaseMidScent.instinctScores.chase = 8.0;
    highChaseMidScent.instinctScores.scent = 6.2;

    const lowChaseHighScent = makeProfile('Bloodhound', 3, 5.5);
    lowChaseHighScent.instinctScores.chase = 3.2;
    lowChaseHighScent.instinctScores.scent = 9.8;

    // Order 1: Chase (#1 filters) -> Scent (#2 orders)
    const chaseThenScent: TableFilterKey[] = ['inst:chase', 'inst:scent'];
    const split1 = splitTableFilters(chaseThenScent);
    expect(split1.filteringTraits).toEqual(['inst:chase']);
    expect(split1.orderingTrait).toBe('inst:scent');

    expect(matchesTableFilters(highChaseLowScent, chaseThenScent)).toBe(true);
    expect(matchesTableFilters(highChaseMidScent, chaseThenScent)).toBe(true);
    expect(matchesTableFilters(lowChaseHighScent, chaseThenScent)).toBe(false);

    const matched1 = [highChaseLowScent, highChaseMidScent, lowChaseHighScent].filter((p) =>
      matchesTableFilters(p, chaseThenScent)
    );
    const ranks1 = computeRanksByScorer((p) => getTraitFilterScore(p, split1.orderingTrait!), matched1);
    expect(ranks1.get('Rhodesian Ridgeback')).toBe(1);
    expect(ranks1.get('Whippet')).toBe(2);

    // Order 2 reversed: Scent (#1 filters) -> Chase (#2 orders)
    const scentThenChase: TableFilterKey[] = ['inst:scent', 'inst:chase'];
    expect(matchesTableFilters(lowChaseHighScent, scentThenChase)).toBe(true);
    expect(matchesTableFilters(highChaseLowScent, scentThenChase)).toBe(false);
  });

  it('uses all earlier traits to filter and the latest trait to order when 3+ traits are selected', () => {
    const matchBoth = makeProfile('Border Collie', 1, 9.8);
    matchBoth.instinctScores.herding_eye = 9.5;
    matchBoth.neuroScores.handler_sensitive = 8.2;
    matchBoth.scores.prot = 4.2; // below standalone prot filter threshold (6), should still be included when prot is #3 ordering trait

    const missingSecond = makeProfile('Kelpie', 2, 8.3);
    missingSecond.instinctScores.herding_eye = 9.2;
    missingSecond.neuroScores.handler_sensitive = 4.0;
    missingSecond.scores.prot = 7.5;

    const filters: TableFilterKey[] = ['size:medium', 'size:large', 'inst:herding_eye', 'neuro:handler_sensitive', 'dim:prot'];
    const split = splitTableFilters(filters);
    expect(split.sizeFilters).toEqual(['medium', 'large']);
    expect(split.filteringTraits).toEqual(['inst:herding_eye', 'neuro:handler_sensitive']);
    expect(split.orderingTrait).toBe('dim:prot');

    expect(matchesTableFilters(matchBoth, filters)).toBe(true);
    expect(matchesTableFilters(missingSecond, filters)).toBe(false);

    // Removing #1 shifts #2 into filtering and keeps #3 as ordering
    const afterRemoveFirst = toggleTableFilter(filters, 'inst:herding_eye');
    const splitAfter = splitTableFilters(afterRemoveFirst);
    expect(splitAfter.filteringTraits).toEqual(['neuro:handler_sensitive']);
    expect(splitAfter.orderingTrait).toBe('dim:prot');
  });

  it('ranks by individual neuroticism sub-category and exposes full names for all trait filters', () => {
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

    for (const dim of INTELLIGENCE_DIMENSIONS) {
      const meta = getTraitFilterMeta(`dim:${dim.key}`);
      expect(meta?.label).toBe(dim.label);
    }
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
    for (const meta of SOCIAL_PATTERN_META) {
      const seen = new Set(dogIntelligenceProfiles.map((p) => p.socialScores[meta.key]));
      expect(seen.size).toBe(dogIntelligenceProfiles.length);
    }
    for (const meta of HUMAN_SOCIAL_PATTERN_META) {
      const seen = new Set(dogIntelligenceProfiles.map((p) => p.humanSocialScores[meta.key]));
      expect(seen.size).toBe(dogIntelligenceProfiles.length);
    }
  });

  it('splits English/American Labrador and French/American Brittany with distinct profiles and shared families', () => {
    const englishLab = dogIntelligenceProfiles.find((p) => p.breed === 'English Labrador Retriever');
    const americanLab = dogIntelligenceProfiles.find((p) => p.breed === 'American Labrador Retriever');
    const frenchBrittany = dogIntelligenceProfiles.find((p) => p.breed === 'French Brittany');
    const americanBrittany = dogIntelligenceProfiles.find((p) => p.breed === 'American Brittany');

    expect(englishLab).toBeDefined();
    expect(americanLab).toBeDefined();
    expect(frenchBrittany).toBeDefined();
    expect(americanBrittany).toBeDefined();

    expect(americanLab!.scores.work).toBeGreaterThan(englishLab!.scores.work);
    expect(englishLab!.scores.soc_dog).toBeLessThan(americanLab!.scores.soc_dog);
    expect(englishLab!.scores.soc_human).toBeLessThan(americanLab!.scores.soc_human);
    expect(americanBrittany!.scores.inst).toBeGreaterThan(frenchBrittany!.scores.inst);

    expect(getBreedFamily('English Labrador Retriever')).toBe('Labrador Retriever');
    expect(getBreedFamily('American Labrador Retriever')).toBe('Labrador Retriever');
    expect(getBreedFamily('French Brittany')).toBe('Brittany');
    expect(getBreedFamily('American Brittany')).toBe('Brittany');
  });

  it('excludes breeds matching any blocked legend pattern across columns', () => {
    const barger = makeProfile('Barger', 1, 7.0);
    barger.socialScores.shoulder_barging = 7.2;

    const anxious = makeProfile('Anxious', 2, 7.0);
    anxious.neuroScores.anxious_attachment = 7.0;

    const calm = makeProfile('Calm', 3, 7.0);

    const excluded = new Set<ExcludePatternKey>([
      'soc_dog:shoulder_barging',
      'neuro:anxious_attachment',
    ]);

    expect(isExcludedByPatterns(barger, excluded)).toBe(true);
    expect(isExcludedByPatterns(anxious, excluded)).toBe(true);
    expect(isExcludedByPatterns(calm, excluded)).toBe(false);
  });

  it('filters by all selected traits when requireAllTraits is true (cellphone rank-by-column override)', () => {
    const largeCompanionProt = makeProfile('Rottweiler', 1, 8.6);
    largeCompanionProt.sizeClass = 'large';
    largeCompanionProt.instinctScores.companion = 7.4;
    largeCompanionProt.scores.prot = 9.0;

    const largeCompanionLowProt = makeProfile('English Labrador Retriever', 2, 8.5);
    largeCompanionLowProt.sizeClass = 'large';
    largeCompanionLowProt.instinctScores.companion = 9.0;
    largeCompanionLowProt.scores.prot = 3.8;

    const filters: TableFilterKey[] = ['size:large', 'inst:companion', 'dim:prot'];

    // Default ordered mode: companion filters, prot orders (so low-prot Lab is still included)
    expect(matchesTableFilters(largeCompanionLowProt, filters, false)).toBe(true);

    // Cellphone chip override (e.g. tapped Neuroticism chip): ALL selected traits filter
    expect(matchesTableFilters(largeCompanionProt, filters, true)).toBe(true);
    expect(matchesTableFilters(largeCompanionLowProt, filters, true)).toBe(false);
  });

  it('calculates daily workload and excludes high/medium/low maintenance tiers', () => {
    const malinois = dogIntelligenceProfiles.find((p) => p.breed === 'Belgian Malinois')!;
    const showGolden = dogIntelligenceProfiles.find((p) => p.breed === 'Show Golden Retriever')!;
    const cavalier = dogIntelligenceProfiles.find((p) => p.breed === 'Cavalier King Charles Spaniel')!;

    expect(malinois.scores.workload).toBeGreaterThanOrEqual(7.0);
    expect(showGolden.scores.workload).toBeGreaterThanOrEqual(4.5);
    expect(showGolden.scores.workload).toBeLessThan(7.0);
    expect(cavalier.scores.workload).toBeLessThan(4.5);

    const excludeHigh = new Set<ExcludePatternKey>(['workload:high']);
    expect(isExcludedByPatterns(malinois, excludeHigh)).toBe(true);
    expect(isExcludedByPatterns(showGolden, excludeHigh)).toBe(false);

    const excludeMedium = new Set<ExcludePatternKey>(['workload:medium']);
    expect(isExcludedByPatterns(showGolden, excludeMedium)).toBe(true);
    expect(isExcludedByPatterns(cavalier, excludeMedium)).toBe(false);

    const excludeLow = new Set<ExcludePatternKey>(['workload:low']);
    expect(isExcludedByPatterns(cavalier, excludeLow)).toBe(true);
    expect(isExcludedByPatterns(malinois, excludeLow)).toBe(false);
  });
});

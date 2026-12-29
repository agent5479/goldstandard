/* ============================================================
   Filter, Live Affinity Scoring & URL Handoff Engine
   for /dog-personality ("Which Dog Are You?")
   ============================================================ */

import type { SizeClass } from './breedSizeGrades';
import {
  COAT_COLOR_BY_KEY,
  type CoatColor,
} from './breedIdentity';
import type {
  AgilityPattern,
  HumanSocialPattern,
  InstinctSubtype,
  NeuroPattern,
  RiskFactor,
  SocialPattern,
  TrainingCurrency,
} from './dogIntelligence';
import type { PersonalityBreedProfile } from './dogPersonalityCatalog';
import {
  getHumanCurrencyLabel,
  getHumanDimLabel,
  getHumanRiskLabel,
  PERSONALITY_AGILITY_META,
  PERSONALITY_CURRENCY_META,
  PERSONALITY_DIMENSION_MAP,
  PERSONALITY_GUEST_SOCIAL_META,
  PERSONALITY_INSTINCT_META,
  PERSONALITY_NEURO_META,
  PERSONALITY_PEER_SOCIAL_META,
  PERSONALITY_RISK_META,
  PERSONALITY_STEPS,
  type PersonalityStepId,
} from './dogPersonalityVocabulary';

export type RangeMap<K extends string> = Partial<Record<K, [number, number]>>;
export type CoatVibeFilter = 'any' | 'polished_low_shed' | 'classic_shed';
export type LineageFilter = 'all' | 'purebred' | 'crossbreed';

export interface PersonalityWalkthroughState {
  sizes: SizeClass[];
  colors: CoatColor[];
  coatVibe: CoatVibeFilter;
  lineage: LineageFilter;
  workloadMin: number;
  workloadMax: number;
  instMin: number;
  instMax: number;
  iqMin: number;
  iqMax: number;
  adaptMin: number;
  adaptMax: number;
  eiMin: number;
  eiMax: number;
  siMin: number;
  siMax: number;
  domMin: number;
  domMax: number;
  protMin: number;
  protMax: number;
  vocalMin: number;
  vocalMax: number;
  agilMin: number;
  agilMax: number;
  neuroMin: number;
  neuroMax: number;
  socDogMin: number;
  socDogMax: number;
  socHumanMin: number;
  socHumanMax: number;
  workMin: number;
  workMax: number;
  companionMin: number;
  companionMax: number;
  instinctRange: RangeMap<InstinctSubtype>;
  agilityStyleRange: RangeMap<AgilityPattern>;
  neuroRange: RangeMap<NeuroPattern>;
  dogPatternRange: RangeMap<SocialPattern>;
  humanPatternRange: RangeMap<HumanSocialPattern>;
  currencyRange: RangeMap<TrainingCurrency>;
  riskRange: RangeMap<RiskFactor>;
}

export const DEFAULT_PERSONALITY_STATE: PersonalityWalkthroughState = {
  sizes: [],
  colors: [],
  coatVibe: 'any',
  lineage: 'all',
  workloadMin: 1,
  workloadMax: 10,
  instMin: 1,
  instMax: 10,
  iqMin: 1,
  iqMax: 10,
  adaptMin: 1,
  adaptMax: 10,
  eiMin: 1,
  eiMax: 10,
  siMin: 1,
  siMax: 10,
  domMin: 1,
  domMax: 10,
  protMin: 1,
  protMax: 10,
  vocalMin: 1,
  vocalMax: 10,
  agilMin: 1,
  agilMax: 10,
  neuroMin: 1,
  neuroMax: 10,
  socDogMin: 1,
  socDogMax: 10,
  socHumanMin: 1,
  socHumanMax: 10,
  workMin: 1,
  workMax: 10,
  companionMin: 1,
  companionMax: 10,
  instinctRange: {},
  agilityStyleRange: {},
  neuroRange: {},
  dogPatternRange: {},
  humanPatternRange: {},
  currencyRange: {},
  riskRange: {},
};

export interface AffinityScore {
  matchPercent: number;
  highlights: string[];
  matchedDimensions: number;
}

export interface ScoredPersonalityProfile {
  profile: PersonalityBreedProfile;
  matchPercent: number;
  highlights: string[];
  matchedDimensions: number;
}

export interface PersonalityRescueSuggestion {
  stepId: PersonalityStepId;
  stepTitle: string;
  restoredCount: number;
}

function isRangeActive(range: [number, number] | undefined): range is [number, number] {
  return Boolean(range && (range[0] > 1 || range[1] < 10));
}

function hasRangeMapFilter(map: Partial<Record<string, [number, number]>>): boolean {
  return Object.values(map).some((r) => isRangeActive(r));
}

function matchesRangeMap<K extends string>(
  scores: Record<K, number>,
  ranges: RangeMap<K>
): boolean {
  for (const [k, range] of Object.entries(ranges) as [K, [number, number] | undefined][]) {
    if (!isRangeActive(range)) continue;
    const val = scores[k] ?? 0;
    if (val < range[0] || val > range[1]) return false;
  }
  return true;
}

export function omitRangeKey<K extends string, V>(
  map: Partial<Record<K, V>>,
  key: K
): Partial<Record<K, V>> {
  if (!(key in map)) return map;
  const copy = { ...map };
  delete copy[key];
  return copy;
}

export function resetPersonalityStepState(
  stepId: PersonalityStepId,
  s: PersonalityWalkthroughState
): PersonalityWalkthroughState {
  switch (stepId) {
    case 'presence':
      return { ...s, sizes: [], coatVibe: 'any', lineage: 'all' };
    case 'colors':
      return { ...s, colors: [] };
    case 'battery':
      return { ...s, workloadMin: 1, workloadMax: 10, instMin: 1, instMax: 10 };
    case 'obsessions':
      return { ...s, instinctRange: {}, companionMin: 1, companionMax: 10 };
    case 'mind':
      return {
        ...s,
        iqMin: 1,
        iqMax: 10,
        adaptMin: 1,
        adaptMax: 10,
        eiMin: 1,
        eiMax: 10,
        siMin: 1,
        siMax: 10,
      };
    case 'energy':
      return {
        ...s,
        domMin: 1,
        domMax: 10,
        protMin: 1,
        protMax: 10,
        vocalMin: 1,
        vocalMax: 10,
      };
    case 'movement':
      return { ...s, agilMin: 1, agilMax: 10, agilityStyleRange: {} };
    case 'overthinking':
      return { ...s, neuroMin: 1, neuroMax: 10, neuroRange: {} };
    case 'social':
      return {
        ...s,
        socDogMin: 1,
        socDogMax: 10,
        socHumanMin: 1,
        socHumanMax: 10,
        dogPatternRange: {},
        humanPatternRange: {},
      };
    case 'motivations':
      return {
        ...s,
        workMin: 1,
        workMax: 10,
        currencyRange: {},
        riskRange: {},
      };
  }
}

export function hasSelectionOnPersonalityStep(
  stepId: PersonalityStepId,
  s: PersonalityWalkthroughState
): boolean {
  switch (stepId) {
    case 'presence':
      return (
        s.sizes.length > 0 ||
        s.coatVibe !== 'any' ||
        s.lineage !== 'all'
      );
    case 'colors':
      return s.colors.length > 0;
    case 'battery':
      return s.workloadMin > 1 || s.workloadMax < 10 || s.instMin > 1 || s.instMax < 10;
    case 'obsessions':
      return (
        hasRangeMapFilter(s.instinctRange) || s.companionMin > 1 || s.companionMax < 10
      );
    case 'mind':
      return (
        s.iqMin > 1 ||
        s.iqMax < 10 ||
        s.adaptMin > 1 ||
        s.adaptMax < 10 ||
        s.eiMin > 1 ||
        s.eiMax < 10 ||
        s.siMin > 1 ||
        s.siMax < 10
      );
    case 'energy':
      return (
        s.domMin > 1 ||
        s.domMax < 10 ||
        s.protMin > 1 ||
        s.protMax < 10 ||
        s.vocalMin > 1 ||
        s.vocalMax < 10
      );
    case 'movement':
      return s.agilMin > 1 || s.agilMax < 10 || hasRangeMapFilter(s.agilityStyleRange);
    case 'overthinking':
      return s.neuroMin > 1 || s.neuroMax < 10 || hasRangeMapFilter(s.neuroRange);
    case 'social':
      return (
        s.socDogMin > 1 ||
        s.socDogMax < 10 ||
        s.socHumanMin > 1 ||
        s.socHumanMax < 10 ||
        hasRangeMapFilter(s.dogPatternRange) ||
        hasRangeMapFilter(s.humanPatternRange)
      );
    case 'motivations':
      return (
        s.workMin > 1 ||
        s.workMax < 10 ||
        hasRangeMapFilter(s.currencyRange) ||
        hasRangeMapFilter(s.riskRange)
      );
  }
}

export function hasAnyPersonalitySelection(s: PersonalityWalkthroughState): boolean {
  return PERSONALITY_STEPS.some((step) => hasSelectionOnPersonalityStep(step.id, s));
}

export function filterPersonalityProfiles(
  profiles: PersonalityBreedProfile[],
  s: PersonalityWalkthroughState
): PersonalityBreedProfile[] {
  return profiles.filter((p) => {
    if (s.sizes.length > 0 && !s.sizes.includes(p.sizeClass)) return false;
    if (s.colors.length > 0 && !s.colors.some((c) => p.coatColors.includes(c))) return false;
    if (s.coatVibe === 'polished_low_shed' && !p.hypoallergenic) return false;
    if (s.coatVibe === 'classic_shed' && p.hypoallergenic) return false;
    if (s.lineage === 'purebred' && p.isCrossbreed) return false;
    if (s.lineage === 'crossbreed' && !p.isCrossbreed) return false;

    if (p.scores.workload < s.workloadMin || p.scores.workload > s.workloadMax) return false;
    if (p.scores.inst < s.instMin || p.scores.inst > s.instMax) return false;
    if (p.scores.iq < s.iqMin || p.scores.iq > s.iqMax) return false;
    if (p.scores.adapt < s.adaptMin || p.scores.adapt > s.adaptMax) return false;
    if (p.scores.ei < s.eiMin || p.scores.ei > s.eiMax) return false;
    if (p.scores.si < s.siMin || p.scores.si > s.siMax) return false;
    if (p.scores.dom < s.domMin || p.scores.dom > s.domMax) return false;
    if (p.scores.prot < s.protMin || p.scores.prot > s.protMax) return false;
    if (p.scores.vocal < s.vocalMin || p.scores.vocal > s.vocalMax) return false;
    if (p.scores.agil < s.agilMin || p.scores.agil > s.agilMax) return false;
    if (p.scores.neuro < s.neuroMin || p.scores.neuro > s.neuroMax) return false;
    if (p.scores.soc_dog < s.socDogMin || p.scores.soc_dog > s.socDogMax) return false;
    if (p.scores.soc_human < s.socHumanMin || p.scores.soc_human > s.socHumanMax) return false;
    if (p.scores.work < s.workMin || p.scores.work > s.workMax) return false;
    if (
      p.instinctScores.companion < s.companionMin ||
      p.instinctScores.companion > s.companionMax
    ) {
      return false;
    }

    if (!matchesRangeMap(p.instinctScores, s.instinctRange)) return false;
    if (!matchesRangeMap(p.agilityScores, s.agilityStyleRange)) return false;
    if (!matchesRangeMap(p.neuroScores, s.neuroRange)) return false;
    if (!matchesRangeMap(p.socialScores, s.dogPatternRange)) return false;
    if (!matchesRangeMap(p.humanSocialScores, s.humanPatternRange)) return false;
    if (!matchesRangeMap(p.currencyScores, s.currencyRange)) return false;
    if (!matchesRangeMap(p.riskScores, s.riskRange)) return false;

    return true;
  });
}

/**
 * Precision-weighted affinity score against active slider windows.
 * Untouched sliders (1–10) apply zero bias.
 */
export function scorePersonalityAffinity(
  profile: PersonalityBreedProfile,
  s: PersonalityWalkthroughState
): AffinityScore {
  let weightedFit = 0;
  let totalWeight = 0;
  let matchedDimensions = 0;
  const candidateHighlights: { fit: number; weight: number; text: string }[] = [];

  const evalRange = (val: number, lo: number, hi: number, label: string, customText?: string) => {
    if (lo <= 1 && hi >= 10) return;
    const width = Math.max(0.5, hi - lo);
    const midpoint = (lo + hi) / 2;
    const weight = 1 + (9 - Math.min(9, width)) / 9;
    const dist = Math.abs(val - midpoint);
    const fit = Math.max(0, Math.min(1, 1 - dist / 4.5));
    weightedFit += fit * weight;
    totalWeight += weight;
    matchedDimensions += 1;
    candidateHighlights.push({
      fit,
      weight,
      text: customText ?? `${label} (${val.toFixed(1)}/10 hits your ${lo.toFixed(1)}–${hi.toFixed(1)} zone)`,
    });
  };

  if (s.sizes.length > 0) {
    const ok = s.sizes.includes(profile.sizeClass);
    weightedFit += ok ? 1.2 : 0;
    totalWeight += 1.2;
    matchedDimensions += 1;
  }

  if (s.colors.length > 0) {
    const matchedColors = s.colors.filter((c) => profile.coatColors.includes(c));
    const ok = matchedColors.length > 0;
    weightedFit += ok ? 1.15 : 0;
    totalWeight += 1.15;
    matchedDimensions += 1;
    if (ok) {
      const label = COAT_COLOR_BY_KEY.get(matchedColors[0]!)?.label ?? matchedColors[0]!;
      candidateHighlights.push({
        fit: 1,
        weight: 1.15,
        text: `Coat palette match: ${label} (${profile.coatColorNote})`,
      });
    }
  }

  if (s.coatVibe !== 'any') {
    const ok =
      s.coatVibe === 'polished_low_shed' ? profile.hypoallergenic : !profile.hypoallergenic;
    weightedFit += ok ? 1 : 0;
    totalWeight += 1;
    matchedDimensions += 1;
  }

  if (s.lineage !== 'all') {
    const ok = s.lineage === 'purebred' ? !profile.isCrossbreed : profile.isCrossbreed;
    weightedFit += ok ? 0.9 : 0;
    totalWeight += 0.9;
    matchedDimensions += 1;
  }

  const primaryBounds: [number, number, number, string][] = [
    [profile.scores.workload, s.workloadMin, s.workloadMax, getHumanDimLabel('workload')],
    [profile.scores.inst, s.instMin, s.instMax, getHumanDimLabel('inst')],
    [profile.scores.iq, s.iqMin, s.iqMax, getHumanDimLabel('iq')],
    [profile.scores.adapt, s.adaptMin, s.adaptMax, getHumanDimLabel('adapt')],
    [profile.scores.ei, s.eiMin, s.eiMax, getHumanDimLabel('ei')],
    [profile.scores.si, s.siMin, s.siMax, getHumanDimLabel('si')],
    [profile.scores.dom, s.domMin, s.domMax, getHumanDimLabel('dom')],
    [profile.scores.prot, s.protMin, s.protMax, getHumanDimLabel('prot')],
    [profile.scores.vocal, s.vocalMin, s.vocalMax, getHumanDimLabel('vocal')],
    [profile.scores.agil, s.agilMin, s.agilMax, getHumanDimLabel('agil')],
    [profile.scores.neuro, s.neuroMin, s.neuroMax, getHumanDimLabel('neuro')],
    [profile.scores.soc_dog, s.socDogMin, s.socDogMax, getHumanDimLabel('soc_dog')],
    [profile.scores.soc_human, s.socHumanMin, s.socHumanMax, getHumanDimLabel('soc_human')],
    [profile.scores.work, s.workMin, s.workMax, getHumanDimLabel('work')],
  ];

  for (const [val, lo, hi, label] of primaryBounds) {
    const dimMeta = PERSONALITY_DIMENSIONS_BY_LABEL.get(label);
    const custom =
      dimMeta && val >= 7.5
        ? `${label}: ${dimMeta.highReadout} (${val.toFixed(1)}/10)`
        : dimMeta && val <= 3.5
          ? `${label}: ${dimMeta.lowReadout} (${val.toFixed(1)}/10)`
          : undefined;
    evalRange(val, lo, hi, label, custom);
  }

  evalRange(profile.instinctScores.companion, s.companionMin, s.companionMax, 'Velcro bestie');

  for (const meta of PERSONALITY_INSTINCT_META) {
    const r = s.instinctRange[meta.key];
    if (isRangeActive(r)) {
      evalRange(profile.instinctScores[meta.key] ?? 0, r[0], r[1], meta.humanLabel);
    }
  }
  for (const meta of PERSONALITY_AGILITY_META) {
    const r = s.agilityStyleRange[meta.key];
    if (isRangeActive(r)) {
      evalRange(profile.agilityScores[meta.key] ?? 0, r[0], r[1], meta.humanLabel);
    }
  }
  for (const meta of PERSONALITY_NEURO_META) {
    const r = s.neuroRange[meta.key];
    if (isRangeActive(r)) {
      evalRange(profile.neuroScores[meta.key] ?? 0, r[0], r[1], meta.humanLabel);
    }
  }
  for (const meta of PERSONALITY_PEER_SOCIAL_META) {
    const r = s.dogPatternRange[meta.key];
    if (isRangeActive(r)) {
      evalRange(profile.socialScores[meta.key] ?? 0, r[0], r[1], meta.humanLabel);
    }
  }
  for (const meta of PERSONALITY_GUEST_SOCIAL_META) {
    const r = s.humanPatternRange[meta.key];
    if (isRangeActive(r)) {
      evalRange(profile.humanSocialScores[meta.key] ?? 0, r[0], r[1], meta.humanLabel);
    }
  }
  for (const meta of PERSONALITY_CURRENCY_META) {
    const r = s.currencyRange[meta.key];
    if (isRangeActive(r)) {
      evalRange(
        profile.currencyScores[meta.key] ?? 0,
        r[0],
        r[1],
        getHumanCurrencyLabel(meta.key),
        `Fueled by ${getHumanCurrencyLabel(meta.key).toLowerCase()} (${(profile.currencyScores[meta.key] ?? 0).toFixed(1)}/10)`
      );
    }
  }
  for (const meta of PERSONALITY_RISK_META) {
    const r = s.riskRange[meta.key];
    if (isRangeActive(r)) {
      evalRange(
        profile.riskScores[meta.key] ?? 0,
        r[0],
        r[1],
        getHumanRiskLabel(meta.key),
        `Guilty pleasure: ${getHumanRiskLabel(meta.key).toLowerCase()} (${(profile.riskScores[meta.key] ?? 0).toFixed(1)}/10)`
      );
    }
  }

  const rawPct = totalWeight > 0 ? Math.round((weightedFit / totalWeight) * 100) : 100;
  const matchPercent = Math.max(1, Math.min(99, rawPct));
  const highlights = candidateHighlights
    .sort((a, b) => b.fit * b.weight - a.fit * a.weight)
    .slice(0, 4)
    .map((h) => h.text);

  return { matchPercent, highlights, matchedDimensions };
}

const PERSONALITY_DIMENSIONS_BY_LABEL = new Map(
  [...PERSONALITY_DIMENSION_MAP.values()].map((meta) => [meta.humanLabel, meta])
);

export function filterAndRankPersonality(
  profiles: PersonalityBreedProfile[],
  s: PersonalityWalkthroughState
): ScoredPersonalityProfile[] {
  const active = hasAnyPersonalitySelection(s);
  const survivors = filterPersonalityProfiles(profiles, s);

  if (!active) {
    return survivors
      .map((profile) => ({
        profile,
        matchPercent: 100,
        highlights: [],
        matchedDimensions: 0,
      }))
      .sort((a, b) => a.profile.personalityRank - b.profile.personalityRank);
  }

  return survivors
    .map((profile) => ({
      profile,
      ...scorePersonalityAffinity(profile, s),
    }))
    .sort(
      (a, b) =>
        b.matchPercent - a.matchPercent ||
        a.profile.personalityRank - b.profile.personalityRank ||
        a.profile.breed.localeCompare(b.profile.breed)
    );
}

export function computePersonalityRescueSuggestion(
  profiles: PersonalityBreedProfile[],
  s: PersonalityWalkthroughState
): PersonalityRescueSuggestion | null {
  let best: PersonalityRescueSuggestion | null = null;
  for (const step of PERSONALITY_STEPS) {
    if (!hasSelectionOnPersonalityStep(step.id, s)) continue;
    const count = filterPersonalityProfiles(
      profiles,
      resetPersonalityStepState(step.id, s)
    ).length;
    if (count > 0 && (!best || count > best.restoredCount)) {
      best = { stepId: step.id, stepTitle: step.title, restoredCount: count };
    }
  }
  return best;
}

export function serializePersonalityHandoff(
  filtered: ScoredPersonalityProfile[],
  totalCount: number,
  pinnedSlugs: string[]
): string {
  const params = new URLSearchParams();
  params.set('view', 'table');
  if (filtered.length < totalCount) {
    params.set('walkthrough', filtered.map((entry) => entry.profile.slug).join(','));
  }
  if (pinnedSlugs.length > 0) {
    params.set('pin', pinnedSlugs.join(','));
  }
  return `/dog-personality?${params.toString()}`;
}

export function parsePersonalityHandoff(searchParams: URLSearchParams): {
  walkthroughSlugs: Set<string> | null;
  pinnedSlugs: string[];
} {
  const wt = searchParams.get('walkthrough');
  const pin = searchParams.get('pin');
  const walkthroughSlugs = wt
    ? new Set(
        wt
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      )
    : null;
  const pinnedSlugs = pin
    ? pin
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 4)
    : [];
  return { walkthroughSlugs, pinnedSlugs };
}

export function getTopCurrenciesForProfile(
  profile: PersonalityBreedProfile,
  limit = 2
): { key: TrainingCurrency; label: string; score: number; hue: string }[] {
  return [...PERSONALITY_CURRENCY_META]
    .map((meta) => ({
      key: meta.key,
      label: meta.humanLabel,
      score: profile.currencyScores[meta.key] ?? 0,
      hue: meta.hue,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getTopRisksForProfile(
  profile: PersonalityBreedProfile,
  limit = 2
): { key: RiskFactor; label: string; score: number; hue: string }[] {
  return [...PERSONALITY_RISK_META]
    .map((meta) => ({
      key: meta.key,
      label: meta.humanLabel,
      score: profile.riskScores[meta.key] ?? 0,
      hue: meta.hue,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

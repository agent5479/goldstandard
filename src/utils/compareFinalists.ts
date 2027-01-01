/* ============================================================
   Head-to-head finalist comparison engine
   Auto-detects the core distinguishing factors between 2 breeds
   across all 14 primary dimensions, 41 sub-patterns, and key
   metadata (size, hypoallergenic coat, est. NZD).
   ============================================================ */

import {
  AGILITY_PATTERN_META,
  formatNzdCompact,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  NEURO_PATTERN_META,
  RISK_FACTOR_META,
  SOCIAL_PATTERN_META,
  TRAINING_CURRENCY_META,
  type DogIntelligenceProfile,
} from '../data/dogIntelligence';
import {
  getHumanCurrencyLabel,
  getHumanDimLabel,
  getHumanRiskLabel,
  getHumanSegmentLabel,
} from '../data/dogPersonalityVocabulary';

export type FinalistMode = 'canine' | 'human';

export type FinalistFactorGroup =
  | 'dimension'
  | 'agility'
  | 'instinct'
  | 'neuro'
  | 'social_dog'
  | 'social_human'
  | 'currency'
  | 'risk'
  | 'practical';

export interface FinalistDifference {
  id: string;
  group: FinalistFactorGroup;
  label: string;
  hue: string;
  aValue: number;
  bValue: number;
  aDisplay: string;
  bDisplay: string;
  /** Signed diff (a - b), positive means A is higher. */
  delta: number;
  absDelta: number;
  /** Normalized importance score for ranking core differences. */
  importance: number;
  higherSide: 'a' | 'b' | 'tie';
  summary: string;
}

export interface FinalistComparison {
  a: DogIntelligenceProfile;
  b: DogIntelligenceProfile;
  headline: string;
  /** Top distinguishing factors ordered by importance (default 6). */
  topDifferences: FinalistDifference[];
  /** Every scored factor difference with |delta| >= 0.5. */
  allDifferences: FinalistDifference[];
}

function makeNumericDiff(
  id: string,
  group: FinalistFactorGroup,
  label: string,
  hue: string,
  aValue: number,
  bValue: number,
  weightMultiplier = 1,
  highMeaning?: string
): FinalistDifference | null {
  const delta = +(aValue - bValue).toFixed(2);
  const absDelta = Math.abs(delta);
  if (absDelta < 0.35) return null;

  const higherSide = delta > 0 ? 'a' : 'b';
  const summary = highMeaning
    ? `${highMeaning} (${absDelta.toFixed(1)} pt gap)`
    : `${absDelta.toFixed(1)} pt gap on a 1–10 scale`;

  return {
    id,
    group,
    label,
    hue,
    aValue,
    bValue,
    aDisplay: aValue.toFixed(1),
    bDisplay: bValue.toFixed(1),
    delta,
    absDelta,
    importance: +(absDelta * weightMultiplier).toFixed(2),
    higherSide,
    summary,
  };
}

export function compareFinalists(
  a: DogIntelligenceProfile,
  b: DogIntelligenceProfile,
  mode: FinalistMode = 'canine',
  topLimit = 6
): FinalistComparison {
  const isHuman = mode === 'human';
  const diffs: FinalistDifference[] = [];

  // 1. All 14 primary dimensions
  for (const dim of INTELLIGENCE_DIMENSIONS) {
    const label = isHuman ? getHumanDimLabel(dim.key) : dim.label;
    const item = makeNumericDiff(
      `dim:${dim.key}`,
      'dimension',
      label,
      dim.color,
      a.scores[dim.key],
      b.scores[dim.key],
      1.15
    );
    if (item) diffs.push(item);
  }

  // 2. Movement & agility styles (e.g. Endurance trot vs Point / crouch-freeze)
  for (const meta of AGILITY_PATTERN_META) {
    const label = isHuman ? getHumanSegmentLabel('agil', meta.key) ?? meta.label : meta.label;
    const item = makeNumericDiff(
      `agil:${meta.key}`,
      'agility',
      label,
      meta.hue,
      a.agilityScores[meta.key] ?? 0,
      b.agilityScores[meta.key] ?? 0,
      1.08,
      'Movement style difference'
    );
    if (item) diffs.push(item);
  }

  // 3. Instinct subtypes
  for (const meta of INSTINCT_SUBTYPE_META) {
    const label = isHuman ? getHumanSegmentLabel('inst', meta.key) ?? meta.label : meta.label;
    const item = makeNumericDiff(
      `inst:${meta.key}`,
      'instinct',
      label,
      meta.hue,
      a.instinctScores[meta.key] ?? 0,
      b.instinctScores[meta.key] ?? 0,
      1.05,
      'Core drive difference'
    );
    if (item) diffs.push(item);
  }

  // 4. Stress / neuroticism patterns
  for (const meta of NEURO_PATTERN_META) {
    const label = isHuman ? getHumanSegmentLabel('neuro', meta.key) ?? meta.label : meta.label;
    const item = makeNumericDiff(
      `neuro:${meta.key}`,
      'neuro',
      label,
      meta.hue,
      a.neuroScores[meta.key] ?? 0,
      b.neuroScores[meta.key] ?? 0,
      0.95,
      'Stress pattern gap'
    );
    if (item) diffs.push(item);
  }

  // 5. Social friction patterns (dog & human)
  for (const meta of SOCIAL_PATTERN_META) {
    const label = isHuman ? getHumanSegmentLabel('soc_dog', meta.key) ?? meta.label : meta.label;
    const item = makeNumericDiff(
      `soc_dog:${meta.key}`,
      'social_dog',
      label,
      meta.hue,
      a.socialScores[meta.key] ?? 0,
      b.socialScores[meta.key] ?? 0,
      0.92,
      'Dog-to-dog style gap'
    );
    if (item) diffs.push(item);
  }
  for (const meta of HUMAN_SOCIAL_PATTERN_META) {
    const label = isHuman
      ? getHumanSegmentLabel('soc_human', meta.key) ?? meta.label
      : meta.label;
    const item = makeNumericDiff(
      `soc_human:${meta.key}`,
      'social_human',
      label,
      meta.hue,
      a.humanSocialScores[meta.key] ?? 0,
      b.humanSocialScores[meta.key] ?? 0,
      0.92,
      'Human interaction gap'
    );
    if (item) diffs.push(item);
  }

  // 6. Training currency / motivations
  for (const meta of TRAINING_CURRENCY_META) {
    const label = isHuman ? getHumanCurrencyLabel(meta.key) : meta.label;
    const item = makeNumericDiff(
      `currency:${meta.key}`,
      'currency',
      label,
      meta.hue,
      a.currencyScores[meta.key] ?? 0,
      b.currencyScores[meta.key] ?? 0,
      0.9,
      isHuman ? 'Motivation gap' : 'Training reward gap'
    );
    if (item) diffs.push(item);
  }

  // 7. Risk watchouts / guilty pleasures
  for (const meta of RISK_FACTOR_META) {
    const label = isHuman ? getHumanRiskLabel(meta.key) : meta.label;
    const item = makeNumericDiff(
      `risk:${meta.key}`,
      'risk',
      label,
      meta.hue,
      a.riskScores[meta.key] ?? 0,
      b.riskScores[meta.key] ?? 0,
      0.88,
      isHuman ? 'Guilty pleasure gap' : 'Risk watchout gap'
    );
    if (item) diffs.push(item);
  }

  // 8. Practical differences (coat shedding / NZD price in canine mode)
  if (!isHuman && a.hypoallergenic !== b.hypoallergenic) {
    diffs.push({
      id: 'practical:coat',
      group: 'practical',
      label: 'Low-shedding coat',
      hue: '#0EA5E9',
      aValue: a.hypoallergenic ? 10 : 0,
      bValue: b.hypoallergenic ? 10 : 0,
      aDisplay: a.hypoallergenic ? 'Yes' : 'Sheds',
      bDisplay: b.hypoallergenic ? 'Yes' : 'Sheds',
      delta: a.hypoallergenic ? 10 : -10,
      absDelta: 10,
      importance: 2.2,
      higherSide: a.hypoallergenic ? 'a' : 'b',
      summary: 'Only one finalist has a low-shedding / hypoallergenic coat.',
    });
  }

  if (!isHuman) {
    const nzdDiff = Math.abs(a.priceNzd.mid - b.priceNzd.mid);
    if (nzdDiff >= 400) {
      diffs.push({
        id: 'practical:price',
        group: 'practical',
        label: 'Est. NZD price',
        hue: '#64748B',
        aValue: a.priceNzd.mid,
        bValue: b.priceNzd.mid,
        aDisplay: formatNzdCompact(a.priceNzd),
        bDisplay: formatNzdCompact(b.priceNzd),
        delta: a.priceNzd.mid - b.priceNzd.mid,
        absDelta: nzdDiff,
        importance: Math.min(2.6, nzdDiff / 500),
        higherSide: a.priceNzd.mid < b.priceNzd.mid ? 'a' : 'b',
        summary: `~$${Math.round(nzdDiff).toLocaleString('en-NZ')} NZD midpoint difference.`,
      });
    }
  }

  // Sort by importance descending
  const allDifferences = diffs.sort((x, y) => y.importance - x.importance);

  // Pick a diverse set of top differences (avoid packing 4 items from the same sub-group)
  const topDifferences: FinalistDifference[] = [];
  const groupCounts = new Map<FinalistFactorGroup, number>();
  for (const item of allDifferences) {
    if (topDifferences.length >= topLimit) break;
    const count = groupCounts.get(item.group) ?? 0;
    const cap = item.group === 'dimension' ? 3 : 2;
    if (count >= cap && allDifferences.length > topLimit) continue;
    topDifferences.push(item);
    groupCounts.set(item.group, count + 1);
  }
  if (topDifferences.length < Math.min(topLimit, allDifferences.length)) {
    for (const item of allDifferences) {
      if (topDifferences.length >= topLimit) break;
      if (!topDifferences.some((t) => t.id === item.id)) {
        topDifferences.push(item);
      }
    }
  }

  // Build crisp 1-line headline
  const topLabels = topDifferences.slice(0, 3).map((d) => d.label.toLowerCase());
  const headline =
    topLabels.length >= 2
      ? `Core split: ${topLabels.join(', ')}.`
      : topLabels.length === 1
        ? `Main difference: ${topLabels[0]}.`
        : 'These two finalists score very closely across the board — pick the coat or personality that draws you most.';

  return {
    a,
    b,
    headline,
    topDifferences,
    allDifferences,
  };
}

import { useState } from 'react';
import {
  AGILITY_PATTERN_META,
  COGNITIVE_DIMENSIONS,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  NEURO_PATTERN_META,
  SOCIAL_PATTERN_META,
  WORKLOAD_TIER_META,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type InstinctSubtype,
  type IntelligenceDimension,
  type NeuroPattern,
  type TraitSegment,
} from '../../data/dogIntelligence';
import { SIZE_CLASS_META, type SizeClass } from '../../data/breedSizeGrades';
import { COGNITIVE_GREEN_HUE } from '../../utils/scoreSpectrum';
import IntelligenceDimensionChip from './IntelligenceDimensionChip';
import IntelligenceFilterBadge, { type FilterOrderRole } from './IntelligenceFilterBadge';
import { getInstinctFilterIcon, getSizeFilterIcon } from './IntelligenceFilterIcons';
import type { ExcludePatternKey } from './TraitColumnLegend';

export type InstinctFilterKey = `inst:${InstinctSubtype}`;
export type NeuroFilterKey = `neuro:${NeuroPattern}`;
export type AgilityFilterKey = `agil:${AgilityPattern}`;
export type DimensionFilterKey = `dim:${IntelligenceDimension}`;
export type TraitFilterKey =
  | InstinctFilterKey
  | NeuroFilterKey
  | AgilityFilterKey
  | DimensionFilterKey;
export type SizeFilterKey = `size:${(typeof SIZE_CLASS_META)[number]['key']}`;
export type TableFilterKey = TraitFilterKey | SizeFilterKey;

const SEGMENT_FILTER_MIN_WEIGHT = 0.08;
const BEHAVIORAL_SCORE_MIN = 6;
const COGNITIVE_SCORE_MIN = 7;
const INSTINCT_DIM_SCORE_MIN = 8;

export function isSizeFilterKey(key: TableFilterKey): key is SizeFilterKey {
  return key.startsWith('size:');
}

export function isTraitFilterKey(key: TableFilterKey): key is TraitFilterKey {
  return !isSizeFilterKey(key);
}

export interface SplitTableFilters {
  sizeFilters: SizeClass[];
  traitFilters: TraitFilterKey[];
  filteringTraits: TraitFilterKey[];
  orderingTrait: TraitFilterKey | null;
}

export function splitTableFilters(
  filters: Iterable<TableFilterKey>,
  requireAllTraits = false
): SplitTableFilters {
  const sizeFilters: SizeClass[] = [];
  const traitFilters: TraitFilterKey[] = [];

  for (const key of filters) {
    if (isSizeFilterKey(key)) {
      sizeFilters.push(key.slice(5) as SizeClass);
    } else {
      traitFilters.push(key);
    }
  }

  if (traitFilters.length === 0) {
    return {
      sizeFilters,
      traitFilters,
      filteringTraits: [],
      orderingTrait: null,
    };
  }

  if (requireAllTraits) {
    return {
      sizeFilters,
      traitFilters,
      filteringTraits: traitFilters,
      orderingTrait: null,
    };
  }

  if (traitFilters.length === 1) {
    return {
      sizeFilters,
      traitFilters,
      filteringTraits: [traitFilters[0]],
      orderingTrait: traitFilters[0],
    };
  }

  return {
    sizeFilters,
    traitFilters,
    filteringTraits: traitFilters,
    orderingTrait: traitFilters[traitFilters.length - 1],
  };
}

export function getDimensionFilterMinScore(key: IntelligenceDimension): number {
  if (key === 'inst') return INSTINCT_DIM_SCORE_MIN;
  if (COGNITIVE_DIMENSIONS.includes(key)) return COGNITIVE_SCORE_MIN;
  return BEHAVIORAL_SCORE_MIN;
}

export function matchesSingleTraitFilter(
  profile: DogIntelligenceProfile,
  filter: TraitFilterKey
): boolean {
  if (filter.startsWith('inst:')) {
    const key = filter.slice(5) as InstinctSubtype;
    const hasSegment = profile.instinctSegments.some(
      (seg) => seg.key === key && seg.weight >= SEGMENT_FILTER_MIN_WEIGHT
    );
    const hasHighScore = (profile.instinctScores[key] ?? 0) >= 7;
    return hasSegment || hasHighScore;
  }

  if (filter.startsWith('neuro:')) {
    const key = filter.slice(6) as NeuroPattern;
    const hasSegment = profile.neuroSegments.some(
      (seg) => seg.key === key && seg.weight >= SEGMENT_FILTER_MIN_WEIGHT
    );
    const hasHighScore = (profile.neuroScores[key] ?? 0) >= 6.5;
    return hasSegment || hasHighScore;
  }

  if (filter.startsWith('agil:')) {
    const key = filter.slice(5) as AgilityPattern;
    const hasSegment = profile.agilitySegments.some(
      (seg) => seg.key === key && seg.weight >= SEGMENT_FILTER_MIN_WEIGHT
    );
    const hasHighScore = (profile.agilityScores[key] ?? 0) >= 6.8;
    return hasSegment || hasHighScore;
  }

  const key = filter.slice(4) as IntelligenceDimension;
  return profile.scores[key] >= getDimensionFilterMinScore(key);
}

export function getTraitFilterScore(
  profile: DogIntelligenceProfile,
  trait: TraitFilterKey
): number {
  if (trait.startsWith('inst:')) {
    const key = trait.slice(5) as InstinctSubtype;
    return profile.instinctScores[key] ?? 0;
  }
  if (trait.startsWith('neuro:')) {
    const key = trait.slice(6) as NeuroPattern;
    return profile.neuroScores[key] ?? 0;
  }
  if (trait.startsWith('agil:')) {
    const key = trait.slice(5) as AgilityPattern;
    return profile.agilityScores[key] ?? 0;
  }
  const key = trait.slice(4) as IntelligenceDimension;
  return profile.scores[key] ?? 0;
}

export function buildSelectedAgilitySplit(
  profile: DogIntelligenceProfile,
  agilityKeys: readonly AgilityPattern[]
): { score: number; segments: TraitSegment[] } {
  const scores = agilityKeys.map((key) => ({
    key,
    val: profile.agilityScores[key] ?? 0,
    meta: AGILITY_PATTERN_META.find((m) => m.key === key),
  }));
  const avgScore =
    scores.length > 0
      ? Math.round((scores.reduce((sum, s) => sum + s.val, 0) / scores.length) * 100) / 100
      : 0;
  const weightSum = scores.reduce((sum, s) => sum + Math.max(0.1, s.val), 0) || 1;
  const segments: TraitSegment[] = scores
    .filter((s) => s.meta)
    .map((s) => ({
      key: s.key,
      label: s.meta!.label,
      hue: s.meta!.hue,
      weight: Math.max(0.1, s.val) / weightSum,
      score: s.val,
    }));
  return { score: avgScore, segments };
}

export interface TraitFilterMeta {
  trait: TraitFilterKey;
  kind: 'inst' | 'neuro' | 'agil' | 'dim';
  label: string;
  rankLabel: string;
  hue: string;
  description: string;
  dimension?: IntelligenceDimension;
}

export function getTraitFilterMeta(trait: TraitFilterKey): TraitFilterMeta | null {
  if (trait.startsWith('inst:')) {
    const key = trait.slice(5) as InstinctSubtype;
    const meta = INSTINCT_SUBTYPE_META.find((m) => m.key === key);
    if (!meta) return null;
    return {
      trait,
      kind: 'inst',
      label: meta.label,
      rankLabel: `${meta.label} instinct`,
      hue: meta.hue,
      description: meta.description,
    };
  }

  if (trait.startsWith('neuro:')) {
    const key = trait.slice(6) as NeuroPattern;
    const meta = NEURO_PATTERN_META.find((m) => m.key === key);
    if (!meta) return null;
    return {
      trait,
      kind: 'neuro',
      label: meta.label,
      rankLabel: meta.label,
      hue: meta.hue,
      description: meta.description,
    };
  }

  if (trait.startsWith('agil:')) {
    const key = trait.slice(5) as AgilityPattern;
    const meta = AGILITY_PATTERN_META.find((m) => m.key === key);
    if (!meta) return null;
    return {
      trait,
      kind: 'agil',
      label: meta.label,
      rankLabel: meta.label,
      hue: meta.hue,
      description: meta.description,
    };
  }

  const key = trait.slice(4) as IntelligenceDimension;
  const dim = INTELLIGENCE_DIMENSIONS.find((d) => d.key === key);
  if (!dim) return null;
  const hue = COGNITIVE_DIMENSIONS.includes(dim.key) ? COGNITIVE_GREEN_HUE : dim.color;
  return {
    trait,
    kind: 'dim',
    label: dim.label,
    rankLabel: dim.label,
    hue,
    description: dim.description,
    dimension: dim.key,
  };
}

export function matchesTableFilters(
  profile: DogIntelligenceProfile,
  filters: Iterable<TableFilterKey>,
  requireAllTraits = false
): boolean {
  const { sizeFilters, filteringTraits } = splitTableFilters(filters, requireAllTraits);

  if (sizeFilters.length > 0 && !sizeFilters.includes(profile.sizeClass)) {
    return false;
  }

  for (const trait of filteringTraits) {
    if (!matchesSingleTraitFilter(profile, trait)) {
      return false;
    }
  }

  return true;
}

export function toggleTableFilter(
  filters: readonly TableFilterKey[],
  key: TableFilterKey
): TableFilterKey[] {
  const index = filters.indexOf(key);
  if (index >= 0) {
    return [...filters.slice(0, index), ...filters.slice(index + 1)];
  }
  return [...filters, key];
}

interface IntelligenceTableFiltersProps {
  activeFilters: readonly TableFilterKey[];
  rankColumnOverrideLabel?: string | null;
  activeDimension?: IntelligenceDimension;
  hasActiveSubTrait?: boolean;
  onSelectDimension?: (key: IntelligenceDimension) => void;
  excludedPatterns?: ReadonlySet<ExcludePatternKey>;
  onToggleExclude?: (key: ExcludePatternKey) => void;
  onToggle: (key: TableFilterKey) => void;
  onClear: () => void;
}

function formatFilterPipelineSummary(
  filters: readonly TableFilterKey[],
  rankColumnOverrideLabel?: string | null
): string {
  if (filters.length === 0) {
    return '';
  }

  const requireAll = Boolean(rankColumnOverrideLabel);
  const { sizeFilters, traitFilters, filteringTraits, orderingTrait } = splitTableFilters(
    filters,
    requireAll
  );
  const parts: string[] = [];

  if (sizeFilters.length > 0) {
    const sizeLabels = sizeFilters
      .map((k) => SIZE_CLASS_META.find((m) => m.key === k)?.label ?? k)
      .join(', ');
    parts.push(`Sizes: ${sizeLabels}`);
  }

  if (requireAll && traitFilters.length > 0) {
    const filterLabels = filteringTraits
      .map((t, idx) => `#${idx + 1} ${getTraitFilterMeta(t)?.label ?? t}`)
      .join(', ');
    parts.push(`Filtered by ${filterLabels}`);
    parts.push(`Ranked by ${rankColumnOverrideLabel}`);
  } else if (traitFilters.length === 1 && orderingTrait) {
    const label = getTraitFilterMeta(orderingTrait)?.label ?? orderingTrait;
    parts.push(`Filtered & ordered by #1 ${label}`);
  } else if (traitFilters.length >= 2 && orderingTrait) {
    const filterLabels = filteringTraits
      .map((t, idx) => `#${idx + 1} ${getTraitFilterMeta(t)?.label ?? t}`)
      .join(', ');
    const orderLabel = getTraitFilterMeta(orderingTrait)?.label ?? orderingTrait;
    parts.push(`Filtered by ${filterLabels}`);
    parts.push(`Ordered by #${traitFilters.length} ${orderLabel}`);
  }

  return parts.join(' · ');
}

export default function IntelligenceTableFilters({
  activeFilters,
  rankColumnOverrideLabel,
  activeDimension = 'iq',
  hasActiveSubTrait = false,
  onSelectDimension,
  excludedPatterns,
  onToggleExclude,
  onToggle,
  onClear,
}: IntelligenceTableFiltersProps) {
  const [showStressExclusions, setShowStressExclusions] = useState(false);
  const [showWorkloadExclusions, setShowWorkloadExclusions] = useState(false);
  const [showDogSocialExclusions, setShowDogSocialExclusions] = useState(false);
  const [showHumanSocialExclusions, setShowHumanSocialExclusions] = useState(false);
  const [showAgilityRequisites, setShowAgilityRequisites] = useState(false);
  const activeAgilityCount = activeFilters.filter((k) => k.startsWith('agil:')).length;
  const excludedNeuroCount = excludedPatterns
    ? [...excludedPatterns].filter((k) => k.startsWith('neuro:')).length
    : 0;
  const excludedWorkloadCount = excludedPatterns
    ? [...excludedPatterns].filter((k) => k.startsWith('workload:')).length
    : 0;
  const excludedDogSocialCount = excludedPatterns
    ? [...excludedPatterns].filter((k) => k.startsWith('soc_dog:')).length
    : 0;
  const excludedHumanSocialCount = excludedPatterns
    ? [...excludedPatterns].filter((k) => k.startsWith('soc_human:')).length
    : 0;
  const activeSet = new Set(activeFilters);
  const requireAll = Boolean(rankColumnOverrideLabel);
  const { traitFilters } = splitTableFilters(activeFilters, requireAll);
  const traitOrderMap = new Map<TraitFilterKey, { orderNumber: number; orderRole: FilterOrderRole }>();
  traitFilters.forEach((trait, idx) => {
    const orderNumber = idx + 1;
    const orderRole: FilterOrderRole = requireAll
      ? 'filter'
      : traitFilters.length === 1
        ? 'filter-and-order'
        : idx === traitFilters.length - 1
          ? 'order'
          : 'filter';
    traitOrderMap.set(trait, { orderNumber, orderRole });
  });

  return (
    <div className="intelligence-table-filters">
      <div className="intelligence-table-filters-header">
        <span className="intelligence-table-filters-title">Filters &amp; column display</span>
        {activeFilters.length > 0 && (
          <>
            <button type="button" className="intelligence-clear-btn" onClick={onClear}>
              Clear filters ({activeFilters.length})
            </button>
            <span className="intelligence-table-filters-hint">
              {formatFilterPipelineSummary(activeFilters, rankColumnOverrideLabel)}
            </span>
          </>
        )}
      </div>

      <div className="intelligence-filter-section">
        <span className="intelligence-filter-section-heading">INCLUDE</span>
        <div className="intelligence-filter-group">
          <span className="intelligence-filter-group-label">Size (include any selected)</span>
          <div className="intelligence-filter-badges" role="group" aria-label="Size filters">
            {SIZE_CLASS_META.map((meta) => {
              const key = `size:${meta.key}` as TableFilterKey;
              return (
                <IntelligenceFilterBadge
                  key={meta.key}
                  label={meta.label}
                  color={meta.hue}
                  description={meta.description}
                  icon={getSizeFilterIcon(meta.key, meta.hue)}
                  active={activeSet.has(key)}
                  onToggle={() => onToggle(key)}
                />
              );
            })}
          </div>
        </div>

        <div className="intelligence-filter-group">
          <span className="intelligence-filter-group-label">Instinct types</span>
          <div className="intelligence-filter-badges" role="group" aria-label="Instinct type filters">
            {INSTINCT_SUBTYPE_META.map((meta) => {
              const key = `inst:${meta.key}` as TraitFilterKey;
              const orderInfo = traitOrderMap.get(key);
              return (
                <IntelligenceFilterBadge
                  key={key}
                  label={meta.label}
                  color={meta.hue}
                  description={meta.description}
                  icon={getInstinctFilterIcon(meta.key, meta.hue)}
                  active={activeSet.has(key)}
                  orderNumber={orderInfo?.orderNumber}
                  orderRole={orderInfo?.orderRole}
                  onToggle={() => onToggle(key)}
                />
              );
            })}
          </div>
        </div>

        <div className="intelligence-filter-group">
          <div className="intelligence-exclude-triggers" role="group" aria-label="Agility requisites filter">
            <button
              type="button"
              className={`intelligence-filter-more-btn${showAgilityRequisites ? ' is-open' : ''}`}
              aria-expanded={showAgilityRequisites}
              onClick={() => setShowAgilityRequisites((prev) => !prev)}
            >
              <span>
                {showAgilityRequisites
                  ? 'Hide agility requisites & key'
                  : 'Agility requisites & key (hunter / field filter)'}
              </span>
              {activeAgilityCount > 0 && (
                <span className="intelligence-stress-exclude-count">{activeAgilityCount} active</span>
              )}
              <span aria-hidden="true">{showAgilityRequisites ? '▴' : '▾'}</span>
            </button>
          </div>
          {showAgilityRequisites && (
            <div className="intelligence-filter-badges" role="group" aria-label="Agility requisite filters">
              {AGILITY_PATTERN_META.map((meta) => {
                const key = `agil:${meta.key}` as TraitFilterKey;
                const orderInfo = traitOrderMap.get(key);
                return (
                  <IntelligenceFilterBadge
                    key={key}
                    label={meta.label}
                    color={meta.hue}
                    description={meta.description}
                    active={activeSet.has(key)}
                    orderNumber={orderInfo?.orderNumber}
                    orderRole={orderInfo?.orderRole}
                    onToggle={() => onToggle(key)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {onToggleExclude && (
        <div className="intelligence-filter-section intelligence-filter-section--exclude">
          <span className="intelligence-filter-section-heading">EXCLUDE</span>
          <div className="intelligence-filter-group intelligence-filter-group--exclusions">
            <div className="intelligence-exclude-triggers" role="group" aria-label="Exclusion filters">
              <button
                type="button"
                className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${showStressExclusions ? ' is-open' : ''}`}
                aria-expanded={showStressExclusions}
                onClick={() => setShowStressExclusions((prev) => !prev)}
              >
                <span>
                  {showStressExclusions
                    ? 'Hide neuroticism/stress exclusions'
                    : 'Exclude neuroticism/stress pattern'}
                </span>
                {excludedNeuroCount > 0 && (
                  <span className="intelligence-stress-exclude-count">{excludedNeuroCount} hidden</span>
                )}
                <span aria-hidden="true">{showStressExclusions ? '▴' : '▾'}</span>
              </button>
              <button
                type="button"
                className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${showWorkloadExclusions ? ' is-open' : ''}`}
                aria-expanded={showWorkloadExclusions}
                onClick={() => setShowWorkloadExclusions((prev) => !prev)}
              >
                <span>
                  {showWorkloadExclusions ? 'Hide maintenance exclusions' : 'Exclude maintenance tier'}
                </span>
                {excludedWorkloadCount > 0 && (
                  <span className="intelligence-stress-exclude-count">{excludedWorkloadCount} hidden</span>
                )}
                <span aria-hidden="true">{showWorkloadExclusions ? '▴' : '▾'}</span>
              </button>
              <button
                type="button"
                className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${showDogSocialExclusions ? ' is-open' : ''}`}
                aria-expanded={showDogSocialExclusions}
                onClick={() => setShowDogSocialExclusions((prev) => !prev)}
              >
                <span>
                  {showDogSocialExclusions
                    ? 'Hide dog-social exclusions'
                    : 'Exclude dog-social friction'}
                </span>
                {excludedDogSocialCount > 0 && (
                  <span className="intelligence-stress-exclude-count">{excludedDogSocialCount} hidden</span>
                )}
                <span aria-hidden="true">{showDogSocialExclusions ? '▴' : '▾'}</span>
              </button>
              <button
                type="button"
                className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${showHumanSocialExclusions ? ' is-open' : ''}`}
                aria-expanded={showHumanSocialExclusions}
                onClick={() => setShowHumanSocialExclusions((prev) => !prev)}
              >
                <span>
                  {showHumanSocialExclusions
                    ? 'Hide human-social exclusions'
                    : 'Exclude human-social friction'}
                </span>
                {excludedHumanSocialCount > 0 && (
                  <span className="intelligence-stress-exclude-count">{excludedHumanSocialCount} hidden</span>
                )}
                <span aria-hidden="true">{showHumanSocialExclusions ? '▴' : '▾'}</span>
              </button>
            </div>
            {showStressExclusions && (
              <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Exclude neuroticism/stress patterns">
                <span className="intelligence-stress-exclude-hint">
                  🚫 Click any neuroticism/stress pattern to hide matching breeds from the table:
                </span>
                <div className="intelligence-trait-legend-list">
                  {NEURO_PATTERN_META.map((meta) => {
                    const excludeKey = `neuro:${meta.key}` as ExcludePatternKey;
                    const isExcluded = excludedPatterns?.has(excludeKey) ?? false;
                    return (
                      <button
                        key={meta.key}
                        type="button"
                        className={`intelligence-trait-legend-btn${isExcluded ? ' is-excluded' : ''}`}
                        aria-pressed={isExcluded}
                        title={`${isExcluded ? 'Stop hiding' : 'Hide'} breeds with ${meta.label} — ${meta.description}`}
                        onClick={() => onToggleExclude(excludeKey)}
                      >
                        {isExcluded && (
                          <span className="intelligence-trait-legend-blocked" aria-hidden="true">
                            ✕
                          </span>
                        )}
                        <span
                          className="intelligence-trait-legend-swatch"
                          style={{ backgroundColor: meta.hue }}
                          aria-hidden="true"
                        />
                        <span className="intelligence-trait-legend-label">{meta.label}</span>
                        {!isExcluded && (
                          <span className="intelligence-trait-legend-hide-cue" aria-hidden="true">
                            −
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {showWorkloadExclusions && (
              <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Exclude maintenance tiers">
                <span className="intelligence-stress-exclude-hint">
                  🚫 Click a maintenance tier to hide breeds requiring that level of daily workload:
                </span>
                <div className="intelligence-trait-legend-list">
                  {WORKLOAD_TIER_META.map((meta) => {
                    const excludeKey = `workload:${meta.key}` as ExcludePatternKey;
                    const isExcluded = excludedPatterns?.has(excludeKey) ?? false;
                    return (
                      <button
                        key={meta.key}
                        type="button"
                        className={`intelligence-trait-legend-btn${isExcluded ? ' is-excluded' : ''}`}
                        aria-pressed={isExcluded}
                        title={`${isExcluded ? 'Stop hiding' : 'Hide'} ${meta.label} breeds — ${meta.description}`}
                        onClick={() => onToggleExclude(excludeKey)}
                      >
                        {isExcluded && (
                          <span className="intelligence-trait-legend-blocked" aria-hidden="true">
                            ✕
                          </span>
                        )}
                        <span
                          className="intelligence-trait-legend-swatch"
                          style={{ backgroundColor: meta.hue }}
                          aria-hidden="true"
                        />
                        <span className="intelligence-trait-legend-label">{meta.label}</span>
                        {!isExcluded && (
                          <span className="intelligence-trait-legend-hide-cue" aria-hidden="true">
                            −
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {showDogSocialExclusions && (
              <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Exclude dog-social friction patterns">
                <span className="intelligence-stress-exclude-hint">
                  🚫 Click any dog-social friction pattern to hide matching breeds from the table:
                </span>
                <div className="intelligence-trait-legend-list">
                  {SOCIAL_PATTERN_META.map((meta) => {
                    const excludeKey = `soc_dog:${meta.key}` as ExcludePatternKey;
                    const isExcluded = excludedPatterns?.has(excludeKey) ?? false;
                    return (
                      <button
                        key={meta.key}
                        type="button"
                        className={`intelligence-trait-legend-btn${isExcluded ? ' is-excluded' : ''}`}
                        aria-pressed={isExcluded}
                        title={`${isExcluded ? 'Stop hiding' : 'Hide'} breeds with ${meta.label} — ${meta.description}`}
                        onClick={() => onToggleExclude(excludeKey)}
                      >
                        {isExcluded && (
                          <span className="intelligence-trait-legend-blocked" aria-hidden="true">
                            ✕
                          </span>
                        )}
                        <span
                          className="intelligence-trait-legend-swatch"
                          style={{ backgroundColor: meta.hue }}
                          aria-hidden="true"
                        />
                        <span className="intelligence-trait-legend-label">{meta.label}</span>
                        {!isExcluded && (
                          <span className="intelligence-trait-legend-hide-cue" aria-hidden="true">
                            −
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {showHumanSocialExclusions && (
              <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Exclude human-social friction patterns">
                <span className="intelligence-stress-exclude-hint">
                  🚫 Click any human-social friction pattern to hide matching breeds from the table:
                </span>
                <div className="intelligence-trait-legend-list">
                  {HUMAN_SOCIAL_PATTERN_META.map((meta) => {
                    const excludeKey = `soc_human:${meta.key}` as ExcludePatternKey;
                    const isExcluded = excludedPatterns?.has(excludeKey) ?? false;
                    return (
                      <button
                        key={meta.key}
                        type="button"
                        className={`intelligence-trait-legend-btn${isExcluded ? ' is-excluded' : ''}`}
                        aria-pressed={isExcluded}
                        title={`${isExcluded ? 'Stop hiding' : 'Hide'} breeds with ${meta.label} — ${meta.description}`}
                        onClick={() => onToggleExclude(excludeKey)}
                      >
                        {isExcluded && (
                          <span className="intelligence-trait-legend-blocked" aria-hidden="true">
                            ✕
                          </span>
                        )}
                        <span
                          className="intelligence-trait-legend-swatch"
                          style={{ backgroundColor: meta.hue }}
                          aria-hidden="true"
                        />
                        <span className="intelligence-trait-legend-label">{meta.label}</span>
                        {!isExcluded && (
                          <span className="intelligence-trait-legend-hide-cue" aria-hidden="true">
                            −
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {onSelectDimension && (
        <div className="intelligence-filter-section">
          <span className="intelligence-filter-section-heading">PRIMARY COLUMN DISPLAYED</span>
          <div className="intelligence-filter-group">
            <span className="intelligence-filter-group-label">
              Rank &amp; view column (tap to rank filtered breeds)
            </span>
            <div
              className="intelligence-dimension-chips"
              role="group"
              aria-label="Rank and view column"
            >
              {INTELLIGENCE_DIMENSIONS.map((dim) => (
                <IntelligenceDimensionChip
                  key={dim.key}
                  label={dim.label}
                  shortLabel={dim.shortLabel}
                  color={dim.color}
                  active={!hasActiveSubTrait && dim.key === activeDimension}
                  onSelect={() => onSelectDimension(dim.key)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

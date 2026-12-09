import { useState } from 'react';
import {
  COGNITIVE_DIMENSIONS,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  INTELLIGENCE_SCORE_FLOORS,
  NEURO_PATTERN_META,
  scoreBoundsFor,
  WORKLOAD_TIER_META,
  type DogIntelligenceProfile,
  type InstinctSubtype,
  type IntelligenceDimension,
  type NeuroPattern,
} from '../../data/dogIntelligence';
import { SIZE_CLASS_META, type SizeClass } from '../../data/breedSizeGrades';
import { COGNITIVE_GREEN_HUE, getTraitIntensityStyle } from '../../utils/scoreSpectrum';
import IntelligenceFilterBadge, { type FilterOrderRole } from './IntelligenceFilterBadge';
import { getInstinctFilterIcon, getSizeFilterIcon } from './IntelligenceFilterIcons';
import type { ExcludePatternKey } from './TraitColumnLegend';

export type InstinctFilterKey = `inst:${InstinctSubtype}`;
export type NeuroFilterKey = `neuro:${NeuroPattern}`;
export type DimensionFilterKey = `dim:${IntelligenceDimension}`;
export type TraitFilterKey = InstinctFilterKey | NeuroFilterKey | DimensionFilterKey;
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
    filteringTraits: traitFilters.slice(0, -1),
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
  const key = trait.slice(4) as IntelligenceDimension;
  return profile.scores[key] ?? 0;
}

export interface TraitFilterMeta {
  trait: TraitFilterKey;
  kind: 'inst' | 'neuro' | 'dim';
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
  excludedPatterns?: ReadonlySet<ExcludePatternKey>;
  onToggleExclude?: (key: ExcludePatternKey) => void;
  onToggle: (key: TableFilterKey) => void;
  onClear: () => void;
}

function buildIntensityScores(floor: number): number[] {
  const span = 10 - floor;
  if (span <= 0) return [10, floor];
  const midHigh = Math.round((floor + span * 0.75) * 10) / 10;
  const mid = Math.round((floor + span * 0.5) * 10) / 10;
  const midLow = Math.round((floor + span * 0.25) * 10) / 10;
  return [10, midHigh, mid, midLow, floor];
}

function formatFilterPipelineSummary(
  filters: readonly TableFilterKey[],
  rankColumnOverrideLabel?: string | null
): string {
  if (filters.length === 0) {
    return 'Size filters include any selected size (all if none). Trait selections apply in order: earlier traits filter, latest trait orders.';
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
  excludedPatterns,
  onToggleExclude,
  onToggle,
  onClear,
}: IntelligenceTableFiltersProps) {
  const [showStressExclusions, setShowStressExclusions] = useState(false);
  const [showWorkloadExclusions, setShowWorkloadExclusions] = useState(false);
  const excludedNeuroCount = excludedPatterns
    ? [...excludedPatterns].filter((k) => k.startsWith('neuro:')).length
    : 0;
  const excludedWorkloadCount = excludedPatterns
    ? [...excludedPatterns].filter((k) => k.startsWith('workload:')).length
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

  const iqFloor = INTELLIGENCE_SCORE_FLOORS.iq;
  const intensityScores = buildIntensityScores(iqFloor);
  const iqBounds = scoreBoundsFor('iq');

  const mainTraitsByKey = new Map(INTELLIGENCE_DIMENSIONS.map((d) => [d.key, d]));
  const instinctDim = mainTraitsByKey.get('inst');
  const neuroDim = mainTraitsByKey.get('neuro');
  const workloadDim = mainTraitsByKey.get('workload');
  const socDogDim = mainTraitsByKey.get('soc_dog');
  const socHumanDim = mainTraitsByKey.get('soc_human');
  const coreDims = INTELLIGENCE_DIMENSIONS.filter(
    (d) =>
      d.key !== 'inst' &&
      d.key !== 'neuro' &&
      d.key !== 'workload' &&
      d.key !== 'soc_dog' &&
      d.key !== 'soc_human'
  );

  const renderDimBadge = (dim: (typeof INTELLIGENCE_DIMENSIONS)[number]) => {
    const key = `dim:${dim.key}` as TraitFilterKey;
    const orderInfo = traitOrderMap.get(key);
    const color = COGNITIVE_DIMENSIONS.includes(dim.key) ? COGNITIVE_GREEN_HUE : dim.color;
    const minScore = getDimensionFilterMinScore(dim.key);
    return (
      <IntelligenceFilterBadge
        key={key}
        label={dim.label}
        color={color}
        description={`${dim.description} Filters breeds scoring ≥ ${minScore} when used as a filter.`}
        active={activeSet.has(key)}
        orderNumber={orderInfo?.orderNumber}
        orderRole={orderInfo?.orderRole}
        onToggle={() => onToggle(key)}
      />
    );
  };

  return (
    <div className="intelligence-table-filters">
      <div className="intelligence-table-filters-header">
        <span className="intelligence-table-filters-title">Filter &amp; order by traits</span>
        {activeFilters.length > 0 && (
          <button type="button" className="intelligence-clear-btn" onClick={onClear}>
            Clear filters ({activeFilters.length})
          </button>
        )}
        <span className="intelligence-table-filters-hint">
          {formatFilterPipelineSummary(activeFilters, rankColumnOverrideLabel)}
        </span>
      </div>

      <div className="intelligence-filter-intensity" aria-label="Score intensity scale">
        <span className="intelligence-filter-group-label">Intensity</span>
        <div className="intelligence-legend-intensity">
          {intensityScores.map((score) => (
            <div className="intelligence-legend-intensity-item" key={score}>
              <div
                className="intelligence-legend-dot intelligence-legend-dot--intensity"
                style={{
                  background: getTraitIntensityStyle(COGNITIVE_GREEN_HUE, score, iqBounds).barFill,
                }}
              />
              <span className="intelligence-legend-intensity-score">{score}</span>
            </div>
          ))}
          <span className="intelligence-legend-intensity-hint">10 = vivid · column min = none</span>
        </div>
      </div>

      <div className="intelligence-filter-group">
        <span className="intelligence-filter-group-label">Size</span>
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
        <span className="intelligence-filter-group-label">Core &amp; behavioural</span>
        <div className="intelligence-filter-badges" role="group" aria-label="Core and behavioural dimension filters">
          {coreDims.map(renderDimBadge)}
        </div>
      </div>

      <div className="intelligence-filter-group">
        <span className="intelligence-filter-group-label">Social friction</span>
        <div className="intelligence-filter-badges" role="group" aria-label="Social friction filters">
          {socDogDim && renderDimBadge(socDogDim)}
          {socHumanDim && renderDimBadge(socHumanDim)}
        </div>
      </div>

      <div className="intelligence-filter-group">
        <span className="intelligence-filter-group-label">Instinct types</span>
        <div className="intelligence-filter-badges" role="group" aria-label="Instinct type filters">
          {instinctDim && renderDimBadge(instinctDim)}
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
        <p className="intelligence-filter-group-link">
          <a href="#instinct-training-leverage">Instinct training leverage</a> — open a breed above, then scroll here
        </p>
      </div>

      <div className="intelligence-filter-group">
        <span className="intelligence-filter-group-label">Daily workload &amp; maintenance</span>
        <div className="intelligence-filter-badges" role="group" aria-label="Daily workload and maintenance filters">
          {workloadDim && renderDimBadge(workloadDim)}
          {onToggleExclude && (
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
          )}
        </div>
        {showWorkloadExclusions && onToggleExclude && (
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
      </div>

      <div className="intelligence-filter-group">
        <span className="intelligence-filter-group-label">Stress &amp; neuroticism</span>
        <div className="intelligence-filter-badges" role="group" aria-label="Stress and neuroticism filters">
          {neuroDim && renderDimBadge(neuroDim)}
          {onToggleExclude && (
            <button
              type="button"
              className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${showStressExclusions ? ' is-open' : ''}`}
              aria-expanded={showStressExclusions}
              onClick={() => setShowStressExclusions((prev) => !prev)}
            >
              <span>
                {showStressExclusions ? 'Hide stress exclusions' : 'Exclude stress patterns'}
              </span>
              {excludedNeuroCount > 0 && (
                <span className="intelligence-stress-exclude-count">{excludedNeuroCount} hidden</span>
              )}
              <span aria-hidden="true">{showStressExclusions ? '▴' : '▾'}</span>
            </button>
          )}
        </div>
        {showStressExclusions && onToggleExclude && (
          <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Exclude stress patterns">
            <span className="intelligence-stress-exclude-hint">
              🚫 Click any stress pattern to hide matching breeds from the table:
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
      </div>
    </div>
  );
}

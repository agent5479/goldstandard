import { useState } from 'react';
import {
  AGILITY_PATTERN_META,
  COGNITIVE_DIMENSIONS,
  DIMENSION_ICONS,
  getWorkloadTier,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  NEURO_PATTERN_META,
  RISK_FACTOR_META,
  SOCIAL_PATTERN_META,
  TRAINING_CURRENCY_META,
  WORKLOAD_TIER_META,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type HumanSocialPattern,
  type InstinctSubtype,
  type IntelligenceDimension,
  type NeuroPattern,
  type RiskFactor,
  type SocialPattern,
  type TrainingCurrency,
  type TraitSegment,
  type WorkloadTier,
} from '../../data/dogIntelligence';
import { SIZE_CLASS_META, type SizeClass } from '../../data/breedSizeGrades';
import {
  COAT_COLOR_BY_KEY,
  COAT_COLOR_META,
  type CoatColor,
} from '../../data/breedIdentity';
import { COGNITIVE_GREEN_HUE } from '../../utils/scoreSpectrum';
import IntelligenceDimensionChip from './IntelligenceDimensionChip';
import IntelligenceFilterBadge, {
  type FilterBadgeState,
  type FilterOrderRole,
} from './IntelligenceFilterBadge';
import {
  getInstinctFilterIcon,
  getSizeFilterIcon,
  getSpecialistFilterIcon,
} from './IntelligenceFilterIcons';

export type InstinctFilterKey = `inst:${InstinctSubtype}`;
export type NeuroFilterKey = `neuro:${NeuroPattern}`;
export type AgilityFilterKey = `agil:${AgilityPattern}`;
export type WorkloadFilterKey = `workload:${WorkloadTier}`;
export type DogSocialFilterKey = `soc_dog:${SocialPattern}`;
export type HumanSocialFilterKey = `soc_human:${HumanSocialPattern}`;
export type CurrencyFilterKey = `currency:${TrainingCurrency}`;
export type RiskFilterKey = `risk:${RiskFactor}`;
export type DimensionFilterKey = `dim:${IntelligenceDimension}`;
export type TraitFilterKey =
  | InstinctFilterKey
  | NeuroFilterKey
  | AgilityFilterKey
  | WorkloadFilterKey
  | DogSocialFilterKey
  | HumanSocialFilterKey
  | CurrencyFilterKey
  | RiskFilterKey
  | DimensionFilterKey;
export type SizeFilterKey = `size:${(typeof SIZE_CLASS_META)[number]['key']}`;
export type CoatFilterKey = 'coat:hypoallergenic';
export type ColorFilterKey = `color:${CoatColor}`;
export type TableFilterKey = TraitFilterKey | SizeFilterKey | CoatFilterKey | ColorFilterKey;

const SEGMENT_FILTER_MIN_WEIGHT = 0.08;
const BEHAVIORAL_SCORE_MIN = 6;
const COGNITIVE_SCORE_MIN = 7;
const INSTINCT_DIM_SCORE_MIN = 8;

export function isSizeFilterKey(key: TableFilterKey): key is SizeFilterKey {
  return key.startsWith('size:');
}

export function isCoatFilterKey(key: TableFilterKey): key is CoatFilterKey {
  return key === 'coat:hypoallergenic';
}

export function isColorFilterKey(key: TableFilterKey): key is ColorFilterKey {
  return key.startsWith('color:');
}

export function isTraitFilterKey(key: TableFilterKey): key is TraitFilterKey {
  return !isSizeFilterKey(key) && !isCoatFilterKey(key) && !isColorFilterKey(key);
}

export interface SplitTableFilters {
  sizeFilters: SizeClass[];
  colorFilters: CoatColor[];
  traitFilters: TraitFilterKey[];
  filteringTraits: TraitFilterKey[];
  orderingTrait: TraitFilterKey | null;
}

export function splitTableFilters(
  filters: Iterable<TableFilterKey>,
  requireAllTraits = false
): SplitTableFilters {
  const sizeFilters: SizeClass[] = [];
  const colorFilters: CoatColor[] = [];
  const traitFilters: TraitFilterKey[] = [];

  for (const key of filters) {
    if (isSizeFilterKey(key)) {
      sizeFilters.push(key.slice(5) as SizeClass);
    } else if (isColorFilterKey(key)) {
      colorFilters.push(key.slice(6) as CoatColor);
    } else if (!isCoatFilterKey(key)) {
      traitFilters.push(key);
    }
  }

  if (traitFilters.length === 0) {
    return {
      sizeFilters,
      colorFilters,
      traitFilters,
      filteringTraits: [],
      orderingTrait: null,
    };
  }

  if (requireAllTraits) {
    return {
      sizeFilters,
      colorFilters,
      traitFilters,
      filteringTraits: traitFilters,
      orderingTrait: null,
    };
  }

  if (traitFilters.length === 1) {
    return {
      sizeFilters,
      colorFilters,
      traitFilters,
      filteringTraits: [traitFilters[0]],
      orderingTrait: traitFilters[0],
    };
  }

  return {
    sizeFilters,
    colorFilters,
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
    return (
      profile.instinctSegments.some(
        (seg) => seg.key === key && seg.weight >= SEGMENT_FILTER_MIN_WEIGHT
      ) || (profile.instinctScores[key] ?? 0) >= 7
    );
  }
  if (filter.startsWith('neuro:')) {
    const key = filter.slice(6) as NeuroPattern;
    return (
      profile.neuroSegments.some(
        (seg) => seg.key === key && seg.weight >= SEGMENT_FILTER_MIN_WEIGHT
      ) || (profile.neuroScores[key] ?? 0) >= 6.5
    );
  }
  if (filter.startsWith('agil:')) {
    const key = filter.slice(5) as AgilityPattern;
    return (
      profile.agilitySegments.some(
        (seg) => seg.key === key && seg.weight >= SEGMENT_FILTER_MIN_WEIGHT
      ) || (profile.agilityScores[key] ?? 0) >= 6.8
    );
  }
  if (filter.startsWith('workload:')) {
    const tier = filter.slice(9) as WorkloadTier;
    return getWorkloadTier(profile.scores.workload) === tier;
  }
  if (filter.startsWith('soc_dog:')) {
    const key = filter.slice(8) as SocialPattern;
    return (
      profile.socialSegments.some(
        (seg) => seg.key === key && seg.weight >= SEGMENT_FILTER_MIN_WEIGHT
      ) || (profile.socialScores[key] ?? 0) >= 6.5
    );
  }
  if (filter.startsWith('soc_human:')) {
    const key = filter.slice(10) as HumanSocialPattern;
    return (
      profile.humanSocialSegments.some(
        (seg) => seg.key === key && seg.weight >= SEGMENT_FILTER_MIN_WEIGHT
      ) || (profile.humanSocialScores[key] ?? 0) >= 6.5
    );
  }
  if (filter.startsWith('currency:')) {
    const key = filter.slice(9) as TrainingCurrency;
    return (
      profile.currencySegments.some(
        (seg) => seg.key === key && seg.weight >= 0.22
      ) || (profile.currencyScores[key] ?? 0) >= 7.5
    );
  }
  if (filter.startsWith('risk:')) {
    const key = filter.slice(5) as RiskFactor;
    return (profile.riskScores[key] ?? 0) >= 6.5;
  }

  const key = filter.slice(4) as IntelligenceDimension;
  return profile.scores[key] >= getDimensionFilterMinScore(key);
}

export function matchesSingleExcludedFilter(
  profile: DogIntelligenceProfile,
  filter: TableFilterKey
): boolean {
  if (isSizeFilterKey(filter)) {
    return profile.sizeClass === (filter.slice(5) as SizeClass);
  }
  if (isCoatFilterKey(filter)) {
    return profile.hypoallergenic;
  }
  if (isColorFilterKey(filter)) {
    return profile.coatColors.includes(filter.slice(6) as CoatColor);
  }
  return matchesSingleTraitFilter(profile, filter);
}

export function getTraitFilterScore(
  profile: DogIntelligenceProfile,
  trait: TraitFilterKey
): number {
  if (trait.startsWith('inst:')) {
    return profile.instinctScores[trait.slice(5) as InstinctSubtype] ?? 0;
  }
  if (trait.startsWith('neuro:')) {
    return profile.neuroScores[trait.slice(6) as NeuroPattern] ?? 0;
  }
  if (trait.startsWith('agil:')) {
    return profile.agilityScores[trait.slice(5) as AgilityPattern] ?? 0;
  }
  if (trait.startsWith('workload:')) {
    return profile.scores.workload;
  }
  if (trait.startsWith('soc_dog:')) {
    return profile.socialScores[trait.slice(8) as SocialPattern] ?? 0;
  }
  if (trait.startsWith('soc_human:')) {
    return profile.humanSocialScores[trait.slice(10) as HumanSocialPattern] ?? 0;
  }
  if (trait.startsWith('currency:')) {
    return profile.currencyScores[trait.slice(9) as TrainingCurrency] ?? 0;
  }
  if (trait.startsWith('risk:')) {
    return profile.riskScores[trait.slice(5) as RiskFactor] ?? 0;
  }
  return profile.scores[trait.slice(4) as IntelligenceDimension] ?? 0;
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
  kind: 'inst' | 'neuro' | 'agil' | 'workload' | 'soc_dog' | 'soc_human' | 'currency' | 'risk' | 'dim';
  label: string;
  rankLabel: string;
  hue: string;
  description: string;
  dimension?: IntelligenceDimension;
}

export function getTraitFilterMeta(trait: TraitFilterKey): TraitFilterMeta | null {
  if (trait.startsWith('inst:')) {
    const meta = INSTINCT_SUBTYPE_META.find((m) => m.key === trait.slice(5));
    return meta
      ? {
          trait,
          kind: 'inst',
          label: meta.label,
          rankLabel: `${meta.label} instinct`,
          hue: meta.hue,
          description: meta.description,
        }
      : null;
  }
  if (trait.startsWith('neuro:')) {
    const meta = NEURO_PATTERN_META.find((m) => m.key === trait.slice(6));
    return meta
      ? {
          trait,
          kind: 'neuro',
          label: meta.label,
          rankLabel: meta.label,
          hue: meta.hue,
          description: meta.description,
        }
      : null;
  }
  if (trait.startsWith('agil:')) {
    const meta = AGILITY_PATTERN_META.find((m) => m.key === trait.slice(5));
    return meta
      ? {
          trait,
          kind: 'agil',
          label: meta.label,
          rankLabel: meta.label,
          hue: meta.hue,
          description: meta.description,
        }
      : null;
  }
  if (trait.startsWith('workload:')) {
    const meta = WORKLOAD_TIER_META.find((m) => m.key === trait.slice(9));
    return meta
      ? {
          trait,
          kind: 'workload',
          label: meta.label,
          rankLabel: meta.label,
          hue: meta.hue,
          description: meta.description,
        }
      : null;
  }
  if (trait.startsWith('soc_dog:')) {
    const meta = SOCIAL_PATTERN_META.find((m) => m.key === trait.slice(8));
    return meta
      ? {
          trait,
          kind: 'soc_dog',
          label: meta.label,
          rankLabel: meta.label,
          hue: meta.hue,
          description: meta.description,
        }
      : null;
  }
  if (trait.startsWith('soc_human:')) {
    const meta = HUMAN_SOCIAL_PATTERN_META.find((m) => m.key === trait.slice(10));
    return meta
      ? {
          trait,
          kind: 'soc_human',
          label: meta.label,
          rankLabel: meta.label,
          hue: meta.hue,
          description: meta.description,
        }
      : null;
  }
  if (trait.startsWith('currency:')) {
    const meta = TRAINING_CURRENCY_META.find((m) => m.key === trait.slice(9));
    return meta
      ? {
          trait,
          kind: 'currency',
          label: meta.label,
          rankLabel: meta.label,
          hue: meta.hue,
          description: meta.description,
        }
      : null;
  }
  if (trait.startsWith('risk:')) {
    const meta = RISK_FACTOR_META.find((m) => m.key === trait.slice(5));
    return meta
      ? {
          trait,
          kind: 'risk',
          label: meta.label,
          rankLabel: meta.label,
          hue: meta.hue,
          description: meta.description,
        }
      : null;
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

export function getTableFilterLabelMeta(key: TableFilterKey): { label: string; hue: string } | null {
  if (isSizeFilterKey(key)) {
    const meta = SIZE_CLASS_META.find((m) => m.key === key.slice(5));
    return meta ? { label: meta.label, hue: meta.hue } : null;
  }
  if (isCoatFilterKey(key)) {
    return { label: 'Hypoallergenic', hue: '#0EA5E9' };
  }
  if (isColorFilterKey(key)) {
    const meta = COAT_COLOR_BY_KEY.get(key.slice(6) as CoatColor);
    return meta ? { label: meta.label, hue: meta.hue } : null;
  }
  const meta = getTraitFilterMeta(key);
  return meta ? { label: meta.label, hue: meta.hue } : null;
}

export function matchesTableFilters(
  profile: DogIntelligenceProfile,
  includedFilters: Iterable<TableFilterKey>,
  excludedFilters: Iterable<TableFilterKey>,
  requireAllTraits = false
): boolean {
  const includedList = [...includedFilters];
  const { sizeFilters, colorFilters, filteringTraits } = splitTableFilters(
    includedList,
    requireAllTraits
  );

  if (sizeFilters.length > 0 && !sizeFilters.includes(profile.sizeClass)) {
    return false;
  }

  if (
    colorFilters.length > 0 &&
    !colorFilters.some((color) => profile.coatColors.includes(color))
  ) {
    return false;
  }

  if (includedList.includes('coat:hypoallergenic') && !profile.hypoallergenic) {
    return false;
  }

  for (const trait of filteringTraits) {
    if (!matchesSingleTraitFilter(profile, trait)) {
      return false;
    }
  }

  for (const excluded of excludedFilters) {
    if (matchesSingleExcludedFilter(profile, excluded)) {
      return false;
    }
  }

  return true;
}

interface IntelligenceTableFiltersProps {
  includedFilters: readonly TableFilterKey[];
  excludedFilters: ReadonlySet<TableFilterKey>;
  rankColumnOverrideLabel?: string | null;
  activeDimension?: IntelligenceDimension;
  hasActiveSubTrait?: boolean;
  onSelectDimension?: (key: IntelligenceDimension) => void;
  onCycleFilter: (key: TableFilterKey) => void;
  onRemoveFilter: (key: TableFilterKey) => void;
  onClearAll: () => void;
}

function countPrefixStates(
  prefix: string,
  included: readonly TableFilterKey[],
  excluded: ReadonlySet<TableFilterKey>
): { inc: number; exc: number } {
  let inc = 0;
  let exc = 0;
  for (const k of included) {
    if (k.startsWith(prefix)) inc++;
  }
  for (const k of excluded) {
    if (k.startsWith(prefix)) exc++;
  }
  return { inc, exc };
}

export default function IntelligenceTableFilters({
  includedFilters,
  excludedFilters,
  rankColumnOverrideLabel,
  activeDimension = 'iq',
  hasActiveSubTrait = false,
  onSelectDimension,
  onCycleFilter,
  onRemoveFilter,
  onClearAll,
}: IntelligenceTableFiltersProps) {
  const [openDrawer, setOpenDrawer] = useState<
    null | 'agil' | 'workload' | 'neuro' | 'soc_dog' | 'soc_human' | 'currency' | 'risk'
  >(null);

  const toggleDrawer = (
    id: 'agil' | 'workload' | 'neuro' | 'soc_dog' | 'soc_human' | 'currency' | 'risk'
  ) => {
    setOpenDrawer((prev) => (prev === id ? null : id));
  };

  const includedSet = new Set(includedFilters);
  const requireAll = Boolean(rankColumnOverrideLabel);
  const { traitFilters } = splitTableFilters(includedFilters, requireAll);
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

  const getBadgeState = (key: TableFilterKey): FilterBadgeState => {
    if (includedSet.has(key)) return 'include';
    if (excludedFilters.has(key)) return 'exclude';
    return 'neutral';
  };

  const totalActive = includedFilters.length + excludedFilters.size;
  const agilCounts = countPrefixStates('agil:', includedFilters, excludedFilters);
  const workloadCounts = countPrefixStates('workload:', includedFilters, excludedFilters);
  const neuroCounts = countPrefixStates('neuro:', includedFilters, excludedFilters);
  const dogSocialCounts = countPrefixStates('soc_dog:', includedFilters, excludedFilters);
  const humanSocialCounts = countPrefixStates('soc_human:', includedFilters, excludedFilters);
  const currencyCounts = countPrefixStates('currency:', includedFilters, excludedFilters);
  const riskCounts = countPrefixStates('risk:', includedFilters, excludedFilters);

  const renderDrawerCount = (counts: { inc: number; exc: number }) => {
    if (counts.inc === 0 && counts.exc === 0) return null;
    const parts: string[] = [];
    if (counts.inc > 0) parts.push(`${counts.inc} ✓`);
    if (counts.exc > 0) parts.push(`${counts.exc} ✕`);
    return <span className="intelligence-stress-exclude-count">{parts.join(' · ')}</span>;
  };

  return (
    <div className="intelligence-table-filters">
      <div className="intelligence-table-filters-header">
        <span className="intelligence-table-filters-title">Filters &amp; column display</span>
        {totalActive > 0 && (
          <button type="button" className="intelligence-clear-btn" onClick={onClearAll}>
            Clear all ({totalActive})
          </button>
        )}
        <span className="intelligence-table-filters-hint">
          Tap once to include (✓) · twice to exclude (✕) · third time to clear
        </span>
      </div>

      {totalActive > 0 && (
        <div className="intelligence-active-filters-bar" role="region" aria-label="Active filters">
          {includedFilters.map((key) => {
            const meta = getTableFilterLabelMeta(key);
            if (!meta) return null;
            return (
              <button
                key={`inc-${key}`}
                type="button"
                className="intelligence-active-summary-pill is-included"
                onClick={() => onRemoveFilter(key)}
                title={`Click to clear included filter: ${meta.label}`}
              >
                <span className="intelligence-active-summary-mark" aria-hidden="true">✓</span>
                <span
                  className="intelligence-trait-legend-swatch"
                  style={{ backgroundColor: meta.hue }}
                  aria-hidden="true"
                />
                <span>{meta.label}</span>
                <span aria-hidden="true">×</span>
              </button>
            );
          })}
          {[...excludedFilters].map((key) => {
            const meta = getTableFilterLabelMeta(key);
            if (!meta) return null;
            return (
              <button
                key={`exc-${key}`}
                type="button"
                className="intelligence-active-summary-pill is-excluded"
                onClick={() => onRemoveFilter(key)}
                title={`Click to clear excluded filter: ${meta.label}`}
              >
                <span className="intelligence-active-summary-mark" aria-hidden="true">✕</span>
                <span
                  className="intelligence-trait-legend-swatch"
                  style={{ backgroundColor: meta.hue }}
                  aria-hidden="true"
                />
                <span>{meta.label}</span>
                <span aria-hidden="true">×</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="intelligence-filter-section">
        <div className="intelligence-filter-group">
          <span className="intelligence-filter-group-label">Size &amp; coat</span>
          <div className="intelligence-filter-badges" role="group" aria-label="Size and coat filters">
            {SIZE_CLASS_META.map((meta) => {
              const key = `size:${meta.key}` as TableFilterKey;
              return (
                <IntelligenceFilterBadge
                  key={meta.key}
                  label={meta.label}
                  color={meta.hue}
                  description={meta.description}
                  icon={getSizeFilterIcon(meta.key, meta.hue)}
                  filterState={getBadgeState(key)}
                  onToggle={() => onCycleFilter(key)}
                />
              );
            })}
            <IntelligenceFilterBadge
              key="coat:hypoallergenic"
              label="Hypoallergenic"
              color="#0EA5E9"
              description="Low-shedding, hair-type, or single-coat breeds suited to allergy-sensitive households (no dog is 100% allergen-free)."
              icon={<span className="intelligence-filter-badge-emoji" aria-hidden="true">✨</span>}
              filterState={getBadgeState('coat:hypoallergenic')}
              onToggle={() => onCycleFilter('coat:hypoallergenic')}
            />
          </div>
        </div>

        <div className="intelligence-filter-group">
          <span className="intelligence-filter-group-label">Coat colour</span>
          <div className="intelligence-filter-badges" role="group" aria-label="Coat colour filters">
            {COAT_COLOR_META.map((meta) => {
              const key = `color:${meta.key}` as TableFilterKey;
              return (
                <IntelligenceFilterBadge
                  key={key}
                  label={meta.label}
                  color={meta.hue}
                  description={meta.description}
                  icon={
                    <span
                      className="coat-swatch-dot"
                      style={{
                        background: meta.swatchBackground,
                        borderColor: meta.borderColor,
                      }}
                      aria-hidden="true"
                    />
                  }
                  filterState={getBadgeState(key)}
                  onToggle={() => onCycleFilter(key)}
                />
              );
            })}
          </div>
        </div>

        <div className="intelligence-filter-group">
          <span className="intelligence-filter-group-label">Instinct</span>
          <div className="intelligence-filter-badges" role="group" aria-label="Instinct filters">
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
                  filterState={getBadgeState(key)}
                  orderNumber={orderInfo?.orderNumber}
                  orderRole={orderInfo?.orderRole}
                  onToggle={() => onCycleFilter(key)}
                />
              );
            })}
          </div>
        </div>

        <div className="intelligence-filter-group">
          <span className="intelligence-filter-group-label">
            Specialist filters (tap to open)
          </span>
          <div className="intelligence-exclude-triggers" role="group" aria-label="Specialist filters">
            <button
              type="button"
              className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${openDrawer === 'agil' ? ' is-open' : ''}`}
              aria-expanded={openDrawer === 'agil'}
              onClick={() => toggleDrawer('agil')}
            >
              <span>💨 Agility &amp; movement</span>
              {renderDrawerCount(agilCounts)}
              <span aria-hidden="true">{openDrawer === 'agil' ? '▴' : '▾'}</span>
            </button>
            <button
              type="button"
              className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${openDrawer === 'workload' ? ' is-open' : ''}`}
              aria-expanded={openDrawer === 'workload'}
              onClick={() => toggleDrawer('workload')}
            >
              <span>🏋️ Maintenance tier</span>
              {renderDrawerCount(workloadCounts)}
              <span aria-hidden="true">{openDrawer === 'workload' ? '▴' : '▾'}</span>
            </button>
            <button
              type="button"
              className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${openDrawer === 'neuro' ? ' is-open' : ''}`}
              aria-expanded={openDrawer === 'neuro'}
              onClick={() => toggleDrawer('neuro')}
            >
              <span>🌀 Neuroticism / stress</span>
              {renderDrawerCount(neuroCounts)}
              <span aria-hidden="true">{openDrawer === 'neuro' ? '▴' : '▾'}</span>
            </button>
            <button
              type="button"
              className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${openDrawer === 'soc_dog' ? ' is-open' : ''}`}
              aria-expanded={openDrawer === 'soc_dog'}
              onClick={() => toggleDrawer('soc_dog')}
            >
              <span>🐕 Dog-social friction</span>
              {renderDrawerCount(dogSocialCounts)}
              <span aria-hidden="true">{openDrawer === 'soc_dog' ? '▴' : '▾'}</span>
            </button>
            <button
              type="button"
              className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${openDrawer === 'soc_human' ? ' is-open' : ''}`}
              aria-expanded={openDrawer === 'soc_human'}
              onClick={() => toggleDrawer('soc_human')}
            >
              <span>🧑 Human-social friction</span>
              {renderDrawerCount(humanSocialCounts)}
              <span aria-hidden="true">{openDrawer === 'soc_human' ? '▴' : '▾'}</span>
            </button>
            <button
              type="button"
              className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${openDrawer === 'currency' ? ' is-open' : ''}`}
              aria-expanded={openDrawer === 'currency'}
              onClick={() => toggleDrawer('currency')}
            >
              <span>🎁 Training currency</span>
              {renderDrawerCount(currencyCounts)}
              <span aria-hidden="true">{openDrawer === 'currency' ? '▴' : '▾'}</span>
            </button>
            <button
              type="button"
              className={`intelligence-filter-more-btn intelligence-stress-exclude-btn${openDrawer === 'risk' ? ' is-open' : ''}`}
              aria-expanded={openDrawer === 'risk'}
              onClick={() => toggleDrawer('risk')}
            >
              <span>⚠️ Risk watchouts</span>
              {renderDrawerCount(riskCounts)}
              <span aria-hidden="true">{openDrawer === 'risk' ? '▴' : '▾'}</span>
            </button>
          </div>

          {openDrawer === 'agil' && (
            <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Agility and movement filters">
              <div className="intelligence-filter-badges">
                {AGILITY_PATTERN_META.map((meta) => {
                  const key = `agil:${meta.key}` as TraitFilterKey;
                  const orderInfo = traitOrderMap.get(key);
                  return (
                    <IntelligenceFilterBadge
                      key={key}
                      label={meta.label}
                      color={meta.hue}
                      description={meta.description}
                      icon={getSpecialistFilterIcon(key)}
                      filterState={getBadgeState(key)}
                      orderNumber={orderInfo?.orderNumber}
                      orderRole={orderInfo?.orderRole}
                      onToggle={() => onCycleFilter(key)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {openDrawer === 'workload' && (
            <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Maintenance tier filters">
              <div className="intelligence-filter-badges">
                {WORKLOAD_TIER_META.map((meta) => {
                  const key = `workload:${meta.key}` as TraitFilterKey;
                  const orderInfo = traitOrderMap.get(key);
                  return (
                    <IntelligenceFilterBadge
                      key={key}
                      label={meta.label}
                      color={meta.hue}
                      description={meta.description}
                      icon={getSpecialistFilterIcon(key)}
                      filterState={getBadgeState(key)}
                      orderNumber={orderInfo?.orderNumber}
                      orderRole={orderInfo?.orderRole}
                      onToggle={() => onCycleFilter(key)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {openDrawer === 'neuro' && (
            <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Neuroticism and stress filters">
              <div className="intelligence-filter-badges">
                {NEURO_PATTERN_META.map((meta) => {
                  const key = `neuro:${meta.key}` as TraitFilterKey;
                  const orderInfo = traitOrderMap.get(key);
                  return (
                    <IntelligenceFilterBadge
                      key={key}
                      label={meta.label}
                      color={meta.hue}
                      description={meta.description}
                      icon={getSpecialistFilterIcon(key)}
                      filterState={getBadgeState(key)}
                      orderNumber={orderInfo?.orderNumber}
                      orderRole={orderInfo?.orderRole}
                      onToggle={() => onCycleFilter(key)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {openDrawer === 'soc_dog' && (
            <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Dog-social friction filters">
              <div className="intelligence-filter-badges">
                {SOCIAL_PATTERN_META.map((meta) => {
                  const key = `soc_dog:${meta.key}` as TraitFilterKey;
                  const orderInfo = traitOrderMap.get(key);
                  return (
                    <IntelligenceFilterBadge
                      key={key}
                      label={meta.label}
                      color={meta.hue}
                      description={meta.description}
                      icon={getSpecialistFilterIcon(key)}
                      filterState={getBadgeState(key)}
                      orderNumber={orderInfo?.orderNumber}
                      orderRole={orderInfo?.orderRole}
                      onToggle={() => onCycleFilter(key)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {openDrawer === 'soc_human' && (
            <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Human-social friction filters">
              <div className="intelligence-filter-badges">
                {HUMAN_SOCIAL_PATTERN_META.map((meta) => {
                  const key = `soc_human:${meta.key}` as TraitFilterKey;
                  const orderInfo = traitOrderMap.get(key);
                  return (
                    <IntelligenceFilterBadge
                      key={key}
                      label={meta.label}
                      color={meta.hue}
                      description={meta.description}
                      icon={getSpecialistFilterIcon(key)}
                      filterState={getBadgeState(key)}
                      orderNumber={orderInfo?.orderNumber}
                      orderRole={orderInfo?.orderRole}
                      onToggle={() => onCycleFilter(key)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {openDrawer === 'currency' && (
            <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Training currency filters">
              <div className="intelligence-filter-badges">
                {TRAINING_CURRENCY_META.map((meta) => {
                  const key = `currency:${meta.key}` as TraitFilterKey;
                  const orderInfo = traitOrderMap.get(key);
                  return (
                    <IntelligenceFilterBadge
                      key={key}
                      label={meta.label}
                      color={meta.hue}
                      description={meta.description}
                      icon={getSpecialistFilterIcon(key)}
                      filterState={getBadgeState(key)}
                      orderNumber={orderInfo?.orderNumber}
                      orderRole={orderInfo?.orderRole}
                      onToggle={() => onCycleFilter(key)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {openDrawer === 'risk' && (
            <div className="intelligence-stress-exclude-drawer" role="group" aria-label="Risk watchout filters">
              <div className="intelligence-filter-badges">
                {RISK_FACTOR_META.map((meta) => {
                  const key = `risk:${meta.key}` as TraitFilterKey;
                  const orderInfo = traitOrderMap.get(key);
                  return (
                    <IntelligenceFilterBadge
                      key={key}
                      label={meta.label}
                      color={meta.hue}
                      description={meta.description}
                      icon={getSpecialistFilterIcon(key)}
                      filterState={getBadgeState(key)}
                      orderNumber={orderInfo?.orderNumber}
                      orderRole={orderInfo?.orderRole}
                      onToggle={() => onCycleFilter(key)}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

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
                  icon={DIMENSION_ICONS[dim.key]}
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

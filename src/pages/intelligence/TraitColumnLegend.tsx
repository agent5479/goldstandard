import {
  AGILITY_PATTERN_META,
  getWorkloadTier,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  NEURO_PATTERN_META,
  SOCIAL_PATTERN_META,
  WORKLOAD_TIER_META,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type HumanSocialPattern,
  type InstinctSubtype,
  type NeuroPattern,
  type SocialPattern,
  type WorkloadTier,
} from '../../data/dogIntelligence';

export type SegmentedLegendDimension = 'inst' | 'neuro' | 'soc_dog' | 'soc_human' | 'agil';

export type ExcludePatternKey =
  | `inst:${InstinctSubtype}`
  | `neuro:${NeuroPattern}`
  | `soc_dog:${SocialPattern}`
  | `soc_human:${HumanSocialPattern}`
  | `workload:${WorkloadTier}`
  | `agil:${AgilityPattern}`;

const EXCLUDE_MIN_WEIGHT = 0.08;

export function matchesSingleExcludedPattern(
  profile: DogIntelligenceProfile,
  excludeKey: ExcludePatternKey
): boolean {
  if (excludeKey.startsWith('inst:')) {
    const key = excludeKey.slice(5) as InstinctSubtype;
    return (
      profile.instinctSegments.some((s) => s.key === key && s.weight >= EXCLUDE_MIN_WEIGHT) ||
      (profile.instinctScores[key] ?? 0) >= 7
    );
  }
  if (excludeKey.startsWith('neuro:')) {
    const key = excludeKey.slice(6) as NeuroPattern;
    return (
      profile.neuroSegments.some((s) => s.key === key && s.weight >= EXCLUDE_MIN_WEIGHT) ||
      (profile.neuroScores[key] ?? 0) >= 6.5
    );
  }
  if (excludeKey.startsWith('soc_dog:')) {
    const key = excludeKey.slice(8) as SocialPattern;
    return (
      profile.socialSegments.some((s) => s.key === key && s.weight >= EXCLUDE_MIN_WEIGHT) ||
      (profile.socialScores[key] ?? 0) >= 6.5
    );
  }
  if (excludeKey.startsWith('workload:')) {
    const tier = excludeKey.slice(9) as WorkloadTier;
    return getWorkloadTier(profile.scores.workload) === tier;
  }
  if (excludeKey.startsWith('agil:')) {
    const key = excludeKey.slice(5) as AgilityPattern;
    return (
      profile.agilitySegments.some((s) => s.key === key && s.weight >= EXCLUDE_MIN_WEIGHT) ||
      (profile.agilityScores[key] ?? 0) >= 6.5
    );
  }
  const key = excludeKey.slice(10) as HumanSocialPattern;
  return (
    profile.humanSocialSegments.some((s) => s.key === key && s.weight >= EXCLUDE_MIN_WEIGHT) ||
    (profile.humanSocialScores[key] ?? 0) >= 6.5
  );
}

export function isExcludedByPatterns(
  profile: DogIntelligenceProfile,
  excluded: Iterable<ExcludePatternKey>
): boolean {
  for (const key of excluded) {
    if (matchesSingleExcludedPattern(profile, key)) return true;
  }
  return false;
}

export function getExcludePatternMeta(excludeKey: ExcludePatternKey): { label: string; hue: string } | null {
  if (excludeKey.startsWith('inst:')) {
    const meta = INSTINCT_SUBTYPE_META.find((m) => m.key === excludeKey.slice(5));
    return meta ? { label: meta.label, hue: meta.hue } : null;
  }
  if (excludeKey.startsWith('neuro:')) {
    const meta = NEURO_PATTERN_META.find((m) => m.key === excludeKey.slice(6));
    return meta ? { label: meta.label, hue: meta.hue } : null;
  }
  if (excludeKey.startsWith('soc_dog:')) {
    const meta = SOCIAL_PATTERN_META.find((m) => m.key === excludeKey.slice(8));
    return meta ? { label: meta.label, hue: meta.hue } : null;
  }
  if (excludeKey.startsWith('workload:')) {
    const meta = WORKLOAD_TIER_META.find((m) => m.key === excludeKey.slice(9));
    return meta ? { label: meta.label, hue: meta.hue } : null;
  }
  if (excludeKey.startsWith('agil:')) {
    const meta = AGILITY_PATTERN_META.find((m) => m.key === excludeKey.slice(5));
    return meta ? { label: meta.label, hue: meta.hue } : null;
  }
  const meta = HUMAN_SOCIAL_PATTERN_META.find((m) => m.key === excludeKey.slice(10));
  return meta ? { label: meta.label, hue: meta.hue } : null;
}

interface TraitColumnLegendProps {
  dimension: SegmentedLegendDimension | null;
  excludedPatterns?: ReadonlySet<ExcludePatternKey>;
  onToggleExclude?: (key: ExcludePatternKey) => void;
  onClearExclusions?: () => void;
}

export default function TraitColumnLegend({
  dimension,
  excludedPatterns,
  onToggleExclude,
  onClearExclusions,
}: TraitColumnLegendProps) {
  const excludedList = excludedPatterns ? [...excludedPatterns] : [];
  if (!dimension && excludedList.length === 0) return null;

  const isInst = dimension === 'inst';
  const isSocDog = dimension === 'soc_dog';
  const isSocHuman = dimension === 'soc_human';
  const isAgil = dimension === 'agil';
  const items = dimension
    ? isInst
      ? INSTINCT_SUBTYPE_META
      : isSocDog
        ? SOCIAL_PATTERN_META
        : isSocHuman
          ? HUMAN_SOCIAL_PATTERN_META
          : isAgil
            ? AGILITY_PATTERN_META
            : NEURO_PATTERN_META
    : [];
  const title = isInst
    ? 'Instinct column key'
    : isSocDog
      ? 'Social friction (dogs) column key'
      : isSocHuman
        ? 'Social friction (humans) column key'
        : isAgil
          ? 'Agility & coordination column key'
          : 'Neuroticism column key';
  const multiNote = isInst
    ? 'Click to hide breeds with this instinct · divided tile = multiple instincts'
    : isSocDog
      ? 'Click to hide breeds with this friction · 10 = high friction, 1 = soft tolerance'
      : isSocHuman
        ? 'Click to hide breeds with this friction · 10 = high friction, 1 = warm tolerance'
        : isAgil
          ? 'Click to hide breeds with this movement style · hover cells for breakdown'
          : 'Click to hide breeds with this pattern · divided tile = multiple patterns';
  const splitGradient = isInst
    ? 'linear-gradient(90deg, #8BC45A 0%, #8BC45A 58%, #4DB892 58%, #4DB892 100%)'
    : isSocDog
      ? 'linear-gradient(90deg, #5EA87B 0%, #5EA87B 58%, #D97E4A 58%, #D97E4A 100%)'
      : isSocHuman
        ? 'linear-gradient(90deg, #5EA87B 0%, #5EA87B 58%, #6E7F9E 58%, #6E7F9E 100%)'
        : isAgil
          ? 'linear-gradient(90deg, #2EA07A 0%, #2EA07A 58%, #3B82F6 58%, #3B82F6 100%)'
          : 'linear-gradient(90deg, #5B9BD5 0%, #5B9BD5 58%, #E06658 58%, #E06658 100%)';

  return (
    <div
      className="intelligence-trait-legend"
      role="region"
      aria-label={dimension ? title : 'Blocked breed patterns'}
    >
      {dimension && (
        <>
          <div className="intelligence-trait-legend-header">
            <span className="intelligence-trait-legend-title">
              {title}{' '}
              {onToggleExclude && (
                <span className="intelligence-trait-legend-exclude-tag" title="These toggles hide matching breeds from the list">
                  🚫 Exclude filter
                </span>
              )}
            </span>
            <span className="intelligence-trait-legend-multi">
              <span
                className="intelligence-trait-legend-split-swatch"
                style={{ backgroundImage: splitGradient }}
                aria-hidden="true"
              />
              <span>{multiNote}</span>
            </span>
          </div>
          <ul className="intelligence-trait-legend-list">
            {items.map((item) => {
              const excludeKey = `${dimension}:${item.key}` as ExcludePatternKey;
              const isExcluded = excludedPatterns?.has(excludeKey) ?? false;
              return (
                <li key={item.key} className="intelligence-trait-legend-item">
                  {onToggleExclude ? (
                    <button
                      type="button"
                      className={`intelligence-trait-legend-btn${isExcluded ? ' is-excluded' : ''}`}
                      aria-pressed={isExcluded}
                      title={`${isExcluded ? 'Stop hiding' : 'Hide'} breeds with ${item.label} — ${item.description}`}
                      onClick={() => onToggleExclude(excludeKey)}
                    >
                      {isExcluded && (
                        <span className="intelligence-trait-legend-blocked" aria-hidden="true">
                          ✕
                        </span>
                      )}
                      <span
                        className="intelligence-trait-legend-swatch"
                        style={{ backgroundColor: item.hue }}
                        aria-hidden="true"
                      />
                      <span className="intelligence-trait-legend-label">{item.label}</span>
                      {!isExcluded && (
                        <span className="intelligence-trait-legend-hide-cue" aria-hidden="true">
                          −
                        </span>
                      )}
                    </button>
                  ) : (
                    <>
                      <span
                        className="intelligence-trait-legend-swatch"
                        style={{ backgroundColor: item.hue }}
                        aria-hidden="true"
                      />
                      <span className="intelligence-trait-legend-label">{item.label}</span>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {excludedList.length > 0 && onToggleExclude && (
        <div className="intelligence-excluded-bar">
          <span className="intelligence-excluded-bar-label">🚫 Excluding breeds with:</span>
          {excludedList.map((key) => {
            const meta = getExcludePatternMeta(key);
            if (!meta) return null;
            return (
              <button
                key={key}
                type="button"
                className="intelligence-excluded-pill"
                onClick={() => onToggleExclude(key)}
                title={`Click to stop hiding ${meta.label}`}
              >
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
          {onClearExclusions && (
            <button
              type="button"
              className="intelligence-clear-btn"
              onClick={onClearExclusions}
            >
              Clear hidden ({excludedList.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
}

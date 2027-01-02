import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BreedPhoto from '../../components/BreedPhoto';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import {
  COAT_COLOR_META,
  type CoatColor,
} from '../../data/breedIdentity';
import {
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import { SIZE_CLASS_META, type SizeClass } from '../../data/breedSizeGrades';
import { getBreedSpiritReading } from '../../data/breedSpiritReadings';
import {
  dogPersonalityProfiles,
  type PersonalityBreedProfile,
} from '../../data/dogPersonalityCatalog';
import {
  computePersonalityRescueSuggestion,
  DEFAULT_PERSONALITY_STATE,
  filterAndRankPersonality,
  filterPersonalityProfiles,
  hasAnyPersonalitySelection,
  hasSelectionOnPersonalityStep,
  omitRangeKey,
  resetPersonalityStepState,
  serializePersonalityHandoff,
  type CoatVibeFilter,
  type LineageFilter,
  type PersonalityWalkthroughState,
  type ScoredPersonalityProfile,
} from '../../data/dogPersonalityFilterEngine';
import {
  HUSTLE_PRESETS,
  OBSESSION_PRESETS,
  PERSONALITY_AGILITY_META,
  PERSONALITY_CURRENCY_META,
  PERSONALITY_GUEST_SOCIAL_META,
  PERSONALITY_INSTINCT_META,
  PERSONALITY_NEURO_META,
  PERSONALITY_PEER_SOCIAL_META,
  PERSONALITY_RISK_META,
  PERSONALITY_SIZE_META,
  PERSONALITY_STEPS,
} from '../../data/dogPersonalityVocabulary';
import { getSizeFilterIcon } from '../intelligence/IntelligenceFilterIcons';
import WalkthroughHistogramSlider from '../walkthrough/WalkthroughHistogramSlider';
import PersonalityStageBoard from './PersonalityStageBoard';
import SpiritChartModal from './SpiritChartModal';
import SpiritMongrelModal from './SpiritMongrelModal';
import { useWalkthroughMode } from '../../hooks/useWalkthroughMode';

const DIM_COLOR = Object.fromEntries(
  INTELLIGENCE_DIMENSIONS.map((d) => [d.key, d.color])
) as Record<IntelligenceDimension, string>;

const COMPANION_COLOR =
  INSTINCT_SUBTYPE_META.find((m) => m.key === 'companion')?.hue ?? '#E88AA8';

const UNIQUE_INSTINCTS = PERSONALITY_INSTINCT_META.filter(
  (m) => m.key !== 'guard' && m.key !== 'companion'
);
const PEER_FRICTION_PATTERNS = PERSONALITY_PEER_SOCIAL_META.filter(
  (m) => m.key !== 'soft_tolerance'
);
const GUEST_FRICTION_PATTERNS = PERSONALITY_GUEST_SOCIAL_META.filter(
  (m) => m.key !== 'soft_handler_openness'
);

function toggleArrayItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function countActiveRanges(map: Partial<Record<string, [number, number]>>): number {
  return Object.values(map).filter((r) => r !== undefined && (r[0] > 1 || r[1] < 10)).length;
}

interface PersonalityWalkthroughViewProps {
  state: PersonalityWalkthroughState;
  onStateChange: React.Dispatch<React.SetStateAction<PersonalityWalkthroughState>>;
  pinnedSlugs: string[];
  onTogglePin: (slug: string) => void;
  onClearPins: () => void;
}

export default function PersonalityWalkthroughView({
  state,
  onStateChange,
  pinnedSlugs,
  onTogglePin,
}: PersonalityWalkthroughViewProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [stepDir, setStepDir] = useState<'forward' | 'back'>('forward');
  const [selectedEntry, setSelectedEntry] = useState<ScoredPersonalityProfile | null>(null);
  const [mongrelOpen, setMongrelOpen] = useState(false);
  const [singleMatchOpen, setSingleMatchOpen] = useState(false);
  const [stageInView, setStageInView] = useState(false);
  const [openDrawers, setOpenDrawers] = useState<Record<string, boolean>>({});
  const prevCountRef = useRef<number | null>(null);
  const { mode, isSimple, setMode, hasSeenHint, markHintSeen } = useWalkthroughMode();

  const toggleDrawer = (key: string) =>
    setOpenDrawers((prev) => ({ ...prev, [key]: !prev[key] }));
  const isDrawerOpen = (key: string, activeCount: number) =>
    !isSimple || activeCount > 0 || Boolean(openDrawers[key]);
  const sliderInteractionMode = isSimple ? 'zone' : 'dual';

  useEffect(() => {
    const el = document.getElementById('wt-stage');
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        setStageInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const goToStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(PERSONALITY_STEPS.length - 1, nextIdx));
    if (clamped === stepIdx) return;
    setStepDir(clamped > stepIdx ? 'forward' : 'back');
    setStepIdx(clamped);
  };

  const totalCount = dogPersonalityProfiles.length;
  const hasActiveFilters = useMemo(() => hasAnyPersonalitySelection(state), [state]);
  const filtered = useMemo(
    () => filterAndRankPersonality(dogPersonalityProfiles, state),
    [state]
  );

  useEffect(() => {
    const prev = prevCountRef.current;
    prevCountRef.current = filtered.length;
    if (prev !== null && prev !== 1 && filtered.length === 1) {
      setSingleMatchOpen(true);
    } else if (filtered.length !== 1 && singleMatchOpen) {
      setSingleMatchOpen(false);
    }
  }, [filtered.length, singleMatchOpen]);

  useEffect(() => {
    if (!singleMatchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSingleMatchOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [singleMatchOpen]);

  const currentStep = PERSONALITY_STEPS[stepIdx]!;
  const stepHasSelection = hasSelectionOnPersonalityStep(currentStep.id, state);
  const isLastStep = stepIdx === PERSONALITY_STEPS.length - 1;
  const activeSteps = PERSONALITY_STEPS.filter((s) =>
    hasSelectionOnPersonalityStep(s.id, state)
  );

  const pinnedProfiles = useMemo(
    () =>
      pinnedSlugs
        .map((slug) => dogPersonalityProfiles.find((p) => p.slug === slug))
        .filter((p): p is PersonalityBreedProfile => p !== undefined),
    [pinnedSlugs]
  );

  const rescueSuggestion = useMemo(() => {
    if (filtered.length > 0) return null;
    const suggestion = computePersonalityRescueSuggestion(dogPersonalityProfiles, state);
    if (!suggestion) return null;
    return {
      ...suggestion,
      onRelax: () => {
        onStateChange((prev) => resetPersonalityStepState(suggestion.stepId, prev));
        const idx = PERSONALITY_STEPS.findIndex((s) => s.id === suggestion.stepId);
        if (idx >= 0) goToStep(idx);
      },
    };
  }, [filtered.length, state, onStateChange]);

  const handoffHref = useMemo(
    () => serializePersonalityHandoff(filtered, totalCount, pinnedSlugs),
    [filtered, totalCount, pinnedSlugs]
  );

  const valuesFor = (
    relaxedPatch: Partial<PersonalityWalkthroughState>,
    extract: (p: PersonalityBreedProfile) => number
  ): number[] =>
    filterPersonalityProfiles(dogPersonalityProfiles, { ...state, ...relaxedPatch }).map(extract);

  const resetAll = () => {
    onStateChange(DEFAULT_PERSONALITY_STATE);
  };

  const runnerUpsFor = (currentSlug: string) =>
    filtered
      .filter((e) => e.profile.slug !== currentSlug)
      .slice(0, 4)
      .map((e) => ({ profile: e.profile, matchPercent: e.matchPercent }));

  const topMatch = filtered[0] ?? null;

  return (
    <main id="personality-studio" className="section-inner wt-shell wt-shell--wide">
      <div className="wt-top-bar">
        <span className="wt-top-links">
          <Link to="/" className="wt-back-link">
            ← Home
          </Link>
          <span aria-hidden="true">·</span>
          <Link to={handoffHref} className="wt-back-link">
            Skip to the full personality table →
          </Link>
        </span>

        <div className="spirit-top-actions">
          {pinnedProfiles.length >= 2 && (
            <button
              type="button"
              className="btn btn-primary spirit-top-btn"
              onClick={() => setMongrelOpen(true)}
            >
              🧬 Read {pinnedProfiles.length}-Breed Spirit Mix
            </button>
          )}
          {hasActiveFilters && topMatch && (
            <button
              type="button"
              className="btn btn-secondary spirit-top-btn"
              onClick={() => setSelectedEntry(topMatch)}
            >
              ✨ Reveal #1 ({topMatch.matchPercent}%)
            </button>
          )}
          <span className="wt-count-badge">
            <strong key={filtered.length} className="wt-count-num">
              {filtered.length}
            </strong>{' '}
            / {totalCount} spirit breeds · {activeSteps.length} step
            {activeSteps.length === 1 ? '' : 's'} tuned
            {pinnedSlugs.length > 0 ? ` · ${pinnedSlugs.length} pinned` : ''}
          </span>
        </div>
      </div>

      <div className="wt-stage-grid">
        <section
          className="wt-card wt-studio"
          aria-label={`Step ${stepIdx + 1} of ${PERSONALITY_STEPS.length}`}
        >
          <div className="wt-density-bar">
            <span className="wt-density-label">
              {isSimple ? 'Tap a zone on any bar chart' : 'Full dual-thumb precision'}
            </span>
            <div className="wt-density-toggle" role="group" aria-label="Slider mode">
              <button
                type="button"
                className={`wt-density-btn${mode === 'simple' ? ' is-active' : ''}`}
                aria-pressed={mode === 'simple'}
                onClick={() => setMode('simple')}
              >
                Simple
              </button>
              <button
                type="button"
                className={`wt-density-btn${mode === 'all' ? ' is-active' : ''}`}
                aria-pressed={mode === 'all'}
                onClick={() => setMode('all')}
              >
                All sliders
              </button>
            </div>
          </div>

          <div className="wt-progress-wrap">
            <div className="wt-progress" role="tablist" aria-label="Personality steps">
              {PERSONALITY_STEPS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === stepIdx}
                  className={`wt-step-dot${i === stepIdx ? ' is-active' : ''}${
                    hasSelectionOnPersonalityStep(s.id, state) ? ' is-done' : ''
                  }`}
                  onClick={() => goToStep(i)}
                  title={s.title}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="wt-progress-bar" aria-hidden="true">
              <div
                className="wt-progress-fill"
                style={{ width: `${((stepIdx + 1) / PERSONALITY_STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {activeSteps.length > 0 && (
            <div className="wt-active-chips" aria-label="Active personality filters">
              {activeSteps.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="wt-active-chip"
                  onClick={() => onStateChange((prev) => resetPersonalityStepState(s.id, prev))}
                  title={`Clear ${s.title}`}
                >
                  <span>
                    {s.icon} {s.title}
                  </span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          )}

          <div key={currentStep.id} className={`wt-step-body wt-enter-${stepDir}`}>
            <p className="section-label">
              {currentStep.icon} Step {stepIdx + 1} of {PERSONALITY_STEPS.length} ·{' '}
              {currentStep.title}
            </p>
            <h1 className="wt-question">{currentStep.prompt}</h1>

            <div className="wt-control-area">
              {currentStep.id === 'presence' && (
                <div className="wt-stack">
                  <div className="wt-silhouette-grid">
                    {SIZE_CLASS_META.map((meta) => {
                      const active = state.sizes.includes(meta.key as SizeClass);
                      const human = PERSONALITY_SIZE_META[meta.key as SizeClass];
                      return (
                        <button
                          key={meta.key}
                          type="button"
                          className={`wt-sil-card${active ? ' is-active' : ''}`}
                          onClick={() =>
                            onStateChange((prev) => ({
                              ...prev,
                              sizes: toggleArrayItem(prev.sizes, meta.key as SizeClass),
                            }))
                          }
                        >
                          <span className="wt-sil-icon">
                            {getSizeFilterIcon(meta.key, active ? '#2d4a2d' : meta.hue)}
                          </span>
                          <strong className="wt-sil-label">{human.humanLabel}</strong>
                          <span className="wt-sil-weight">{human.presenceTag}</span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="wt-group-label">Coat & grooming aesthetic</p>
                  <div className="wt-preset-row">
                    {(
                      [
                        { id: 'any', label: 'Any vibe', sub: 'All coats' },
                        { id: 'polished_low_shed', label: 'Polished / low-shed', sub: 'Tidy & sleek' },
                        { id: 'classic_shed', label: 'Classic / tousled', sub: 'Fur everywhere' },
                      ] as { id: CoatVibeFilter; label: string; sub: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`wt-preset-card${state.coatVibe === opt.id ? ' is-active' : ''}`}
                        onClick={() => onStateChange((prev) => ({ ...prev, coatVibe: opt.id }))}
                      >
                        <span className="wt-preset-label">{opt.label}</span>
                        <span className="wt-preset-sub">{opt.sub}</span>
                      </button>
                    ))}
                  </div>

                  <p className="wt-group-label">Lineage</p>
                  <div className="wt-preset-row">
                    {(
                      [
                        { id: 'all', label: 'All 209 breeds', sub: 'Purebreds + mixes' },
                        { id: 'purebred', label: 'Purebreds only', sub: '195 archetypes' },
                        { id: 'crossbreed', label: 'Designer & NZ mixes', sub: '14 iconic crosses' },
                      ] as { id: LineageFilter; label: string; sub: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`wt-preset-card${state.lineage === opt.id ? ' is-active' : ''}`}
                        onClick={() => onStateChange((prev) => ({ ...prev, lineage: opt.id }))}
                      >
                        <span className="wt-preset-label">{opt.label}</span>
                        <span className="wt-preset-sub">{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {currentStep.id === 'colors' && (
                <div className="wt-stack">
                  <div className="wt-color-picker-head">
                    <span className="wt-group-label">
                      {state.colors.length === 0
                        ? 'Showing all coat colours'
                        : `${state.colors.length} colour${state.colors.length === 1 ? '' : 's'} selected`}
                    </span>
                    {state.colors.length > 0 && (
                      <button
                        type="button"
                        className="intelligence-clear-btn"
                        onClick={() => onStateChange((prev) => ({ ...prev, colors: [] }))}
                      >
                        Any colour
                      </button>
                    )}
                  </div>
                  <div className="wt-color-page-grid" role="group" aria-label="Coat colour filters">
                    {COAT_COLOR_META.map((meta) => {
                      const active = state.colors.includes(meta.key as CoatColor);
                      const matchingCount = filterPersonalityProfiles(dogPersonalityProfiles, {
                        ...state,
                        colors: [meta.key as CoatColor],
                      }).length;
                      return (
                        <button
                          key={meta.key}
                          type="button"
                          className={`wt-color-card${active ? ' is-active' : ''}${matchingCount === 0 && !active ? ' is-empty' : ''}`}
                          onClick={() =>
                            onStateChange((prev) => ({
                              ...prev,
                              colors: toggleArrayItem(prev.colors, meta.key as CoatColor),
                            }))
                          }
                          aria-pressed={active}
                        >
                          <span
                            className="wt-color-card-swatch"
                            style={{
                              background: meta.swatchBackground,
                              borderColor: meta.borderColor,
                            }}
                            aria-hidden="true"
                          />
                          <span className="wt-color-card-copy">
                            <strong>{meta.label}</strong>
                            <span>{meta.description}</span>
                          </span>
                          <span className="wt-color-card-count">{matchingCount}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentStep.id === 'battery' && (
                <div className="wt-stack">
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor(
                      { workloadMin: 1, workloadMax: 10 },
                      (p) => p.scores.workload
                    )}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.workloadMin}
                    highValue={state.workloadMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, workloadMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, workloadMax: v }))}
                    labelPrefix="Daily hustle & restlessness"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Daily hustle and restlessness range"
                    presets={HUSTLE_PRESETS}
                    accentColor={DIM_COLOR.workload}
                    interactionMode={sliderInteractionMode}
                    scaleLabels={['Couch', 'Balanced', 'Workaholic']}
                    showHint={isSimple && !hasSeenHint}
                    onUserInteract={markHintSeen}
                  />
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ instMin: 1, instMax: 10 }, (p) => p.scores.inst)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.instMin}
                    highValue={state.instMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, instMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, instMax: v }))}
                    labelPrefix="Core obsession intensity"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Core obsession intensity range"
                    presets={OBSESSION_PRESETS}
                    accentColor={DIM_COLOR.inst}
                    interactionMode={sliderInteractionMode}
                    scaleLabels={['Chill', 'Keen', 'Obsessed']}
                    onUserInteract={markHintSeen}
                  />
                </div>
              )}

              {currentStep.id === 'obsessions' && (
                <div className="wt-stack">
                  {UNIQUE_INSTINCTS.map((meta, idx) => {
                    const [lo, hi] = state.instinctRange[meta.key] ?? [1, 10];
                    return (
                      <WalkthroughHistogramSlider
                        key={meta.key}
                        compact
                        mode="range"
                        values={valuesFor(
                          { instinctRange: omitRangeKey(state.instinctRange, meta.key) },
                          (p) => p.instinctScores[meta.key] ?? 0
                        )}
                        min={1}
                        max={10}
                        step={0.5}
                        lowValue={lo}
                        highValue={hi}
                        onLowChange={(v) =>
                          onStateChange((p) => ({
                            ...p,
                            instinctRange: { ...p.instinctRange, [meta.key]: [v, hi] },
                          }))
                        }
                        onHighChange={(v) =>
                          onStateChange((p) => ({
                            ...p,
                            instinctRange: { ...p.instinctRange, [meta.key]: [lo, v] },
                          }))
                        }
                        labelPrefix={meta.humanLabel}
                        formatLabel={(v) => v.toFixed(1)}
                        ariaLabel={`${meta.humanLabel} range`}
                        accentColor={meta.hue}
                        description={meta.humanDescription}
                        interactionMode={sliderInteractionMode}
                        showQuickZones={isSimple && idx === 0}
                        scaleLabels={['Low', 'Mid', 'Strong']}
                        showHint={isSimple && !hasSeenHint && idx === 0}
                        onUserInteract={markHintSeen}
                      />
                    );
                  })}
                  <WalkthroughHistogramSlider
                    compact
                    mode="range"
                    values={valuesFor(
                      { companionMin: 1, companionMax: 10 },
                      (p) => p.instinctScores.companion
                    )}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.companionMin}
                    highValue={state.companionMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, companionMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, companionMax: v }))}
                    labelPrefix="Velcro bestie"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Velcro bestie range"
                    accentColor={COMPANION_COLOR}
                    description="People first, always — your favourite hobby is being in the room with your crew."
                    interactionMode={sliderInteractionMode}
                    scaleLabels={['Low', 'Mid', 'Strong']}
                    onUserInteract={markHintSeen}
                  />
                </div>
              )}

              {currentStep.id === 'mind' && (
                <div className="wt-stack">
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ iqMin: 1, iqMax: 10 }, (p) => p.scores.iq)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.iqMin}
                    highValue={state.iqMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, iqMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, iqMax: v }))}
                    labelPrefix="Book smarts & quick study"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Book smarts range"
                    accentColor={DIM_COLOR.iq}
                    interactionMode={sliderInteractionMode}
                    showQuickZones={isSimple}
                    scaleLabels={['Low', 'Mid', 'High']}
                    showHint={isSimple && !hasSeenHint}
                    onUserInteract={markHintSeen}
                  />
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ adaptMin: 1, adaptMax: 10 }, (p) => p.scores.adapt)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.adaptMin}
                    highValue={state.adaptMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, adaptMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, adaptMax: v }))}
                    labelPrefix="Street smarts & DIY solving"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Street smarts range"
                    accentColor={DIM_COLOR.adapt}
                    interactionMode={sliderInteractionMode}
                    showQuickZones={isSimple}
                    scaleLabels={['Low', 'Mid', 'High']}
                    onUserInteract={markHintSeen}
                  />
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ eiMin: 1, eiMax: 10 }, (p) => p.scores.ei)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.eiMin}
                    highValue={state.eiMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, eiMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, eiMax: v }))}
                    labelPrefix="Empathy & room-reading"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Empathy range"
                    accentColor={DIM_COLOR.ei}
                    interactionMode={sliderInteractionMode}
                    showQuickZones={isSimple}
                    scaleLabels={['Low', 'Mid', 'High']}
                    onUserInteract={markHintSeen}
                  />
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ siMin: 1, siMax: 10 }, (p) => p.scores.si)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.siMin}
                    highValue={state.siMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, siMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, siMax: v }))}
                    labelPrefix="Spatial radar & navigation"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Spatial radar range"
                    accentColor={DIM_COLOR.si}
                    interactionMode={sliderInteractionMode}
                    showQuickZones={isSimple}
                    scaleLabels={['Low', 'Mid', 'High']}
                    onUserInteract={markHintSeen}
                  />
                </div>
              )}

              {currentStep.id === 'energy' && (
                <div className="wt-stack">
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ domMin: 1, domMax: 10 }, (p) => p.scores.dom)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.domMin}
                    highValue={state.domMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, domMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, domMax: v }))}
                    labelPrefix="Main-character / boss energy"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Boss energy range"
                    accentColor={DIM_COLOR.dom}
                    interactionMode={sliderInteractionMode}
                    showQuickZones={isSimple}
                    scaleLabels={['Easygoing', 'Balanced', 'Boss']}
                    showHint={isSimple && !hasSeenHint}
                    onUserInteract={markHintSeen}
                  />
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ protMin: 1, protMax: 10 }, (p) => p.scores.prot)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.protMin}
                    highValue={state.protMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, protMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, protMax: v }))}
                    labelPrefix="Inner-circle gatekeeping"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Inner-circle gatekeeping range"
                    accentColor={DIM_COLOR.prot}
                    interactionMode={sliderInteractionMode}
                    showQuickZones={isSimple}
                    scaleLabels={['Open door', 'Selective', 'Gatekept']}
                    onUserInteract={markHintSeen}
                  />
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ vocalMin: 1, vocalMax: 10 }, (p) => p.scores.vocal)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.vocalMin}
                    highValue={state.vocalMax}
                    onLowChange={(v) => onStateChange((p) => ({ ...p, vocalMin: v }))}
                    onHighChange={(v) => onStateChange((p) => ({ ...p, vocalMax: v }))}
                    labelPrefix="Hot takes & volume"
                    formatLabel={(v) => v.toFixed(1)}
                    ariaLabel="Hot takes and volume range"
                    accentColor={DIM_COLOR.vocal}
                    interactionMode={sliderInteractionMode}
                    showQuickZones={isSimple}
                    scaleLabels={['Quiet', 'Chatty', 'Loud']}
                    onUserInteract={markHintSeen}
                  />
                </div>
              )}

              {currentStep.id === 'movement' && (() => {
                const activeCount = countActiveRanges(state.agilityStyleRange);
                const open = isDrawerOpen('movement', activeCount);
                return (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={valuesFor({ agilMin: 1, agilMax: 10 }, (p) => p.scores.agil)}
                      min={1}
                      max={10}
                      step={0.5}
                      lowValue={state.agilMin}
                      highValue={state.agilMax}
                      onLowChange={(v) => onStateChange((p) => ({ ...p, agilMin: v }))}
                      onHighChange={(v) => onStateChange((p) => ({ ...p, agilMax: v }))}
                      labelPrefix="Athleticism & reflexes"
                      formatLabel={(v) => v.toFixed(1)}
                      ariaLabel="Athleticism and reflexes range"
                      accentColor={DIM_COLOR.agil}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Grounded', 'Agile', 'Athletic']}
                      showHint={isSimple && !hasSeenHint}
                      onUserInteract={markHintSeen}
                    />
                    <div className="wt-finetune-drawer">
                      {isSimple && (
                        <button
                          type="button"
                          className="wt-finetune-toggle"
                          aria-expanded={open}
                          onClick={() => toggleDrawer('movement')}
                        >
                          <span>
                            Fine-tune movement styles ({PERSONALITY_AGILITY_META.length})
                            {activeCount > 0 && (
                              <em className="wt-finetune-count">{activeCount} active</em>
                            )}
                          </span>
                          <span aria-hidden="true">{open ? '▴' : '▾'}</span>
                        </button>
                      )}
                      {open && (
                        <div className="wt-stack">
                          {PERSONALITY_AGILITY_META.map((meta) => {
                            const [lo, hi] = state.agilityStyleRange[meta.key] ?? [1, 10];
                            return (
                              <WalkthroughHistogramSlider
                                key={meta.key}
                                compact
                                mode="range"
                                values={valuesFor(
                                  {
                                    agilityStyleRange: omitRangeKey(state.agilityStyleRange, meta.key),
                                  },
                                  (p) => p.agilityScores[meta.key] ?? 0
                                )}
                                min={1}
                                max={10}
                                step={0.5}
                                lowValue={lo}
                                highValue={hi}
                                onLowChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    agilityStyleRange: {
                                      ...p.agilityStyleRange,
                                      [meta.key]: [v, hi],
                                    },
                                  }))
                                }
                                onHighChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    agilityStyleRange: {
                                      ...p.agilityStyleRange,
                                      [meta.key]: [lo, v],
                                    },
                                  }))
                                }
                                labelPrefix={meta.humanLabel}
                                formatLabel={(v) => v.toFixed(1)}
                                ariaLabel={`${meta.humanLabel} range`}
                                accentColor={meta.hue}
                                description={meta.humanDescription}
                                interactionMode={sliderInteractionMode}
                                onUserInteract={markHintSeen}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {currentStep.id === 'overthinking' && (() => {
                const activeCount = countActiveRanges(state.neuroRange);
                const open = isDrawerOpen('overthinking', activeCount);
                return (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={valuesFor({ neuroMin: 1, neuroMax: 10 }, (p) => p.scores.neuro)}
                      min={1}
                      max={10}
                      step={0.5}
                      lowValue={state.neuroMin}
                      highValue={state.neuroMax}
                      onLowChange={(v) => onStateChange((p) => ({ ...p, neuroMin: v }))}
                      onHighChange={(v) => onStateChange((p) => ({ ...p, neuroMax: v }))}
                      labelPrefix="Overthinking & stress spiral"
                      formatLabel={(v) => v.toFixed(1)}
                      ariaLabel="Overthinking range"
                      accentColor={DIM_COLOR.neuro}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Unbothered', 'Alert', 'Spiral']}
                      showHint={isSimple && !hasSeenHint}
                      onUserInteract={markHintSeen}
                    />
                    <div className="wt-finetune-drawer">
                      {isSimple && (
                        <button
                          type="button"
                          className="wt-finetune-toggle"
                          aria-expanded={open}
                          onClick={() => toggleDrawer('overthinking')}
                        >
                          <span>
                            Fine-tune specific spirals ({PERSONALITY_NEURO_META.length})
                            {activeCount > 0 && (
                              <em className="wt-finetune-count">{activeCount} active</em>
                            )}
                          </span>
                          <span aria-hidden="true">{open ? '▴' : '▾'}</span>
                        </button>
                      )}
                      {open && (
                        <div className="wt-sub-slider-grid">
                          {PERSONALITY_NEURO_META.map((meta) => {
                            const [lo, hi] = state.neuroRange[meta.key] ?? [1, 10];
                            return (
                              <WalkthroughHistogramSlider
                                key={meta.key}
                                compact
                                mode="range"
                                values={valuesFor(
                                  { neuroRange: omitRangeKey(state.neuroRange, meta.key) },
                                  (p) => p.neuroScores[meta.key] ?? 0
                                )}
                                min={1}
                                max={10}
                                step={0.5}
                                lowValue={lo}
                                highValue={hi}
                                onLowChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    neuroRange: { ...p.neuroRange, [meta.key]: [v, hi] },
                                  }))
                                }
                                onHighChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    neuroRange: { ...p.neuroRange, [meta.key]: [lo, v] },
                                  }))
                                }
                                labelPrefix={meta.humanLabel}
                                formatLabel={(v) => v.toFixed(1)}
                                ariaLabel={`${meta.humanLabel} range`}
                                accentColor={meta.hue}
                                interactionMode={sliderInteractionMode}
                                onUserInteract={markHintSeen}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {currentStep.id === 'social' && (() => {
                const peerActiveCount = countActiveRanges(state.dogPatternRange);
                const guestActiveCount = countActiveRanges(state.humanPatternRange);
                const peerOpen = isDrawerOpen('peerPatterns', peerActiveCount);
                const guestOpen = isDrawerOpen('guestPatterns', guestActiveCount);
                return (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={valuesFor(
                        { socDogMin: 1, socDogMax: 10 },
                        (p) => p.scores.soc_dog
                      )}
                      min={1}
                      max={10}
                      step={0.5}
                      lowValue={state.socDogMin}
                      highValue={state.socDogMax}
                      onLowChange={(v) => onStateChange((p) => ({ ...p, socDogMin: v }))}
                      onHighChange={(v) => onStateChange((p) => ({ ...p, socDogMax: v }))}
                      labelPrefix="Peer-group chaos & banter"
                      formatLabel={(v) => v.toFixed(1)}
                      ariaLabel="Peer-group chaos range"
                      accentColor={DIM_COLOR.soc_dog}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Chill', 'Selective', 'Spicy']}
                      showHint={isSimple && !hasSeenHint}
                      onUserInteract={markHintSeen}
                    />
                    <div className="wt-finetune-drawer">
                      {isSimple && (
                        <button
                          type="button"
                          className="wt-finetune-toggle"
                          aria-expanded={peerOpen}
                          onClick={() => toggleDrawer('peerPatterns')}
                        >
                          <span>
                            Fine-tune peer patterns ({PEER_FRICTION_PATTERNS.length})
                            {peerActiveCount > 0 && (
                              <em className="wt-finetune-count">{peerActiveCount} active</em>
                            )}
                          </span>
                          <span aria-hidden="true">{peerOpen ? '▴' : '▾'}</span>
                        </button>
                      )}
                      {peerOpen && (
                        <div className="wt-sub-slider-grid">
                          {PEER_FRICTION_PATTERNS.map((meta) => {
                            const [lo, hi] = state.dogPatternRange[meta.key] ?? [1, 10];
                            return (
                              <WalkthroughHistogramSlider
                                key={meta.key}
                                compact
                                mode="range"
                                values={valuesFor(
                                  {
                                    dogPatternRange: omitRangeKey(state.dogPatternRange, meta.key),
                                  },
                                  (p) => p.socialScores[meta.key] ?? 0
                                )}
                                min={1}
                                max={10}
                                step={0.5}
                                lowValue={lo}
                                highValue={hi}
                                onLowChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    dogPatternRange: {
                                      ...p.dogPatternRange,
                                      [meta.key]: [v, hi],
                                    },
                                  }))
                                }
                                onHighChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    dogPatternRange: {
                                      ...p.dogPatternRange,
                                      [meta.key]: [lo, v],
                                    },
                                  }))
                                }
                                labelPrefix={meta.humanLabel}
                                formatLabel={(v) => v.toFixed(1)}
                                ariaLabel={`${meta.humanLabel} range`}
                                accentColor={meta.hue}
                                interactionMode={sliderInteractionMode}
                                onUserInteract={markHintSeen}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <WalkthroughHistogramSlider
                      mode="range"
                      values={valuesFor(
                        { socHumanMin: 1, socHumanMax: 10 },
                        (p) => p.scores.soc_human
                      )}
                      min={1}
                      max={10}
                      step={0.5}
                      lowValue={state.socHumanMin}
                      highValue={state.socHumanMax}
                      onLowChange={(v) => onStateChange((p) => ({ ...p, socHumanMin: v }))}
                      onHighChange={(v) => onStateChange((p) => ({ ...p, socHumanMax: v }))}
                      labelPrefix="Stranger & party boundaries"
                      formatLabel={(v) => v.toFixed(1)}
                      ariaLabel="Stranger and party boundaries range"
                      accentColor={DIM_COLOR.soc_human}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Open', 'Polite', 'Guarded']}
                      onUserInteract={markHintSeen}
                    />
                    <div className="wt-finetune-drawer">
                      {isSimple && (
                        <button
                          type="button"
                          className="wt-finetune-toggle"
                          aria-expanded={guestOpen}
                          onClick={() => toggleDrawer('guestPatterns')}
                        >
                          <span>
                            Fine-tune guest patterns ({GUEST_FRICTION_PATTERNS.length})
                            {guestActiveCount > 0 && (
                              <em className="wt-finetune-count">{guestActiveCount} active</em>
                            )}
                          </span>
                          <span aria-hidden="true">{guestOpen ? '▴' : '▾'}</span>
                        </button>
                      )}
                      {guestOpen && (
                        <div className="wt-sub-slider-grid">
                          {GUEST_FRICTION_PATTERNS.map((meta) => {
                            const [lo, hi] = state.humanPatternRange[meta.key] ?? [1, 10];
                            return (
                              <WalkthroughHistogramSlider
                                key={meta.key}
                                compact
                                mode="range"
                                values={valuesFor(
                                  {
                                    humanPatternRange: omitRangeKey(state.humanPatternRange, meta.key),
                                  },
                                  (p) => p.humanSocialScores[meta.key] ?? 0
                                )}
                                min={1}
                                max={10}
                                step={0.5}
                                lowValue={lo}
                                highValue={hi}
                                onLowChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    humanPatternRange: {
                                      ...p.humanPatternRange,
                                      [meta.key]: [v, hi],
                                    },
                                  }))
                                }
                                onHighChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    humanPatternRange: {
                                      ...p.humanPatternRange,
                                      [meta.key]: [lo, v],
                                    },
                                  }))
                                }
                                labelPrefix={meta.humanLabel}
                                formatLabel={(v) => v.toFixed(1)}
                                ariaLabel={`${meta.humanLabel} range`}
                                accentColor={meta.hue}
                                interactionMode={sliderInteractionMode}
                                onUserInteract={markHintSeen}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {currentStep.id === 'motivations' && (() => {
                const currencyActiveCount = countActiveRanges(state.currencyRange);
                const riskActiveCount = countActiveRanges(state.riskRange);
                const currencyOpen = isDrawerOpen('currency', currencyActiveCount);
                const riskOpen = isDrawerOpen('risks', riskActiveCount);
                return (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={valuesFor({ workMin: 1, workMax: 10 }, (p) => p.scores.work)}
                      min={1}
                      max={10}
                      step={0.5}
                      lowValue={state.workMin}
                      highValue={state.workMax}
                      onLowChange={(v) => onStateChange((p) => ({ ...p, workMin: v }))}
                      onHighChange={(v) => onStateChange((p) => ({ ...p, workMax: v }))}
                      labelPrefix="Team player & rule-following"
                      formatLabel={(v) => v.toFixed(1)}
                      ariaLabel="Team player range"
                      accentColor={DIM_COLOR.work}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Rogue', 'Balanced', 'Team']}
                      showHint={isSimple && !hasSeenHint}
                      onUserInteract={markHintSeen}
                    />

                    <div className="wt-finetune-drawer">
                      {isSimple ? (
                        <button
                          type="button"
                          className="wt-finetune-toggle"
                          aria-expanded={currencyOpen}
                          onClick={() => toggleDrawer('currency')}
                        >
                          <span>
                            Fine-tune what bribes you ({PERSONALITY_CURRENCY_META.length})
                            {currencyActiveCount > 0 && (
                              <em className="wt-finetune-count">{currencyActiveCount} active</em>
                            )}
                          </span>
                          <span aria-hidden="true">{currencyOpen ? '▴' : '▾'}</span>
                        </button>
                      ) : (
                        <p className="wt-group-label">What genuinely bribes you</p>
                      )}
                      {currencyOpen && (
                        <div className="wt-stack">
                          {PERSONALITY_CURRENCY_META.map((meta) => {
                            const [lo, hi] = state.currencyRange[meta.key] ?? [1, 10];
                            return (
                              <WalkthroughHistogramSlider
                                key={meta.key}
                                compact
                                mode="range"
                                values={valuesFor(
                                  { currencyRange: omitRangeKey(state.currencyRange, meta.key) },
                                  (p) => p.currencyScores[meta.key] ?? 0
                                )}
                                min={1}
                                max={10}
                                step={0.5}
                                lowValue={lo}
                                highValue={hi}
                                onLowChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    currencyRange: { ...p.currencyRange, [meta.key]: [v, hi] },
                                  }))
                                }
                                onHighChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    currencyRange: { ...p.currencyRange, [meta.key]: [lo, v] },
                                  }))
                                }
                                labelPrefix={meta.humanLabel}
                                formatLabel={(v) => v.toFixed(1)}
                                ariaLabel={`${meta.humanLabel} range`}
                                accentColor={meta.hue}
                                description={meta.humanDescription}
                                interactionMode={sliderInteractionMode}
                                onUserInteract={markHintSeen}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="wt-finetune-drawer">
                      {isSimple ? (
                        <button
                          type="button"
                          className="wt-finetune-toggle"
                          aria-expanded={riskOpen}
                          onClick={() => toggleDrawer('risks')}
                        >
                          <span>
                            Fine-tune guilty pleasures & vices ({PERSONALITY_RISK_META.length})
                            {riskActiveCount > 0 && (
                              <em className="wt-finetune-count">{riskActiveCount} active</em>
                            )}
                          </span>
                          <span aria-hidden="true">{riskOpen ? '▴' : '▾'}</span>
                        </button>
                      ) : (
                        <p className="wt-group-label">Guilty pleasures & chaotic vices</p>
                      )}
                      {riskOpen && (
                        <div className="wt-sub-slider-grid">
                          {PERSONALITY_RISK_META.map((meta) => {
                            const [lo, hi] = state.riskRange[meta.key] ?? [1, 10];
                            return (
                              <WalkthroughHistogramSlider
                                key={meta.key}
                                compact
                                mode="range"
                                values={valuesFor(
                                  { riskRange: omitRangeKey(state.riskRange, meta.key) },
                                  (p) => p.riskScores[meta.key] ?? 0
                                )}
                                min={1}
                                max={10}
                                step={0.5}
                                lowValue={lo}
                                highValue={hi}
                                onLowChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    riskRange: { ...p.riskRange, [meta.key]: [v, hi] },
                                  }))
                                }
                                onHighChange={(v) =>
                                  onStateChange((p) => ({
                                    ...p,
                                    riskRange: { ...p.riskRange, [meta.key]: [lo, v] },
                                  }))
                                }
                                labelPrefix={meta.humanLabel}
                                formatLabel={(v) => v.toFixed(1)}
                                ariaLabel={`${meta.humanLabel} range`}
                                accentColor={meta.hue}
                                interactionMode={sliderInteractionMode}
                                onUserInteract={markHintSeen}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="wt-nav-row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={stepIdx === 0}
              onClick={() => goToStep(stepIdx - 1)}
            >
              ← Back
            </button>
            <button type="button" className="intelligence-clear-btn" onClick={resetAll}>
              Reset all
            </button>
            {isLastStep ? (
              <Link
                to={handoffHref}
                className={`btn btn-primary${
                  filtered.length > 0 && filtered.length <= 12 ? ' wt-cta-ready' : ''
                }`}
              >
                Open Personality Table →
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => goToStep(stepIdx + 1)}
              >
                {stepHasSelection ? 'Next →' : 'Skip / Next →'}
              </button>
            )}
          </div>
        </section>

        <PersonalityStageBoard
          allProfiles={dogPersonalityProfiles}
          filtered={filtered}
          hasActiveFilters={hasActiveFilters}
          pinnedSlugs={pinnedSlugs}
          onTogglePin={onTogglePin}
          onSelectBreed={(entry) => setSelectedEntry(entry)}
          onResetAll={resetAll}
          rescueSuggestion={rescueSuggestion}
        />
      </div>

      <a
        href={stageInView ? '#personality-studio' : '#wt-stage'}
        className={`wt-mobile-float-pill${stageInView ? ' is-in-stage' : ''}`}
      >
        {stageInView ? (
          <>↑ Sliders ({filtered.length})</>
        ) : (
          <>
            🐾 <strong>{filtered.length}</strong> spirit matches ↓
          </>
        )}
      </a>

      {selectedEntry && (
        <SpiritChartModal
          profile={selectedEntry.profile}
          matchPercent={hasActiveFilters ? selectedEntry.matchPercent : undefined}
          highlights={selectedEntry.highlights}
          runnerUps={runnerUpsFor(selectedEntry.profile.slug)}
          onSelectBreed={(nextProf) => {
            const found = filtered.find((e) => e.profile.slug === nextProf.slug);
            setSelectedEntry(
              found ?? {
                profile: nextProf,
                matchPercent: 100,
                highlights: [],
                matchedDimensions: 0,
              }
            );
          }}
          onClose={() => setSelectedEntry(null)}
          isPinned={pinnedSlugs.includes(selectedEntry.profile.slug)}
          onTogglePin={onTogglePin}
          pinDisabled={
            !pinnedSlugs.includes(selectedEntry.profile.slug) && pinnedSlugs.length >= 4
          }
        />
      )}

      {mongrelOpen && pinnedProfiles.length >= 2 && (
        <SpiritMongrelModal
          pinnedProfiles={pinnedProfiles}
          onClose={() => setMongrelOpen(false)}
          onUnpin={onTogglePin}
        />
      )}

      {singleMatchOpen && filtered.length === 1 && (() => {
        const winner = filtered[0]!;
        const epithet = getBreedSpiritReading(winner.profile.breed)?.epithet ?? '';
        return (
          <div
            className="wt-modal-root"
            role="dialog"
            aria-modal="true"
            aria-labelledby="spirit-single-match-title"
          >
            <button
              type="button"
              className="wt-modal-backdrop"
              aria-label="Close notification"
              onClick={() => setSingleMatchOpen(false)}
            />
            <div className="wt-single-popup">
              <span className="wt-single-popup-kicker">It&apos;s official — 1 match left</span>
              <div className="wt-single-popup-photo">
                <BreedPhoto
                  slug={winner.profile.slug}
                  breed={winner.profile.breed}
                  sizeClass={winner.profile.sizeClass}
                  priority
                />
              </div>
              <h2 id="spirit-single-match-title">
                <BreedTitleWithAliases breedName={winner.profile.breed} />
              </h2>
              <div className="wt-single-popup-coat">
                <CoatColorSwatches
                  colors={winner.profile.coatColors}
                  note={winner.profile.coatColorNote}
                  maxSwatches={6}
                />
                <span>{winner.profile.coatColorNote}</span>
              </div>
              <p className="wt-single-popup-copy">
                {epithet ? `${epithet}. ` : ''}
                Your sliders narrowed all {totalCount} breeds down to this single spirit match (
                {winner.matchPercent}%).
              </p>
              <div className="wt-single-popup-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setSingleMatchOpen(false);
                    setSelectedEntry(winner);
                  }}
                >
                  Open Spirit Chart ✨
                </button>
                <Link to={handoffHref} className="btn btn-secondary">
                  Compare in Table →
                </Link>
              </div>
            </div>
          </div>
        );
      })()}
    </main>
  );
}

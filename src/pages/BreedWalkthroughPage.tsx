import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import BreedPhoto from '../components/BreedPhoto';
import { BreedTitleWithAliases } from '../components/CoatColorSwatches';
import CoatColorSwatches from '../components/CoatColorSwatches';
import {
  COAT_COLOR_META,
  type CoatColor,
} from '../data/breedIdentity';
import {
  AGILITY_PATTERN_META,
  dogIntelligenceProfiles,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  NEURO_PATTERN_META,
  RISK_FACTOR_META,
  SOCIAL_PATTERN_META,
  TRAINING_CURRENCY_META,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type HumanSocialPattern,
  type InstinctSubtype,
  type IntelligenceDimension,
  type NeuroPattern,
  type RiskFactor,
  type SocialPattern,
  type TrainingCurrency,
} from '../data/dogIntelligence';
import { SIZE_CLASS_META, type SizeClass } from '../data/breedSizeGrades';
import { buildSoftwareToolJsonLd } from '../data/siteConfig';
import { getSizeFilterIcon } from './intelligence/IntelligenceFilterIcons';
import WalkthroughHistogramSlider from './walkthrough/WalkthroughHistogramSlider';
import WalkthroughStageBoard, { type RescueSuggestion } from './walkthrough/WalkthroughStageBoard';
import { useWalkthroughMode } from '../hooks/useWalkthroughMode';

const DIM_COLOR = Object.fromEntries(
  INTELLIGENCE_DIMENSIONS.map((d) => [d.key, d.color])
) as Record<IntelligenceDimension, string>;

const COMPANION_COLOR =
  INSTINCT_SUBTYPE_META.find((m) => m.key === 'companion')?.hue ?? '#E88AA8';

const UNIQUE_INSTINCTS = INSTINCT_SUBTYPE_META.filter(
  (m) => m.key !== 'guard' && m.key !== 'companion'
);
const DOG_FRICTION_PATTERNS = SOCIAL_PATTERN_META.filter((m) => m.key !== 'soft_tolerance');
const HUMAN_FRICTION_PATTERNS = HUMAN_SOCIAL_PATTERN_META.filter(
  (m) => m.key !== 'soft_handler_openness'
);

type RangeMap<K extends string> = Partial<Record<K, [number, number]>>;

interface WalkthroughState {
  sizes: SizeClass[];
  colors: CoatColor[];
  hypoallergenicOnly: boolean;
  workloadMin: number;
  workloadMax: number;
  dogFrictionMin: number;
  dogFrictionMax: number;
  humanFrictionMin: number;
  humanFrictionMax: number;
  vocalMin: number;
  vocalMax: number;
  neuroMin: number;
  neuroMax: number;
  companionMin: number;
  companionMax: number;
  agilityMin: number;
  agilityMax: number;
  iqMin: number;
  iqMax: number;
  workMin: number;
  workMax: number;
  learnMin: number;
  learnMax: number;
  domMin: number;
  domMax: number;
  protMin: number;
  protMax: number;
  neuroRange: RangeMap<NeuroPattern>;
  dogPatternRange: RangeMap<SocialPattern>;
  humanPatternRange: RangeMap<HumanSocialPattern>;
  riskRange: RangeMap<RiskFactor>;
  agilityStyleRange: RangeMap<AgilityPattern>;
  instinctRange: RangeMap<InstinctSubtype>;
  currencyRange: RangeMap<TrainingCurrency>;
}

const DEFAULT_STATE: WalkthroughState = {
  sizes: [],
  colors: [],
  hypoallergenicOnly: false,
  workloadMin: 1,
  workloadMax: 10,
  dogFrictionMin: 1,
  dogFrictionMax: 10,
  humanFrictionMin: 1,
  humanFrictionMax: 10,
  vocalMin: 1,
  vocalMax: 10,
  neuroMin: 1,
  neuroMax: 10,
  companionMin: 1,
  companionMax: 10,
  agilityMin: 1,
  agilityMax: 10,
  iqMin: 1,
  iqMax: 10,
  workMin: 1,
  workMax: 10,
  learnMin: 1,
  learnMax: 10,
  domMin: 1,
  domMax: 10,
  protMin: 1,
  protMax: 10,
  neuroRange: {},
  dogPatternRange: {},
  humanPatternRange: {},
  riskRange: {},
  agilityStyleRange: {},
  instinctRange: {},
  currencyRange: {},
};

const STEPS = [
  {
    id: 'size',
    title: 'Size & coat',
    icon: '🐾',
    prompt: 'What size dog fits your home — and do you need a low-shedding coat?',
  },
  {
    id: 'color',
    title: 'Coat colour',
    icon: '🎨',
    prompt: 'Any favourite coat colours? Pick one or more — or skip for any colour.',
  },
  {
    id: 'workload',
    title: 'Exercise & workload',
    icon: '🥾',
    prompt: 'Set your daily exercise bracket (4 = 1 walk/day, 8 = 2 walks/day).',
  },
  {
    id: 'instinct',
    title: 'Instinct preferences',
    icon: '❤️',
    prompt: 'Which natural instincts do you want present in your dog?',
  },
  {
    id: 'ability',
    title: 'IQ, learning & companion',
    icon: '🧠',
    prompt: 'Set your ranges for overall IQ, self-learning, and companion focus.',
  },
  {
    id: 'temperament',
    title: 'Dominance, guard & bark',
    icon: '🛡️',
    prompt: 'Set your ranges for dominance, protectiveness, and barking/vocal output.',
  },
  {
    id: 'style',
    title: 'Agility & movement',
    icon: '⚡',
    prompt: 'Set your agility range, then fine-tune preferred movement styles below.',
  },
  {
    id: 'stress_patterns',
    title: 'Neuroticism & stress',
    icon: '🫧',
    prompt: 'Set your overall neuroticism range, then refine any specific stress patterns below.',
  },
  {
    id: 'social_patterns',
    title: 'Dog & human frictions',
    icon: '🤝',
    prompt: 'Set overall friction ranges, then fine-tune specific dog or visitor patterns below.',
  },
  {
    id: 'risks',
    title: 'Watchouts & trainability',
    icon: '⚠️',
    prompt: 'Fine-tune risk watchouts, trainability, and preferred training incentives.',
  },
] as const;

type StepId = (typeof STEPS)[number]['id'];

const WEIGHT_BAND_LABEL: Record<SizeClass, string> = {
  toy: '1–5 kg',
  small: '4–12 kg',
  medium: '10–25 kg',
  large: '25–45 kg',
  giant: '45–80+ kg',
};

const WORKLOAD_PRESETS = [
  { label: 'Garden & sniff', sublabel: '1.0–4.0', low: 1, high: 4 },
  { label: '1 walk a day', sublabel: '4.0–5.5', low: 4, high: 5.5 },
  { label: '1 long walk', sublabel: '5.5–7.0', low: 5.5, high: 7 },
  { label: '2 walks / job', sublabel: '7.0–10', low: 7, high: 10 },
];

function resetStepState(stepId: StepId, s: WalkthroughState): WalkthroughState {
  switch (stepId) {
    case 'size':
      return { ...s, sizes: [], hypoallergenicOnly: false };
    case 'color':
      return { ...s, colors: [] };
    case 'workload':
      return { ...s, workloadMin: 1, workloadMax: 10 };
    case 'instinct':
      return { ...s, instinctRange: {} };
    case 'ability':
      return {
        ...s,
        iqMin: 1,
        iqMax: 10,
        learnMin: 1,
        learnMax: 10,
        companionMin: 1,
        companionMax: 10,
      };
    case 'temperament':
      return {
        ...s,
        domMin: 1,
        domMax: 10,
        protMin: 1,
        protMax: 10,
        vocalMin: 1,
        vocalMax: 10,
      };
    case 'style':
      return {
        ...s,
        agilityMin: 1,
        agilityMax: 10,
        agilityStyleRange: {},
      };
    case 'stress_patterns':
      return {
        ...s,
        neuroMin: 1,
        neuroMax: 10,
        neuroRange: {},
      };
    case 'social_patterns':
      return {
        ...s,
        dogFrictionMin: 1,
        dogFrictionMax: 10,
        humanFrictionMin: 1,
        humanFrictionMax: 10,
        dogPatternRange: {},
        humanPatternRange: {},
      };
    case 'risks':
      return {
        ...s,
        riskRange: {},
        workMin: 1,
        workMax: 10,
        currencyRange: {},
      };
  }
}

function hasRangeFilter(map: Partial<Record<string, [number, number]>>): boolean {
  return Object.values(map).some((r) => r !== undefined && (r[0] > 1 || r[1] < 10));
}

function countActiveRanges(map: Partial<Record<string, [number, number]>>): number {
  return Object.values(map).filter((r) => r !== undefined && (r[0] > 1 || r[1] < 10)).length;
}

function hasSelectionOnStep(stepId: StepId, s: WalkthroughState): boolean {
  switch (stepId) {
    case 'size':
      return s.sizes.length > 0 || s.hypoallergenicOnly;
    case 'color':
      return s.colors.length > 0;
    case 'workload':
      return s.workloadMin > 1 || s.workloadMax < 10;
    case 'instinct':
      return hasRangeFilter(s.instinctRange);
    case 'ability':
      return (
        s.iqMin > 1 ||
        s.iqMax < 10 ||
        s.learnMin > 1 ||
        s.learnMax < 10 ||
        s.companionMin > 1 ||
        s.companionMax < 10
      );
    case 'temperament':
      return (
        s.domMin > 1 ||
        s.domMax < 10 ||
        s.protMin > 1 ||
        s.protMax < 10 ||
        s.vocalMin > 1 ||
        s.vocalMax < 10
      );
    case 'style':
      return s.agilityMin > 1 || s.agilityMax < 10 || hasRangeFilter(s.agilityStyleRange);
    case 'stress_patterns':
      return s.neuroMin > 1 || s.neuroMax < 10 || hasRangeFilter(s.neuroRange);
    case 'social_patterns':
      return (
        s.dogFrictionMin > 1 ||
        s.dogFrictionMax < 10 ||
        s.humanFrictionMin > 1 ||
        s.humanFrictionMax < 10 ||
        hasRangeFilter(s.dogPatternRange) ||
        hasRangeFilter(s.humanPatternRange)
      );
    case 'risks':
      return (
        hasRangeFilter(s.riskRange) ||
        s.workMin > 1 ||
        s.workMax < 10 ||
        hasRangeFilter(s.currencyRange)
      );
  }
}

function toggleArrayItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function matchesRangeMap<K extends string>(
  scores: Record<K, number>,
  ranges: RangeMap<K>
): boolean {
  for (const [k, range] of Object.entries(ranges) as [K, [number, number] | undefined][]) {
    if (!range) continue;
    const [lo, hi] = range;
    if (lo <= 1 && hi >= 10) continue;
    const val = scores[k] ?? 0;
    if (val < lo || val > hi) return false;
  }
  return true;
}

function filterWalkthrough(
  profiles: DogIntelligenceProfile[],
  s: WalkthroughState
): DogIntelligenceProfile[] {
  return profiles
    .filter((p) => {
      if (s.sizes.length > 0 && !s.sizes.includes(p.sizeClass)) return false;
      if (s.colors.length > 0 && !s.colors.some((c) => p.coatColors.includes(c))) return false;
      if (s.hypoallergenicOnly && !p.hypoallergenic) return false;
      if (p.scores.workload < s.workloadMin || p.scores.workload > s.workloadMax) return false;
      if (p.scores.soc_dog < s.dogFrictionMin || p.scores.soc_dog > s.dogFrictionMax) return false;
      if (p.scores.soc_human < s.humanFrictionMin || p.scores.soc_human > s.humanFrictionMax)
        return false;
      if (p.scores.vocal < s.vocalMin || p.scores.vocal > s.vocalMax) return false;
      if (p.scores.neuro < s.neuroMin || p.scores.neuro > s.neuroMax) return false;
      if (
        p.instinctScores.companion < s.companionMin ||
        p.instinctScores.companion > s.companionMax
      )
        return false;
      if (p.scores.agil < s.agilityMin || p.scores.agil > s.agilityMax) return false;
      if (p.scores.iq < s.iqMin || p.scores.iq > s.iqMax) return false;
      if (p.scores.work < s.workMin || p.scores.work > s.workMax) return false;
      if (p.scores.adapt < s.learnMin || p.scores.adapt > s.learnMax) return false;
      if (p.scores.dom < s.domMin || p.scores.dom > s.domMax) return false;
      if (p.scores.prot < s.protMin || p.scores.prot > s.protMax) return false;
      if (!matchesRangeMap(p.neuroScores, s.neuroRange)) return false;
      if (!matchesRangeMap(p.socialScores, s.dogPatternRange)) return false;
      if (!matchesRangeMap(p.humanSocialScores, s.humanPatternRange)) return false;
      if (!matchesRangeMap(p.riskScores, s.riskRange)) return false;
      if (!matchesRangeMap(p.agilityScores, s.agilityStyleRange)) return false;
      if (!matchesRangeMap(p.instinctScores, s.instinctRange)) return false;
      if (!matchesRangeMap(p.currencyScores, s.currencyRange)) return false;
      return true;
    })
    .sort((a, b) => a.rank - b.rank);
}

function omitKey<K extends string, V>(map: Partial<Record<K, V>>, key: K): Partial<Record<K, V>> {
  if (!(key in map)) return map;
  const copy = { ...map };
  delete copy[key];
  return copy;
}

export default function BreedWalkthroughPage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [stepDir, setStepDir] = useState<'forward' | 'back'>('forward');
  const [state, setState] = useState<WalkthroughState>(DEFAULT_STATE);
  const [pinnedSlugs, setPinnedSlugs] = useState<string[]>([]);
  const [singleMatchOpen, setSingleMatchOpen] = useState(false);
  const [stageInView, setStageInView] = useState(false);
  const [openDrawers, setOpenDrawers] = useState<Record<string, boolean>>({});
  const prevFilteredCountRef = useRef<number | null>(null);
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
    const clamped = Math.max(0, Math.min(STEPS.length - 1, nextIdx));
    if (clamped === stepIdx) return;
    setStepDir(clamped > stepIdx ? 'forward' : 'back');
    setStepIdx(clamped);
  };

  const togglePin = (slug: string) => {
    setPinnedSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((x) => x !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  };

  const totalCount = dogIntelligenceProfiles.length;
  const filtered = useMemo(() => filterWalkthrough(dogIntelligenceProfiles, state), [state]);

  useEffect(() => {
    const prev = prevFilteredCountRef.current;
    prevFilteredCountRef.current = filtered.length;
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

  const currentStep = STEPS[stepIdx];

  const rescueSuggestion: RescueSuggestion | null = useMemo(() => {
    if (filtered.length > 0) return null;
    let best: { stepId: StepId; stepTitle: string; restoredCount: number } | null = null;
    for (const s of STEPS) {
      if (!hasSelectionOnStep(s.id, state)) continue;
      const count = filterWalkthrough(dogIntelligenceProfiles, resetStepState(s.id, state)).length;
      if (count > 0 && (!best || count > best.restoredCount)) {
        best = { stepId: s.id, stepTitle: s.title, restoredCount: count };
      }
    }
    if (!best) return null;
    return {
      ...best,
      onRelax: () => {
        setState((prev) => resetStepState(best!.stepId, prev));
        const idx = STEPS.findIndex((x) => x.id === best!.stepId);
        if (idx >= 0) goToStep(idx);
      },
    };
  }, [filtered.length, state]);

  const stepHasSelection = hasSelectionOnStep(currentStep.id, state);
  const isLastStep = stepIdx === STEPS.length - 1;
  const activeSteps = STEPS.filter((s) => hasSelectionOnStep(s.id, state));

  const handoffHref = useMemo(() => {
    const params = new URLSearchParams();
    params.set('view', 'table');
    if (filtered.length < totalCount) {
      params.set('walkthrough', filtered.map((p) => p.slug).join(','));
    }
    if (state.colors.length > 0) {
      params.set('colors', state.colors.join(','));
    }
    if (pinnedSlugs.length > 0) {
      params.set('pin', pinnedSlugs.join(','));
    }
    return `/intelligence?${params.toString()}`;
  }, [filtered, totalCount, state.colors, pinnedSlugs]);

  // Helper: evaluate candidate pool with ALL active filters EXCEPT a specific slider's own bounds,
  // so sibling sliders on the same card update each other's histograms live.
  const valuesFor = <T,>(
    relaxedPatch: Partial<WalkthroughState>,
    extract: (p: DogIntelligenceProfile) => T
  ): T[] => filterWalkthrough(dogIntelligenceProfiles, { ...state, ...relaxedPatch }).map(extract);

  return (
    <>
      <Seo
        title="Breed Analysis & Guided Walkthrough | Gold Standard Dog Training"
        description={`Walk through ${totalCount} dog breeds with live histogram sliders and real breed photos — or skip straight to the full comparison table.`}
        path="/intelligence"
        bodyClass="page-breed-walkthrough"
        iconSet="breedanalysis"
        pageJsonLd={buildSoftwareToolJsonLd({
          path: '/intelligence',
          title: 'Breed Analysis & Guided Walkthrough | Gold Standard Dog Training',
          description: `Compare ${totalCount} dog breeds via a guided walkthrough or full sortable comparison table across IQ, workload, agility, instincts, social friction, and risk watchouts.`,
          applicationName: 'Gold Standard Breed Analysis',
        })}
      />
      <main id="breed-rankings" className="section-inner wt-shell wt-shell--wide">
        <div className="wt-top-bar">
          <span className="wt-top-links">
            <Link to="/" className="wt-back-link">
              ← Home
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/intelligence?view=table" className="wt-back-link">
              Skip to the full table →
            </Link>
          </span>
          <span className="wt-count-badge">
            <strong key={filtered.length} className="wt-count-num">
              {filtered.length}
            </strong>{' '}
            / {totalCount} breeds · {activeSteps.length} filter
            {activeSteps.length === 1 ? '' : 's'} active
            {pinnedSlugs.length > 0 ? ` · ${pinnedSlugs.length} pinned` : ''}
          </span>
        </div>

        <div className="wt-stage-grid">
          <section className="wt-card wt-studio" aria-label={`Step ${stepIdx + 1} of ${STEPS.length}`}>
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
              <div className="wt-progress" role="tablist" aria-label="Walkthrough steps">
                {STEPS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={i === stepIdx}
                    className={`wt-step-dot${i === stepIdx ? ' is-active' : ''}${hasSelectionOnStep(s.id, state) ? ' is-done' : ''}`}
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
                  style={{ width: `${((stepIdx + 1) / STEPS.length) * 100}%` }}
                />
              </div>
            </div>

            {activeSteps.length > 0 && (
              <div className="wt-active-chips" aria-label="Active filters">
                {activeSteps.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="wt-active-chip"
                    onClick={() => setState((prev) => resetStepState(s.id, prev))}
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
                {currentStep.icon} Step {stepIdx + 1} of {STEPS.length} · {currentStep.title}
              </p>
              <h1 className="wt-question">{currentStep.prompt}</h1>

              <div className="wt-control-area">
                {currentStep.id === 'size' && (
                  <div className="wt-stack">
                    <div className="wt-silhouette-grid">
                      {SIZE_CLASS_META.map((meta) => {
                        const active = state.sizes.includes(meta.key);
                        return (
                          <button
                            key={meta.key}
                            type="button"
                            className={`wt-sil-card${active ? ' is-active' : ''}`}
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                sizes: toggleArrayItem(prev.sizes, meta.key),
                              }))
                            }
                          >
                            <span className="wt-sil-icon">
                              {getSizeFilterIcon(meta.key, active ? '#2d4a2d' : meta.hue)}
                            </span>
                            <strong className="wt-sil-label">{meta.label}</strong>
                            <span className="wt-sil-weight">{WEIGHT_BAND_LABEL[meta.key]}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      className={`wt-toggle-card${state.hypoallergenicOnly ? ' is-active' : ''}`}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          hypoallergenicOnly: !prev.hypoallergenicOnly,
                        }))
                      }
                    >
                      <span className="wt-toggle-card-icon" aria-hidden="true">
                        ✨
                      </span>
                      <span className="wt-toggle-card-copy">
                        <strong>Low-shedding / Hypoallergenic only</strong>
                        <span>Keep only lower-shedding coats suitable for sensitive homes</span>
                      </span>
                      <span className="wt-toggle-card-check" aria-hidden="true">
                        {state.hypoallergenicOnly ? '✓' : '+'}
                      </span>
                    </button>
                  </div>
                )}

                {currentStep.id === 'color' && (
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
                          onClick={() => setState((prev) => ({ ...prev, colors: [] }))}
                        >
                          Any colour
                        </button>
                      )}
                    </div>
                    <div className="wt-color-page-grid" role="group" aria-label="Coat colour filters">
                      {COAT_COLOR_META.map((meta) => {
                        const active = state.colors.includes(meta.key);
                        const matchingCount = filterWalkthrough(dogIntelligenceProfiles, {
                          ...state,
                          colors: [meta.key],
                        }).length;
                        return (
                          <button
                            key={meta.key}
                            type="button"
                            className={`wt-color-card${active ? ' is-active' : ''}${matchingCount === 0 && !active ? ' is-empty' : ''}`}
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                colors: toggleArrayItem(prev.colors, meta.key),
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

                {currentStep.id === 'workload' && (
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={valuesFor({ workloadMin: 1, workloadMax: 10 }, (p) => p.scores.workload)}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.workloadMin}
                    highValue={state.workloadMax}
                    onLowChange={(v) => setState((p) => ({ ...p, workloadMin: v }))}
                    onHighChange={(v) => setState((p) => ({ ...p, workloadMax: v }))}
                    labelPrefix="Daily exercise & workload"
                    formatLabel={(v) => `${v.toFixed(1)}`}
                    ariaLabel="Daily exercise & workload range"
                    presets={WORKLOAD_PRESETS}
                    accentColor={DIM_COLOR.workload}
                    interactionMode={sliderInteractionMode}
                    scaleLabels={['Light', 'Moderate', 'Working']}
                    showHint={isSimple && !hasSeenHint}
                    onUserInteract={markHintSeen}
                  />
                )}

                {currentStep.id === 'instinct' && (
                  <div className="wt-stack">
                    {UNIQUE_INSTINCTS.map((meta, idx) => {
                      const [lo, hi] = state.instinctRange[meta.key] ?? [1, 10];
                      return (
                        <WalkthroughHistogramSlider
                          key={meta.key}
                          compact
                          mode="range"
                          values={valuesFor(
                            { instinctRange: omitKey(state.instinctRange, meta.key) },
                            (p) => p.instinctScores[meta.key] ?? 0
                          )}
                          min={1}
                          max={10}
                          step={0.5}
                          lowValue={lo}
                          highValue={hi}
                          onLowChange={(v) =>
                            setState((p) => ({
                              ...p,
                              instinctRange: { ...p.instinctRange, [meta.key]: [v, hi] },
                            }))
                          }
                          onHighChange={(v) =>
                            setState((p) => ({
                              ...p,
                              instinctRange: { ...p.instinctRange, [meta.key]: [lo, v] },
                            }))
                          }
                          labelPrefix={meta.label}
                          formatLabel={(v) => `${v.toFixed(1)}`}
                          ariaLabel={`${meta.label} range`}
                          accentColor={meta.hue}
                          description={meta.description}
                          interactionMode={sliderInteractionMode}
                          showQuickZones={isSimple && idx === 0}
                          scaleLabels={['Low', 'Mid', 'Strong']}
                          showHint={isSimple && !hasSeenHint && idx === 0}
                          onUserInteract={markHintSeen}
                        />
                      );
                    })}
                  </div>
                )}

                {currentStep.id === 'ability' && (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={valuesFor({ iqMin: 1, iqMax: 10 }, (p) => p.scores.iq)}
                      min={1}
                      max={10}
                      step={0.5}
                      lowValue={state.iqMin}
                      highValue={state.iqMax}
                      onLowChange={(v) => setState((p) => ({ ...p, iqMin: v }))}
                      onHighChange={(v) => setState((p) => ({ ...p, iqMax: v }))}
                      labelPrefix="Overall IQ"
                      formatLabel={(v) => `${v.toFixed(1)}`}
                      ariaLabel="Overall IQ range"
                      accentColor={DIM_COLOR.iq}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Low', 'Mid', 'High']}
                      showHint={isSimple && !hasSeenHint}
                      onUserInteract={markHintSeen}
                    />
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={valuesFor({ learnMin: 1, learnMax: 10 }, (p) => p.scores.adapt)}
                      min={1}
                      max={10}
                      step={0.5}
                      lowValue={state.learnMin}
                      highValue={state.learnMax}
                      onLowChange={(v) => setState((p) => ({ ...p, learnMin: v }))}
                      onHighChange={(v) => setState((p) => ({ ...p, learnMax: v }))}
                      labelPrefix="Self-learning"
                      formatLabel={(v) => `${v.toFixed(1)}`}
                      ariaLabel="Self-learning range"
                      accentColor={DIM_COLOR.adapt}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Low', 'Mid', 'High']}
                      onUserInteract={markHintSeen}
                    />
                    <WalkthroughHistogramSlider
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
                      onLowChange={(v) => setState((p) => ({ ...p, companionMin: v }))}
                      onHighChange={(v) => setState((p) => ({ ...p, companionMax: v }))}
                      labelPrefix="Companion focus"
                      formatLabel={(v) => `${v.toFixed(1)}`}
                      ariaLabel="Companion focus range"
                      accentColor={COMPANION_COLOR}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Low', 'Mid', 'High']}
                      onUserInteract={markHintSeen}
                    />
                  </div>
                )}

                {currentStep.id === 'temperament' && (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={valuesFor({ domMin: 1, domMax: 10 }, (p) => p.scores.dom)}
                      min={1}
                      max={10}
                      step={0.5}
                      lowValue={state.domMin}
                      highValue={state.domMax}
                      onLowChange={(v) => setState((p) => ({ ...p, domMin: v }))}
                      onHighChange={(v) => setState((p) => ({ ...p, domMax: v }))}
                      labelPrefix="Dominance / assertiveness"
                      formatLabel={(v) => `${v.toFixed(1)}`}
                      ariaLabel="Dominance range"
                      accentColor={DIM_COLOR.dom}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Soft', 'Balanced', 'Assertive']}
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
                      onLowChange={(v) => setState((p) => ({ ...p, protMin: v }))}
                      onHighChange={(v) => setState((p) => ({ ...p, protMax: v }))}
                      labelPrefix="Protectiveness / guarding"
                      formatLabel={(v) => `${v.toFixed(1)}`}
                      ariaLabel="Protectiveness range"
                      accentColor={DIM_COLOR.prot}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Friendly', 'Watchful', 'Guarding']}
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
                      onLowChange={(v) => setState((p) => ({ ...p, vocalMin: v }))}
                      onHighChange={(v) => setState((p) => ({ ...p, vocalMax: v }))}
                      labelPrefix="Barking / vocal output"
                      formatLabel={(v) => `${v.toFixed(1)}`}
                      ariaLabel="Barking / vocal output range"
                      accentColor={DIM_COLOR.vocal}
                      interactionMode={sliderInteractionMode}
                      showQuickZones={isSimple}
                      scaleLabels={['Quiet', 'Moderate', 'Vocal']}
                      onUserInteract={markHintSeen}
                    />
                  </div>
                )}

                {currentStep.id === 'style' && (() => {
                  const activeCount = countActiveRanges(state.agilityStyleRange);
                  const open = isDrawerOpen('style', activeCount);
                  return (
                    <div className="wt-stack">
                      <WalkthroughHistogramSlider
                        mode="range"
                        values={valuesFor({ agilityMin: 1, agilityMax: 10 }, (p) => p.scores.agil)}
                        min={1}
                        max={10}
                        step={0.5}
                        lowValue={state.agilityMin}
                        highValue={state.agilityMax}
                        onLowChange={(v) => setState((p) => ({ ...p, agilityMin: v }))}
                        onHighChange={(v) => setState((p) => ({ ...p, agilityMax: v }))}
                        labelPrefix="Agility & coordination"
                        formatLabel={(v) => `${v.toFixed(1)}`}
                        ariaLabel="Agility & coordination range"
                        accentColor={DIM_COLOR.agil}
                        interactionMode={sliderInteractionMode}
                        showQuickZones={isSimple}
                        scaleLabels={['Grounded', 'Nimble', 'Athletic']}
                        showHint={isSimple && !hasSeenHint}
                        onUserInteract={markHintSeen}
                      />
                      <div className="wt-finetune-drawer">
                        {isSimple && (
                          <button
                            type="button"
                            className="wt-finetune-toggle"
                            aria-expanded={open}
                            onClick={() => toggleDrawer('style')}
                          >
                            <span>
                              Fine-tune movement styles ({AGILITY_PATTERN_META.length})
                              {activeCount > 0 && (
                                <em className="wt-finetune-count">{activeCount} active</em>
                              )}
                            </span>
                            <span aria-hidden="true">{open ? '▴' : '▾'}</span>
                          </button>
                        )}
                        {open && (
                          <div className="wt-stack">
                            {AGILITY_PATTERN_META.map((meta) => {
                              const [lo, hi] = state.agilityStyleRange[meta.key] ?? [1, 10];
                              return (
                                <WalkthroughHistogramSlider
                                  key={meta.key}
                                  compact
                                  mode="range"
                                  values={valuesFor(
                                    { agilityStyleRange: omitKey(state.agilityStyleRange, meta.key) },
                                    (p) => p.agilityScores[meta.key] ?? 0
                                  )}
                                  min={1}
                                  max={10}
                                  step={0.5}
                                  lowValue={lo}
                                  highValue={hi}
                                  onLowChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      agilityStyleRange: {
                                        ...p.agilityStyleRange,
                                        [meta.key]: [v, hi],
                                      },
                                    }))
                                  }
                                  onHighChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      agilityStyleRange: {
                                        ...p.agilityStyleRange,
                                        [meta.key]: [lo, v],
                                      },
                                    }))
                                  }
                                  labelPrefix={meta.label}
                                  formatLabel={(v) => `${v.toFixed(1)}`}
                                  ariaLabel={`${meta.label} range`}
                                  accentColor={meta.hue}
                                  description={meta.description}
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

                {currentStep.id === 'stress_patterns' && (() => {
                  const activeCount = countActiveRanges(state.neuroRange);
                  const open = isDrawerOpen('stress', activeCount);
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
                        onLowChange={(v) => setState((p) => ({ ...p, neuroMin: v }))}
                        onHighChange={(v) => setState((p) => ({ ...p, neuroMax: v }))}
                        labelPrefix="Neuroticism / sensitivity"
                        formatLabel={(v) => `${v.toFixed(1)}`}
                        ariaLabel="Neuroticism / sensitivity range"
                        accentColor={DIM_COLOR.neuro}
                        interactionMode={sliderInteractionMode}
                        showQuickZones={isSimple}
                        scaleLabels={['Bombproof', 'Average', 'Sensitive']}
                        showHint={isSimple && !hasSeenHint}
                        onUserInteract={markHintSeen}
                      />
                      <div className="wt-finetune-drawer">
                        {isSimple && (
                          <button
                            type="button"
                            className="wt-finetune-toggle"
                            aria-expanded={open}
                            onClick={() => toggleDrawer('stress')}
                          >
                            <span>
                              Fine-tune stress patterns ({NEURO_PATTERN_META.length})
                              {activeCount > 0 && (
                                <em className="wt-finetune-count">{activeCount} active</em>
                              )}
                            </span>
                            <span aria-hidden="true">{open ? '▴' : '▾'}</span>
                          </button>
                        )}
                        {open && (
                          <div className="wt-sub-slider-grid">
                            {NEURO_PATTERN_META.map((meta) => {
                              const [lo, hi] = state.neuroRange[meta.key] ?? [1, 10];
                              return (
                                <WalkthroughHistogramSlider
                                  key={meta.key}
                                  compact
                                  mode="range"
                                  values={valuesFor(
                                    { neuroRange: omitKey(state.neuroRange, meta.key) },
                                    (p) => p.neuroScores[meta.key] ?? 0
                                  )}
                                  min={1}
                                  max={10}
                                  step={0.5}
                                  lowValue={lo}
                                  highValue={hi}
                                  onLowChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      neuroRange: { ...p.neuroRange, [meta.key]: [v, hi] },
                                    }))
                                  }
                                  onHighChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      neuroRange: { ...p.neuroRange, [meta.key]: [lo, v] },
                                    }))
                                  }
                                  labelPrefix={meta.label}
                                  formatLabel={(v) => `${v.toFixed(1)}`}
                                  ariaLabel={`${meta.label} range`}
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

                {currentStep.id === 'social_patterns' && (() => {
                  const dogActiveCount = countActiveRanges(state.dogPatternRange);
                  const humanActiveCount = countActiveRanges(state.humanPatternRange);
                  const dogOpen = isDrawerOpen('dogPatterns', dogActiveCount);
                  const humanOpen = isDrawerOpen('humanPatterns', humanActiveCount);
                  return (
                    <div className="wt-stack">
                      <WalkthroughHistogramSlider
                        mode="range"
                        values={valuesFor(
                          { dogFrictionMin: 1, dogFrictionMax: 10 },
                          (p) => p.scores.soc_dog
                        )}
                        min={1}
                        max={10}
                        step={0.5}
                        lowValue={state.dogFrictionMin}
                        highValue={state.dogFrictionMax}
                        onLowChange={(v) => setState((p) => ({ ...p, dogFrictionMin: v }))}
                        onHighChange={(v) => setState((p) => ({ ...p, dogFrictionMax: v }))}
                        labelPrefix="Dog-to-dog friction"
                        formatLabel={(v) => `${v.toFixed(1)}`}
                        ariaLabel="Dog-to-dog friction range"
                        accentColor={DIM_COLOR.soc_dog}
                        interactionMode={sliderInteractionMode}
                        showQuickZones={isSimple}
                        scaleLabels={['Easy', 'Selective', 'Reactive']}
                        showHint={isSimple && !hasSeenHint}
                        onUserInteract={markHintSeen}
                      />
                      <div className="wt-finetune-drawer">
                        {isSimple && (
                          <button
                            type="button"
                            className="wt-finetune-toggle"
                            aria-expanded={dogOpen}
                            onClick={() => toggleDrawer('dogPatterns')}
                          >
                            <span>
                              Fine-tune dog patterns ({DOG_FRICTION_PATTERNS.length})
                              {dogActiveCount > 0 && (
                                <em className="wt-finetune-count">{dogActiveCount} active</em>
                              )}
                            </span>
                            <span aria-hidden="true">{dogOpen ? '▴' : '▾'}</span>
                          </button>
                        )}
                        {dogOpen && (
                          <div className="wt-sub-slider-grid">
                            {DOG_FRICTION_PATTERNS.map((meta) => {
                              const [lo, hi] = state.dogPatternRange[meta.key] ?? [1, 10];
                              return (
                                <WalkthroughHistogramSlider
                                  key={meta.key}
                                  compact
                                  mode="range"
                                  values={valuesFor(
                                    { dogPatternRange: omitKey(state.dogPatternRange, meta.key) },
                                    (p) => p.socialScores[meta.key] ?? 0
                                  )}
                                  min={1}
                                  max={10}
                                  step={0.5}
                                  lowValue={lo}
                                  highValue={hi}
                                  onLowChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      dogPatternRange: {
                                        ...p.dogPatternRange,
                                        [meta.key]: [v, hi],
                                      },
                                    }))
                                  }
                                  onHighChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      dogPatternRange: {
                                        ...p.dogPatternRange,
                                        [meta.key]: [lo, v],
                                      },
                                    }))
                                  }
                                  labelPrefix={meta.label}
                                  formatLabel={(v) => `${v.toFixed(1)}`}
                                  ariaLabel={`${meta.label} range`}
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
                          { humanFrictionMin: 1, humanFrictionMax: 10 },
                          (p) => p.scores.soc_human
                        )}
                        min={1}
                        max={10}
                        step={0.5}
                        lowValue={state.humanFrictionMin}
                        highValue={state.humanFrictionMax}
                        onLowChange={(v) => setState((p) => ({ ...p, humanFrictionMin: v }))}
                        onHighChange={(v) => setState((p) => ({ ...p, humanFrictionMax: v }))}
                        labelPrefix="Human/visitor friction"
                        formatLabel={(v) => `${v.toFixed(1)}`}
                        ariaLabel="Human/visitor friction range"
                        accentColor={DIM_COLOR.soc_human}
                        interactionMode={sliderInteractionMode}
                        showQuickZones={isSimple}
                        scaleLabels={['Open', 'Reserved', 'Wary']}
                        onUserInteract={markHintSeen}
                      />
                      <div className="wt-finetune-drawer">
                        {isSimple && (
                          <button
                            type="button"
                            className="wt-finetune-toggle"
                            aria-expanded={humanOpen}
                            onClick={() => toggleDrawer('humanPatterns')}
                          >
                            <span>
                              Fine-tune visitor patterns ({HUMAN_FRICTION_PATTERNS.length})
                              {humanActiveCount > 0 && (
                                <em className="wt-finetune-count">{humanActiveCount} active</em>
                              )}
                            </span>
                            <span aria-hidden="true">{humanOpen ? '▴' : '▾'}</span>
                          </button>
                        )}
                        {humanOpen && (
                          <div className="wt-sub-slider-grid">
                            {HUMAN_FRICTION_PATTERNS.map((meta) => {
                              const [lo, hi] = state.humanPatternRange[meta.key] ?? [1, 10];
                              return (
                                <WalkthroughHistogramSlider
                                  key={meta.key}
                                  compact
                                  mode="range"
                                  values={valuesFor(
                                    { humanPatternRange: omitKey(state.humanPatternRange, meta.key) },
                                    (p) => p.humanSocialScores[meta.key] ?? 0
                                  )}
                                  min={1}
                                  max={10}
                                  step={0.5}
                                  lowValue={lo}
                                  highValue={hi}
                                  onLowChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      humanPatternRange: {
                                        ...p.humanPatternRange,
                                        [meta.key]: [v, hi],
                                      },
                                    }))
                                  }
                                  onHighChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      humanPatternRange: {
                                        ...p.humanPatternRange,
                                        [meta.key]: [lo, v],
                                      },
                                    }))
                                  }
                                  labelPrefix={meta.label}
                                  formatLabel={(v) => `${v.toFixed(1)}`}
                                  ariaLabel={`${meta.label} range`}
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

                {currentStep.id === 'risks' && (() => {
                  const riskActiveCount = countActiveRanges(state.riskRange);
                  const currencyActiveCount = countActiveRanges(state.currencyRange);
                  const riskOpen = isDrawerOpen('risks', riskActiveCount);
                  const currencyOpen = isDrawerOpen('currency', currencyActiveCount);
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
                        onLowChange={(v) => setState((p) => ({ ...p, workMin: v }))}
                        onHighChange={(v) => setState((p) => ({ ...p, workMax: v }))}
                        labelPrefix="Working & obedience / trainability"
                        formatLabel={(v) => `${v.toFixed(1)}`}
                        ariaLabel="Working & obedience range"
                        accentColor={DIM_COLOR.work}
                        interactionMode={sliderInteractionMode}
                        showQuickZones={isSimple}
                        scaleLabels={['Independent', 'Balanced', 'Eager']}
                        showHint={isSimple && !hasSeenHint}
                        onUserInteract={markHintSeen}
                      />

                      <div className="wt-finetune-drawer">
                        {isSimple ? (
                          <button
                            type="button"
                            className="wt-finetune-toggle"
                            aria-expanded={riskOpen}
                            onClick={() => toggleDrawer('risks')}
                          >
                            <span>
                              Fine-tune risk watchouts ({RISK_FACTOR_META.length})
                              {riskActiveCount > 0 && (
                                <em className="wt-finetune-count">{riskActiveCount} active</em>
                              )}
                            </span>
                            <span aria-hidden="true">{riskOpen ? '▴' : '▾'}</span>
                          </button>
                        ) : (
                          <p className="wt-group-label">Risk watchouts</p>
                        )}
                        {riskOpen && (
                          <div className="wt-sub-slider-grid">
                            {RISK_FACTOR_META.map((meta) => {
                              const [lo, hi] = state.riskRange[meta.key] ?? [1, 10];
                              return (
                                <WalkthroughHistogramSlider
                                  key={meta.key}
                                  compact
                                  mode="range"
                                  values={valuesFor(
                                    { riskRange: omitKey(state.riskRange, meta.key) },
                                    (p) => p.riskScores[meta.key] ?? 0
                                  )}
                                  min={1}
                                  max={10}
                                  step={0.5}
                                  lowValue={lo}
                                  highValue={hi}
                                  onLowChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      riskRange: { ...p.riskRange, [meta.key]: [v, hi] },
                                    }))
                                  }
                                  onHighChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      riskRange: { ...p.riskRange, [meta.key]: [lo, v] },
                                    }))
                                  }
                                  labelPrefix={meta.label}
                                  formatLabel={(v) => `${v.toFixed(1)}`}
                                  ariaLabel={`${meta.label} range`}
                                  accentColor={meta.hue}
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
                            aria-expanded={currencyOpen}
                            onClick={() => toggleDrawer('currency')}
                          >
                            <span>
                              Fine-tune training incentives ({TRAINING_CURRENCY_META.length})
                              {currencyActiveCount > 0 && (
                                <em className="wt-finetune-count">{currencyActiveCount} active</em>
                              )}
                            </span>
                            <span aria-hidden="true">{currencyOpen ? '▴' : '▾'}</span>
                          </button>
                        ) : (
                          <p className="wt-group-label">Preferred training incentive</p>
                        )}
                        {currencyOpen && (
                          <div className="wt-stack">
                            {TRAINING_CURRENCY_META.map((meta) => {
                              const [lo, hi] = state.currencyRange[meta.key] ?? [1, 10];
                              return (
                                <WalkthroughHistogramSlider
                                  key={meta.key}
                                  compact
                                  mode="range"
                                  values={valuesFor(
                                    { currencyRange: omitKey(state.currencyRange, meta.key) },
                                    (p) => p.currencyScores[meta.key] ?? 0
                                  )}
                                  min={1}
                                  max={10}
                                  step={0.5}
                                  lowValue={lo}
                                  highValue={hi}
                                  onLowChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      currencyRange: {
                                        ...p.currencyRange,
                                        [meta.key]: [v, hi],
                                      },
                                    }))
                                  }
                                  onHighChange={(v) =>
                                    setState((p) => ({
                                      ...p,
                                      currencyRange: {
                                        ...p.currencyRange,
                                        [meta.key]: [lo, v],
                                      },
                                    }))
                                  }
                                  labelPrefix={meta.label}
                                  formatLabel={(v) => `${v.toFixed(1)}`}
                                  ariaLabel={`${meta.label} range`}
                                  accentColor={meta.hue}
                                  description={meta.description}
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
              <button
                type="button"
                className="intelligence-clear-btn"
                onClick={() => {
                  setState(DEFAULT_STATE);
                  setPinnedSlugs([]);
                }}
              >
                Reset all
              </button>
              {isLastStep ? (
                <Link
                  to={handoffHref}
                  className={`btn btn-primary${filtered.length > 0 && filtered.length <= 12 ? ' wt-cta-ready' : ''}`}
                >
                  Keep results selected and open the full table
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

          <WalkthroughStageBoard
            allProfiles={dogIntelligenceProfiles}
            filtered={filtered}
            pinnedSlugs={pinnedSlugs}
            onTogglePin={togglePin}
            onResetAll={() => {
              setState(DEFAULT_STATE);
              setPinnedSlugs([]);
            }}
            rescueSuggestion={rescueSuggestion}
          />
        </div>

        <a
          href={stageInView ? '#breed-rankings' : '#wt-stage'}
          className={`wt-mobile-float-pill${stageInView ? ' is-in-stage' : ''}`}
        >
          {stageInView ? (
            <>↑ Sliders ({filtered.length})</>
          ) : (
            <>
              🐾 <strong>{filtered.length}</strong> matches ↓
            </>
          )}
        </a>

        {singleMatchOpen && filtered.length === 1 && (() => {
          const winner = filtered[0];
          return (
            <div
              className="wt-modal-root"
              role="dialog"
              aria-modal="true"
              aria-labelledby="wt-single-match-title"
            >
              <button
                type="button"
                className="wt-modal-backdrop"
                aria-label="Close notification"
                onClick={() => setSingleMatchOpen(false)}
              />
              <div className="wt-single-popup">
                <span className="wt-single-popup-kicker">1 breed left matching</span>
                <div className="wt-single-popup-photo">
                  <BreedPhoto
                    slug={winner.slug}
                    breed={winner.breed}
                    sizeClass={winner.sizeClass}
                    priority
                  />
                </div>
                <h2 id="wt-single-match-title">
                  <BreedTitleWithAliases breedName={winner.breed} />
                </h2>
                <div className="wt-single-popup-coat">
                  <CoatColorSwatches
                    colors={winner.coatColors}
                    note={winner.coatColorNote}
                    maxSwatches={6}
                  />
                  <span>{winner.coatColorNote}</span>
                </div>
                <p className="wt-single-popup-copy">
                  Your current filters narrowed all {totalCount} breeds down to this single match.
                  Click the card to inspect its full trait report, or keep refining.
                </p>
                <div className="wt-single-popup-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setSingleMatchOpen(false)}
                  >
                    View this match
                  </button>
                  <Link to={handoffHref} className="btn btn-secondary">
                    Open full table →
                  </Link>
                </div>
              </div>
            </div>
          );
        })()}
      </main>
    </>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import {
  AGILITY_PATTERN_META,
  dogIntelligenceProfiles,
  formatNzdCompact,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  NEURO_PATTERN_META,
  RISK_FACTOR_META,
  SOCIAL_PATTERN_META,
  TRAINING_CURRENCY_META,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type HumanSocialPattern,
  type InstinctSubtype,
  type NeuroPattern,
  type RiskFactor,
  type SocialPattern,
  type TrainingCurrency,
} from '../data/dogIntelligence';
import { SIZE_CLASS_META, type SizeClass } from '../data/breedSizeGrades';
import { getExercisePrescription } from '../data/breedConsultation';

interface WalkthroughState {
  sizes: SizeClass[];
  hypoallergenicOnly: boolean;
  workloadMin: number;
  workloadMax: number;
  maxDogFriction: number;
  maxHumanFriction: number;
  excludedDogPatterns: SocialPattern[];
  excludedHumanPatterns: HumanSocialPattern[];
  excludedRisks: RiskFactor[];
  maxVocal: number;
  maxNeuro: number;
  excludedNeuroPatterns: NeuroPattern[];
  includedInstincts: InstinctSubtype[];
  companionMin: number;
  agilityMin: number;
  agilityStyles: AgilityPattern[];
  iqMin: number;
  workMin: number;
  learnMin: number;
  preferredCurrencies: TrainingCurrency[];
  maxDom: number;
  maxProt: number;
  nzdMin: number;
  nzdMax: number;
}

const DEFAULT_STATE: WalkthroughState = {
  sizes: [],
  hypoallergenicOnly: false,
  workloadMin: 1,
  workloadMax: 10,
  maxDogFriction: 10,
  maxHumanFriction: 10,
  excludedDogPatterns: [],
  excludedHumanPatterns: [],
  excludedRisks: [],
  maxVocal: 10,
  maxNeuro: 10,
  excludedNeuroPatterns: [],
  includedInstincts: [],
  companionMin: 1,
  agilityMin: 1,
  agilityStyles: [],
  iqMin: 1,
  workMin: 1,
  learnMin: 1,
  preferredCurrencies: [],
  maxDom: 10,
  maxProt: 10,
  nzdMin: 0,
  nzdMax: 7500,
};

const STEPS = [
  {
    id: 'size',
    title: 'Size & coat',
    prompt: 'What size dog fits your home — and do you need a low-shedding coat?',
  },
  {
    id: 'workload',
    title: 'Exercise & workload',
    prompt: 'Slide to set your daily exercise range (4 = 1 walk/day, 8 = 2 walks/day).',
  },
  {
    id: 'social',
    title: 'Social tolerance',
    prompt: 'Set maximum friction with dogs & visitors/kids — or exclude specific patterns.',
  },
  {
    id: 'risks',
    title: 'Risk watchouts',
    prompt: 'Hide any high-risk household or field tendencies (6.5+ / 10).',
  },
  {
    id: 'noise',
    title: 'Noise & stress',
    prompt: 'Set limits for barking/vocal output and stress patterns you want to avoid.',
  },
  {
    id: 'instinct',
    title: 'Instinct & companion',
    prompt: 'How companion-focused should your dog be — and which instincts do you want?',
  },
  {
    id: 'agility',
    title: 'Agility & movement',
    prompt: 'Set minimum physical agility & coordination or pick specific movement styles.',
  },
  {
    id: 'training',
    title: 'Trainability & reward',
    prompt: 'Set learning/obedience minimums and your preferred training currency.',
  },
  {
    id: 'authority',
    title: 'Dominance & guarding',
    prompt: 'Set upper limits for assertiveness (dominance) and guarding/protectiveness.',
  },
  {
    id: 'nzd',
    title: 'NZD purchase budget',
    prompt: 'What expected NZD purchase range suits your budget? (Papered, cleared lines sit higher.)',
  },
] as const;

type StepId = (typeof STEPS)[number]['id'];

function hasSelectionOnStep(stepId: StepId, s: WalkthroughState): boolean {
  switch (stepId) {
    case 'size':
      return s.sizes.length > 0 || s.hypoallergenicOnly;
    case 'workload':
      return s.workloadMin > 1 || s.workloadMax < 10;
    case 'social':
      return (
        s.maxDogFriction < 10 ||
        s.maxHumanFriction < 10 ||
        s.excludedDogPatterns.length > 0 ||
        s.excludedHumanPatterns.length > 0
      );
    case 'risks':
      return s.excludedRisks.length > 0;
    case 'noise':
      return s.maxVocal < 10 || s.maxNeuro < 10 || s.excludedNeuroPatterns.length > 0;
    case 'instinct':
      return s.companionMin > 1 || s.includedInstincts.length > 0;
    case 'agility':
      return s.agilityMin > 1 || s.agilityStyles.length > 0;
    case 'training':
      return s.iqMin > 1 || s.workMin > 1 || s.learnMin > 1 || s.preferredCurrencies.length > 0;
    case 'authority':
      return s.maxDom < 10 || s.maxProt < 10;
    case 'nzd':
      return s.nzdMin > 0 || s.nzdMax < 7500;
  }
}

function toggleArrayItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

function computeFontSizePx(count: number, total: number): number {
  if (count <= 0) return 14;
  if (count <= 5) return 15.5;
  if (count <= 12) return 13.5;
  if (count <= 25) return 11;
  if (count <= 45) return 8.2;
  if (count <= 80) return 5.5;
  if (count <= 125) return 3.6;
  const ratio = Math.min(1, count / Math.max(1, total));
  return +(1.5 + (1 - ratio) * 1.4).toFixed(2);
}

function DualRangeSlider({
  min,
  max,
  step,
  lowValue,
  highValue,
  onLowChange,
  onHighChange,
  formatLabel,
  ariaLabel,
}: {
  min: number;
  max: number;
  step: number;
  lowValue: number;
  highValue: number;
  onLowChange: (v: number) => void;
  onHighChange: (v: number) => void;
  formatLabel: (v: number) => string;
  ariaLabel: string;
}) {
  const span = Math.max(0.001, max - min);
  const leftPct = ((lowValue - min) / span) * 100;
  const widthPct = Math.max(0, ((highValue - lowValue) / span) * 100);
  const lowOnTop = lowValue >= max - span * 0.1;

  return (
    <div className="wt-dual-slider" aria-label={ariaLabel}>
      <div className="wt-dual-slider-labels">
        <span>{formatLabel(lowValue)}</span>
        <span>{formatLabel(highValue)}</span>
      </div>
      <div className="wt-dual-slider-track">
        <div
          className="wt-dual-slider-fill"
          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={lowValue}
          style={{ zIndex: lowOnTop ? 4 : 2 }}
          onChange={(e) => onLowChange(Math.min(Number(e.target.value), highValue))}
          aria-label={`${ariaLabel} minimum`}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={highValue}
          style={{ zIndex: lowOnTop ? 2 : 3 }}
          onChange={(e) => onHighChange(Math.max(Number(e.target.value), lowValue))}
          aria-label={`${ariaLabel} maximum`}
        />
      </div>
    </div>
  );
}

function matchesWalkthrough(p: DogIntelligenceProfile, s: WalkthroughState): boolean {
  if (s.sizes.length > 0 && !s.sizes.includes(p.sizeClass)) return false;
  if (s.hypoallergenicOnly && !p.hypoallergenic) return false;
  if (p.scores.workload < s.workloadMin || p.scores.workload > s.workloadMax) return false;
  if (p.scores.soc_dog > s.maxDogFriction) return false;
  if (p.scores.soc_human > s.maxHumanFriction) return false;
  for (const pat of s.excludedDogPatterns) {
    if (
      p.socialSegments.some((seg) => seg.key === pat && seg.weight >= 0.08) ||
      (p.socialScores[pat] ?? 0) >= 6.5
    ) {
      return false;
    }
  }
  for (const pat of s.excludedHumanPatterns) {
    if (
      p.humanSocialSegments.some((seg) => seg.key === pat && seg.weight >= 0.08) ||
      (p.humanSocialScores[pat] ?? 0) >= 6.5
    ) {
      return false;
    }
  }
  for (const risk of s.excludedRisks) {
    if ((p.riskScores[risk] ?? 0) >= 6.5) return false;
  }
  if (p.scores.vocal > s.maxVocal) return false;
  if (p.scores.neuro > s.maxNeuro) return false;
  for (const pat of s.excludedNeuroPatterns) {
    if (
      p.neuroSegments.some((seg) => seg.key === pat && seg.weight >= 0.08) ||
      (p.neuroScores[pat] ?? 0) >= 6.5
    ) {
      return false;
    }
  }
  if (p.instinctScores.companion < s.companionMin) return false;
  if (s.includedInstincts.length > 0) {
    const hasAll = s.includedInstincts.every(
      (inst) =>
        p.instinctSegments.some((seg) => seg.key === inst && seg.weight >= 0.08) ||
        (p.instinctScores[inst] ?? 0) >= 7
    );
    if (!hasAll) return false;
  }
  if (p.scores.agil < s.agilityMin) return false;
  if (s.agilityStyles.length > 0) {
    const hasAll = s.agilityStyles.every(
      (style) =>
        p.agilitySegments.some((seg) => seg.key === style && seg.weight >= 0.08) ||
        (p.agilityScores[style] ?? 0) >= 6.8
    );
    if (!hasAll) return false;
  }
  if (p.scores.iq < s.iqMin) return false;
  if (p.scores.work < s.workMin) return false;
  if (p.scores.adapt < s.learnMin) return false;
  if (s.preferredCurrencies.length > 0) {
    const matchesCurr = s.preferredCurrencies.some(
      (curr) =>
        p.currencySegments.some((seg) => seg.key === curr && seg.weight >= 0.22) ||
        (p.currencyScores[curr] ?? 0) >= 7.5
    );
    if (!matchesCurr) return false;
  }
  if (p.scores.dom > s.maxDom) return false;
  if (p.scores.prot > s.maxProt) return false;
  if (p.priceNzd.high < s.nzdMin || p.priceNzd.low > s.nzdMax) return false;
  return true;
}

export default function BreedWalkthroughPage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [stepDir, setStepDir] = useState<'forward' | 'back'>('forward');
  const [state, setState] = useState<WalkthroughState>(DEFAULT_STATE);

  const goToStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, nextIdx));
    if (clamped === stepIdx) return;
    setStepDir(clamped > stepIdx ? 'forward' : 'back');
    setStepIdx(clamped);
  };

  const totalCount = dogIntelligenceProfiles.length;
  const filtered = useMemo(
    () =>
      dogIntelligenceProfiles
        .filter((p) => matchesWalkthrough(p, state))
        .sort((a, b) => a.rank - b.rank),
    [state]
  );

  const fontSizePx = computeFontSizePx(filtered.length, totalCount);
  const isDetailed = filtered.length <= 20;
  const isReadable = filtered.length <= 45;
  const step = STEPS[stepIdx];
  const stepHasSelection = hasSelectionOnStep(step.id, state);
  const isLastStep = stepIdx === STEPS.length - 1;
  const activeStepCount = STEPS.filter((s) => hasSelectionOnStep(s.id, state)).length;

  const workloadLowRx = getExercisePrescription(state.workloadMin, 0, 0).headline;
  const workloadHighRx = getExercisePrescription(state.workloadMax, 0, 0).headline;

  return (
    <>
      <Seo
        title="Guided Breed Walkthrough | Gold Standard Dog Training"
        description="Step through one question at a time with live range sliders while watching the full NZ breed table narrow and zoom into your best matches."
        path="/breed-walkthrough"
        bodyClass="page-breed-walkthrough"
      />
      <SiteHeader pageTitle="Breed walkthrough" />

      <main className="section-inner wt-shell">
        <div className="wt-top-bar">
          <Link to="/intelligence" className="wt-back-link">
            ← Full Breed Analysis table
          </Link>
          <span className="wt-count-badge">
            <strong key={filtered.length} className="wt-count-num">
              {filtered.length}
            </strong>{' '}
            / {totalCount} breeds · {activeStepCount} filter
            {activeStepCount === 1 ? '' : 's'} active · {fontSizePx.toFixed(1)}px zoom
          </span>
        </div>

        <section className="wt-card" aria-label={`Step ${stepIdx + 1} of ${STEPS.length}`}>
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

          <div key={step.id} className={`wt-step-body wt-enter-${stepDir}`}>
            <p className="section-label">
              Step {stepIdx + 1} of {STEPS.length} · {step.title}
            </p>
            <h1 className="wt-question">{step.prompt}</h1>

            <div className="wt-control-area">
            {step.id === 'size' && (
              <div className="wt-pill-row">
                {SIZE_CLASS_META.map((meta) => (
                  <button
                    key={meta.key}
                    type="button"
                    className={`intelligence-fit-pill${state.sizes.includes(meta.key) ? ' is-active' : ''}`}
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        sizes: toggleArrayItem(prev.sizes, meta.key),
                      }))
                    }
                  >
                    {meta.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`intelligence-fit-pill${state.hypoallergenicOnly ? ' is-active' : ''}`}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      hypoallergenicOnly: !prev.hypoallergenicOnly,
                    }))
                  }
                >
                  ✨ Hypoallergenic only
                </button>
              </div>
            )}

            {step.id === 'workload' && (
              <div>
                <DualRangeSlider
                  min={1}
                  max={10}
                  step={0.5}
                  lowValue={state.workloadMin}
                  highValue={state.workloadMax}
                  onLowChange={(v) => setState((p) => ({ ...p, workloadMin: v }))}
                  onHighChange={(v) => setState((p) => ({ ...p, workloadMax: v }))}
                  formatLabel={(v) => `${v.toFixed(1)}/10`}
                  ariaLabel="Daily workload range"
                />
                <p className="wt-slider-hint">
                  From <strong>{workloadLowRx}</strong> up to <strong>{workloadHighRx}</strong>
                </p>
              </div>
            )}

            {step.id === 'social' && (
              <div className="wt-stack">
                <label className="wt-single-slider">
                  <span>
                    Max dog-social friction: <strong>{state.maxDogFriction.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={1.5}
                    max={10}
                    step={0.5}
                    value={state.maxDogFriction}
                    onChange={(e) =>
                      setState((p) => ({ ...p, maxDogFriction: Number(e.target.value) }))
                    }
                  />
                </label>
                <div className="wt-pill-row">
                  {SOCIAL_PATTERN_META.filter((m) => m.key !== 'soft_tolerance').map((meta) => {
                    const ex = state.excludedDogPatterns.includes(meta.key);
                    return (
                      <button
                        key={meta.key}
                        type="button"
                        className={`intelligence-fit-pill${ex ? ' is-excluded-pill' : ''}`}
                        onClick={() =>
                          setState((p) => ({
                            ...p,
                            excludedDogPatterns: toggleArrayItem(p.excludedDogPatterns, meta.key),
                          }))
                        }
                      >
                        {ex ? '✕ ' : ''}Dog: {meta.label}
                      </button>
                    );
                  })}
                </div>
                <label className="wt-single-slider">
                  <span>
                    Max human-social friction:{' '}
                    <strong>{state.maxHumanFriction.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={1.5}
                    max={10}
                    step={0.5}
                    value={state.maxHumanFriction}
                    onChange={(e) =>
                      setState((p) => ({ ...p, maxHumanFriction: Number(e.target.value) }))
                    }
                  />
                </label>
                <div className="wt-pill-row">
                  {HUMAN_SOCIAL_PATTERN_META.filter((m) => m.key !== 'soft_handler_openness').map(
                    (meta) => {
                      const ex = state.excludedHumanPatterns.includes(meta.key);
                      return (
                        <button
                          key={meta.key}
                          type="button"
                          className={`intelligence-fit-pill${ex ? ' is-excluded-pill' : ''}`}
                          onClick={() =>
                            setState((p) => ({
                              ...p,
                              excludedHumanPatterns: toggleArrayItem(
                                p.excludedHumanPatterns,
                                meta.key
                              ),
                            }))
                          }
                        >
                          {ex ? '✕ ' : ''}Human: {meta.label}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            {step.id === 'risks' && (
              <div className="wt-pill-row">
                {RISK_FACTOR_META.map((meta) => {
                  const isExcluded = state.excludedRisks.includes(meta.key);
                  return (
                    <button
                      key={meta.key}
                      type="button"
                      className={`intelligence-fit-pill${isExcluded ? ' is-excluded-pill' : ''}`}
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          excludedRisks: toggleArrayItem(p.excludedRisks, meta.key),
                        }))
                      }
                      title={meta.description}
                    >
                      {isExcluded ? '✕ ' : ''}Hide {meta.label}
                    </button>
                  );
                })}
              </div>
            )}

            {step.id === 'noise' && (
              <div className="wt-stack">
                <label className="wt-single-slider">
                  <span>
                    Max vocal / barking: <strong>{state.maxVocal.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    step={0.5}
                    value={state.maxVocal}
                    onChange={(e) =>
                      setState((p) => ({ ...p, maxVocal: Number(e.target.value) }))
                    }
                  />
                </label>
                <label className="wt-single-slider">
                  <span>
                    Max neuroticism / stress: <strong>{state.maxNeuro.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={2.5}
                    max={10}
                    step={0.5}
                    value={state.maxNeuro}
                    onChange={(e) =>
                      setState((p) => ({ ...p, maxNeuro: Number(e.target.value) }))
                    }
                  />
                </label>
                <div className="wt-pill-row">
                  {NEURO_PATTERN_META.map((meta) => {
                    const ex = state.excludedNeuroPatterns.includes(meta.key);
                    return (
                      <button
                        key={meta.key}
                        type="button"
                        className={`intelligence-fit-pill${ex ? ' is-excluded-pill' : ''}`}
                        onClick={() =>
                          setState((p) => ({
                            ...p,
                            excludedNeuroPatterns: toggleArrayItem(
                              p.excludedNeuroPatterns,
                              meta.key
                            ),
                          }))
                        }
                        title={meta.description}
                      >
                        {ex ? '✕ ' : ''}Hide {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step.id === 'instinct' && (
              <div className="wt-stack">
                <label className="wt-single-slider">
                  <span>
                    Minimum companion focus: <strong>{state.companionMin.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={9.5}
                    step={0.5}
                    value={state.companionMin}
                    onChange={(e) =>
                      setState((p) => ({ ...p, companionMin: Number(e.target.value) }))
                    }
                  />
                </label>
                <p className="wt-group-label">Preferred instincts (must include all selected)</p>
                <div className="wt-pill-row">
                  {INSTINCT_SUBTYPE_META.map((meta) => (
                    <button
                      key={meta.key}
                      type="button"
                      className={`intelligence-fit-pill${state.includedInstincts.includes(meta.key) ? ' is-active' : ''}`}
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          includedInstincts: toggleArrayItem(p.includedInstincts, meta.key),
                        }))
                      }
                      title={meta.description}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step.id === 'agility' && (
              <div className="wt-stack">
                <label className="wt-single-slider">
                  <span>
                    Minimum agility &amp; coordination:{' '}
                    <strong>{state.agilityMin.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={9.5}
                    step={0.5}
                    value={state.agilityMin}
                    onChange={(e) =>
                      setState((p) => ({ ...p, agilityMin: Number(e.target.value) }))
                    }
                  />
                </label>
                <div className="wt-pill-row">
                  {AGILITY_PATTERN_META.map((meta) => (
                    <button
                      key={meta.key}
                      type="button"
                      className={`intelligence-fit-pill${state.agilityStyles.includes(meta.key) ? ' is-active' : ''}`}
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          agilityStyles: toggleArrayItem(p.agilityStyles, meta.key),
                        }))
                      }
                      title={meta.description}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step.id === 'training' && (
              <div className="wt-stack">
                <label className="wt-single-slider">
                  <span>
                    Minimum Overall IQ: <strong>{state.iqMin.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={9.5}
                    step={0.5}
                    value={state.iqMin}
                    onChange={(e) => setState((p) => ({ ...p, iqMin: Number(e.target.value) }))}
                  />
                </label>
                <label className="wt-single-slider">
                  <span>
                    Minimum Working &amp; obedience: <strong>{state.workMin.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={9.5}
                    step={0.5}
                    value={state.workMin}
                    onChange={(e) => setState((p) => ({ ...p, workMin: Number(e.target.value) }))}
                  />
                </label>
                <label className="wt-single-slider">
                  <span>
                    Minimum Self-learning: <strong>{state.learnMin.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={9.5}
                    step={0.5}
                    value={state.learnMin}
                    onChange={(e) => setState((p) => ({ ...p, learnMin: Number(e.target.value) }))}
                  />
                </label>
                <div className="wt-pill-row">
                  {TRAINING_CURRENCY_META.map((meta) => (
                    <button
                      key={meta.key}
                      type="button"
                      className={`intelligence-fit-pill${state.preferredCurrencies.includes(meta.key) ? ' is-active' : ''}`}
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          preferredCurrencies: toggleArrayItem(p.preferredCurrencies, meta.key),
                        }))
                      }
                      title={meta.description}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step.id === 'authority' && (
              <div className="wt-stack">
                <label className="wt-single-slider">
                  <span>
                    Max dominance: <strong>{state.maxDom.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={2.5}
                    max={10}
                    step={0.5}
                    value={state.maxDom}
                    onChange={(e) => setState((p) => ({ ...p, maxDom: Number(e.target.value) }))}
                  />
                </label>
                <label className="wt-single-slider">
                  <span>
                    Max protectiveness: <strong>{state.maxProt.toFixed(1)}/10</strong>
                  </span>
                  <input
                    type="range"
                    min={2.5}
                    max={10}
                    step={0.5}
                    value={state.maxProt}
                    onChange={(e) => setState((p) => ({ ...p, maxProt: Number(e.target.value) }))}
                  />
                </label>
              </div>
            )}

            {step.id === 'nzd' && (
              <div>
                <DualRangeSlider
                  min={0}
                  max={7500}
                  step={250}
                  lowValue={state.nzdMin}
                  highValue={state.nzdMax}
                  onLowChange={(v) => setState((p) => ({ ...p, nzdMin: v }))}
                  onHighChange={(v) => setState((p) => ({ ...p, nzdMax: v }))}
                  formatLabel={(v) => `$${v.toLocaleString('en-NZ')}`}
                  ariaLabel="NZD purchase budget"
                />
                <p className="wt-slider-hint">
                  NZ prices largely reflect Dogs NZ paper status (clean, low-inbreeding lines) and
                  genetic clearances.
                </p>
              </div>
            )}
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
              onClick={() => setState(DEFAULT_STATE)}
            >
              Reset all
            </button>
            {isLastStep ? (
              <Link
                to={
                  filtered.length < totalCount
                    ? `/intelligence?walkthrough=${encodeURIComponent(filtered.map((p) => p.slug).join(','))}`
                    : '/intelligence'
                }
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

        <section
          className="wt-live-wrap"
          aria-label={`Live breed list: ${filtered.length} matching breeds`}
        >
          {filtered.length === 0 ? (
            <p className="wt-empty">
              No breeds match every constraint — loosen a slider or click <strong>Reset all</strong>.
            </p>
          ) : (
            <table
              className={`wt-live-table${isDetailed ? ' is-detailed' : ''}${isReadable ? ' is-readable' : ''}`}
              style={{ fontSize: `${fontSizePx}px` }}
            >
              <thead>
                <tr>
                  <th>#</th>
                  <th>Breed</th>
                  <th>IQ</th>
                  <th>Work</th>
                  <th>Agil</th>
                  <th>Load</th>
                  {isDetailed && <th>Exercise</th>}
                  <th>NZD</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const rx = getExercisePrescription(
                    p.scores.workload,
                    p.instinctScores.retrieve,
                    p.instinctScores.chase
                  );
                  return (
                    <tr key={p.breed}>
                      <td className="wt-num">{p.rank}</td>
                      <td className="wt-breed">
                        <Link to={`/breeds/${p.slug}`}>{p.breed}</Link>
                      </td>
                      <td className="wt-num">{p.scores.iq.toFixed(1)}</td>
                      <td className="wt-num">{p.scores.work.toFixed(1)}</td>
                      <td className="wt-num">{p.scores.agil.toFixed(1)}</td>
                      <td className="wt-num">{p.scores.workload.toFixed(1)}</td>
                      {isDetailed && <td className="wt-exercise">{rx.headline}</td>}
                      <td className="wt-num">{formatNzdCompact(p.priceNzd)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import {
  AGILITY_PATTERN_META,
  dogIntelligenceProfiles,
  formatNzdCompact,
  RISK_FACTOR_META,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type RiskFactor,
} from '../data/dogIntelligence';
import { SIZE_CLASS_META, type SizeClass } from '../data/breedSizeGrades';
import { getExercisePrescription } from '../data/breedConsultation';

interface WalkthroughState {
  sizes: SizeClass[];
  hypoallergenicOnly: boolean;
  workloadMin: number;
  workloadMax: number;
  nzdMin: number;
  nzdMax: number;
  companionMin: number;
  agilityStyles: AgilityPattern[];
  maxDogFriction: number;
  maxHumanFriction: number;
  maxVocal: number;
  maxNeuro: number;
  excludedRisks: RiskFactor[];
}

const DEFAULT_STATE: WalkthroughState = {
  sizes: [],
  hypoallergenicOnly: false,
  workloadMin: 1,
  workloadMax: 10,
  nzdMin: 0,
  nzdMax: 7500,
  companionMin: 1,
  agilityStyles: [],
  maxDogFriction: 10,
  maxHumanFriction: 10,
  maxVocal: 10,
  maxNeuro: 10,
  excludedRisks: [],
};

const STEPS = [
  { id: 'size', title: 'Size & coat', prompt: 'What size dog fits your home — and do you need a low-shedding coat?' },
  { id: 'workload', title: 'Daily workload & walks', prompt: 'Slide to set your daily exercise range (4 = 1 walk/day, 8 = 2 walks/day).' },
  { id: 'nzd', title: 'NZD purchase budget', prompt: 'What purchase cost range in New Zealand dollars are you considering?' },
  { id: 'companion', title: 'Companion & agility', prompt: 'How people-focused should your dog be — and do you need a specific movement style?' },
  { id: 'social', title: 'Social tolerance', prompt: 'Set the maximum friction you are comfortable managing with dogs and visitors/kids.' },
  { id: 'noise', title: 'Noise & stress tolerance', prompt: 'Set upper limits for barking/vocal output and baseline stress sensitivity.' },
  { id: 'risks', title: 'Risk watchouts to avoid', prompt: 'Block any high-risk household or field tendencies (6.5+ / 10).' },
] as const;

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
  const widthPct = ((highValue - min) / span) * 100;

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
          onChange={(e) => onLowChange(Math.min(Number(e.target.value), highValue))}
          aria-label={`${ariaLabel} minimum`}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={highValue}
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
  if (p.priceNzd.high < s.nzdMin || p.priceNzd.low > s.nzdMax) return false;
  if (p.instinctScores.companion < s.companionMin) return false;
  if (s.agilityStyles.length > 0) {
    const hasAll = s.agilityStyles.every(
      (style) =>
        p.agilitySegments.some((seg) => seg.key === style && seg.weight >= 0.08) ||
        (p.agilityScores[style] ?? 0) >= 6.8
    );
    if (!hasAll) return false;
  }
  if (p.scores.soc_dog > s.maxDogFriction) return false;
  if (p.scores.soc_human > s.maxHumanFriction) return false;
  if (p.scores.vocal > s.maxVocal) return false;
  if (p.scores.neuro > s.maxNeuro) return false;
  for (const risk of s.excludedRisks) {
    if ((p.riskScores[risk] ?? 0) >= 6.5) return false;
  }
  return true;
}

export default function BreedWalkthroughPage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [state, setState] = useState<WalkthroughState>(DEFAULT_STATE);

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

  const toggleSize = (size: SizeClass) =>
    setState((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));

  const toggleAgility = (style: AgilityPattern) =>
    setState((prev) => ({
      ...prev,
      agilityStyles: prev.agilityStyles.includes(style)
        ? prev.agilityStyles.filter((s) => s !== style)
        : [...prev.agilityStyles, style],
    }));

  const toggleExcludedRisk = (risk: RiskFactor) =>
    setState((prev) => ({
      ...prev,
      excludedRisks: prev.excludedRisks.includes(risk)
        ? prev.excludedRisks.filter((r) => r !== risk)
        : [...prev.excludedRisks, risk],
    }));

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
            <strong>{filtered.length}</strong> / {totalCount} breeds · {fontSizePx.toFixed(1)}px zoom
          </span>
        </div>

        <section className="wt-card" aria-label={`Step ${stepIdx + 1} of ${STEPS.length}`}>
          <div className="wt-progress" role="tablist" aria-label="Walkthrough steps">
            {STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === stepIdx}
                className={`wt-step-dot${i === stepIdx ? ' is-active' : ''}${i < stepIdx ? ' is-done' : ''}`}
                onClick={() => setStepIdx(i)}
                title={s.title}
              >
                {i + 1}
              </button>
            ))}
          </div>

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
                    onClick={() => toggleSize(meta.key)}
                  >
                    {meta.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`intelligence-fit-pill${state.hypoallergenicOnly ? ' is-active' : ''}`}
                  onClick={() =>
                    setState((prev) => ({ ...prev, hypoallergenicOnly: !prev.hypoallergenicOnly }))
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

            {step.id === 'nzd' && (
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
            )}

            {step.id === 'companion' && (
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
                <div className="wt-pill-row">
                  {AGILITY_PATTERN_META.map((meta) => (
                    <button
                      key={meta.key}
                      type="button"
                      className={`intelligence-fit-pill${state.agilityStyles.includes(meta.key) ? ' is-active' : ''}`}
                      onClick={() => toggleAgility(meta.key)}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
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
                <label className="wt-single-slider">
                  <span>
                    Max human-social friction: <strong>{state.maxHumanFriction.toFixed(1)}/10</strong>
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
                      onClick={() => toggleExcludedRisk(meta.key)}
                    >
                      {isExcluded ? '✕ ' : ''}Hide {meta.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="wt-nav-row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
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
            <button
              type="button"
              className="btn btn-primary"
              disabled={stepIdx === STEPS.length - 1}
              onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
            >
              Next →
            </button>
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

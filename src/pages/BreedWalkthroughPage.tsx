import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import BreedPhoto from '../components/BreedPhoto';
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

const DIM_COLOR = Object.fromEntries(
  INTELLIGENCE_DIMENSIONS.map((d) => [d.key, d.color])
) as Record<IntelligenceDimension, string>;
import { SIZE_CLASS_META, type SizeClass } from '../data/breedSizeGrades';
import { buildSoftwareToolJsonLd } from '../data/siteConfig';
import { getSizeFilterIcon } from './intelligence/IntelligenceFilterIcons';
import WalkthroughHistogramSlider from './walkthrough/WalkthroughHistogramSlider';
import WalkthroughStageBoard, { type RescueSuggestion } from './walkthrough/WalkthroughStageBoard';

interface WalkthroughState {
  sizes: SizeClass[];
  hypoallergenicOnly: boolean;
  excludedRisks: RiskFactor[];
  excludedDogPatterns: SocialPattern[];
  excludedHumanPatterns: HumanSocialPattern[];
  excludedNeuroPatterns: NeuroPattern[];
  includedInstincts: InstinctSubtype[];
  agilityStyles: AgilityPattern[];
  preferredCurrencies: TrainingCurrency[];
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
  maxNeuroPattern: Partial<Record<NeuroPattern, number>>;
  maxDogPattern: Partial<Record<SocialPattern, number>>;
  maxHumanPattern: Partial<Record<HumanSocialPattern, number>>;
  maxRiskPattern: Partial<Record<RiskFactor, number>>;
  agilityStyleRange: Partial<Record<AgilityPattern, [number, number]>>;
  instinctRange: Partial<Record<InstinctSubtype, [number, number]>>;
  currencyRange: Partial<Record<TrainingCurrency, [number, number]>>;
}

const DEFAULT_STATE: WalkthroughState = {
  sizes: [],
  hypoallergenicOnly: false,
  excludedRisks: [],
  excludedDogPatterns: [],
  excludedHumanPatterns: [],
  excludedNeuroPatterns: [],
  includedInstincts: [],
  agilityStyles: [],
  preferredCurrencies: [],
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
  maxNeuroPattern: {},
  maxDogPattern: {},
  maxHumanPattern: {},
  maxRiskPattern: {},
  agilityStyleRange: {},
  instinctRange: {},
  currencyRange: {},
};

/**
 * Preferred categorical choices & slider brackets run first (Steps 1–7);
 * top-30% relative exclusions sit last (Step 8 neuroticism, Step 9 dog/human
 * frictions, Step 10 risk watchouts) so users never eliminate preferred dogs early.
 */
const STEPS = [
  {
    id: 'size',
    title: 'Size & coat',
    icon: '🐾',
    prompt: 'What size dog fits your home — and do you need a low-shedding coat?',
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
    prompt: 'Set your overall neuroticism limit, then refine any specific stress patterns below.',
  },
  {
    id: 'social_patterns',
    title: 'Dog & human frictions',
    icon: '🤝',
    prompt: 'Set overall friction limits, then fine-tune specific dog or visitor patterns below.',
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
    case 'risks':
      return {
        ...s,
        excludedRisks: [],
        maxRiskPattern: {},
        workMin: 1,
        workMax: 10,
        preferredCurrencies: [],
        currencyRange: {},
      };
    case 'social_patterns':
      return {
        ...s,
        dogFrictionMin: 1,
        dogFrictionMax: 10,
        humanFrictionMin: 1,
        humanFrictionMax: 10,
        excludedDogPatterns: [],
        excludedHumanPatterns: [],
        maxDogPattern: {},
        maxHumanPattern: {},
      };
    case 'stress_patterns':
      return {
        ...s,
        neuroMin: 1,
        neuroMax: 10,
        excludedNeuroPatterns: [],
        maxNeuroPattern: {},
      };
    case 'instinct':
      return { ...s, includedInstincts: [], instinctRange: {} };
    case 'style':
      return {
        ...s,
        agilityMin: 1,
        agilityMax: 10,
        agilityStyles: [],
        agilityStyleRange: {},
      };
    case 'workload':
      return { ...s, workloadMin: 1, workloadMax: 10 };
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
  }
}

function hasSubCap(map: Partial<Record<string, number>>): boolean {
  return Object.values(map).some((v) => v !== undefined && v < 10);
}

function hasRangeFilter(map: Partial<Record<string, [number, number]>>): boolean {
  return Object.values(map).some((r) => r !== undefined && (r[0] > 1 || r[1] < 10));
}

function hasSelectionOnStep(stepId: StepId, s: WalkthroughState): boolean {
  switch (stepId) {
    case 'size':
      return s.sizes.length > 0 || s.hypoallergenicOnly;
    case 'risks':
      return (
        s.excludedRisks.length > 0 ||
        hasSubCap(s.maxRiskPattern) ||
        s.workMin > 1 ||
        s.workMax < 10 ||
        s.preferredCurrencies.length > 0 ||
        hasRangeFilter(s.currencyRange)
      );
    case 'social_patterns':
      return (
        s.dogFrictionMin > 1 ||
        s.dogFrictionMax < 10 ||
        s.humanFrictionMin > 1 ||
        s.humanFrictionMax < 10 ||
        s.excludedDogPatterns.length > 0 ||
        s.excludedHumanPatterns.length > 0 ||
        hasSubCap(s.maxDogPattern) ||
        hasSubCap(s.maxHumanPattern)
      );
    case 'stress_patterns':
      return (
        s.neuroMin > 1 ||
        s.neuroMax < 10 ||
        s.excludedNeuroPatterns.length > 0 ||
        hasSubCap(s.maxNeuroPattern)
      );
    case 'instinct':
      return s.includedInstincts.length > 0 || hasRangeFilter(s.instinctRange);
    case 'style':
      return (
        s.agilityMin > 1 ||
        s.agilityMax < 10 ||
        s.agilityStyles.length > 0 ||
        hasRangeFilter(s.agilityStyleRange)
      );
    case 'workload':
      return s.workloadMin > 1 || s.workloadMax < 10;
    case 'temperament':
      return (
        s.domMin > 1 ||
        s.domMax < 10 ||
        s.protMin > 1 ||
        s.protMax < 10 ||
        s.vocalMin > 1 ||
        s.vocalMax < 10
      );
    case 'ability':
      return (
        s.iqMin > 1 ||
        s.iqMax < 10 ||
        s.learnMin > 1 ||
        s.learnMax < 10 ||
        s.companionMin > 1 ||
        s.companionMax < 10
      );
  }
}

function toggleArrayItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

/**
 * Excludes the top 30% most intense dogs still remaining on the list for a given trait.
 * Keeps at least 3 candidates intact so sequential exclusions don't wipe the list to zero.
 */
function excludeTopPercent(
  pool: DogIntelligenceProfile[],
  getScore: (p: DogIntelligenceProfile) => number,
  ratio = 0.3
): DogIntelligenceProfile[] {
  if (pool.length <= 3) return pool;
  const dropCount = Math.max(1, Math.floor(pool.length * ratio));
  const ranked = [...pool].sort((a, b) => getScore(b) - getScore(a) || b.rank - a.rank);
  const dropped = new Set(ranked.slice(0, dropCount).map((p) => p.slug));
  return pool.filter((p) => !dropped.has(p.slug));
}

function filterWalkthrough(
  profiles: DogIntelligenceProfile[],
  s: WalkthroughState
): DogIntelligenceProfile[] {
  // Phase 1: Categorical inclusions
  let pool = profiles.filter((p) => {
    if (s.sizes.length > 0 && !s.sizes.includes(p.sizeClass)) return false;
    if (s.hypoallergenicOnly && !p.hypoallergenic) return false;
    if (s.includedInstincts.length > 0) {
      const hasAll = s.includedInstincts.every(
        (inst) =>
          p.instinctSegments.some((seg) => seg.key === inst && seg.weight >= 0.08) ||
          (p.instinctScores[inst] ?? 0) >= 7
      );
      if (!hasAll) return false;
    }
    if (s.agilityStyles.length > 0) {
      const hasAll = s.agilityStyles.every(
        (style) =>
          p.agilitySegments.some((seg) => seg.key === style && seg.weight >= 0.08) ||
          (p.agilityScores[style] ?? 0) >= 6.8
      );
      if (!hasAll) return false;
    }
    if (s.preferredCurrencies.length > 0) {
      const matchesCurr = s.preferredCurrencies.some(
        (curr) =>
          p.currencySegments.some((seg) => seg.key === curr && seg.weight >= 0.22) ||
          (p.currencyScores[curr] ?? 0) >= 7.5
      );
      if (!matchesCurr) return false;
    }
    return true;
  });

  // Phase 2: Two-way slider brackets (narrow in either direction before relative trims)
  pool = pool.filter((p) => {
    if (p.scores.workload < s.workloadMin || p.scores.workload > s.workloadMax) return false;
    if (p.scores.soc_dog < s.dogFrictionMin || p.scores.soc_dog > s.dogFrictionMax) return false;
    if (p.scores.soc_human < s.humanFrictionMin || p.scores.soc_human > s.humanFrictionMax)
      return false;
    if (p.scores.vocal < s.vocalMin || p.scores.vocal > s.vocalMax) return false;
    if (p.scores.neuro < s.neuroMin || p.scores.neuro > s.neuroMax) return false;
    if (p.instinctScores.companion < s.companionMin || p.instinctScores.companion > s.companionMax)
      return false;
    if (p.scores.agil < s.agilityMin || p.scores.agil > s.agilityMax) return false;
    if (p.scores.iq < s.iqMin || p.scores.iq > s.iqMax) return false;
    if (p.scores.work < s.workMin || p.scores.work > s.workMax) return false;
    if (p.scores.adapt < s.learnMin || p.scores.adapt > s.learnMax) return false;
    if (p.scores.dom < s.domMin || p.scores.dom > s.domMax) return false;
    if (p.scores.prot < s.protMin || p.scores.prot > s.protMax) return false;
    for (const [k, cap] of Object.entries(s.maxNeuroPattern)) {
      if (cap !== undefined && cap < 10 && (p.neuroScores[k as NeuroPattern] ?? 0) > cap) {
        return false;
      }
    }
    for (const [k, cap] of Object.entries(s.maxDogPattern)) {
      if (cap !== undefined && cap < 10 && (p.socialScores[k as SocialPattern] ?? 0) > cap) {
        return false;
      }
    }
    for (const [k, cap] of Object.entries(s.maxHumanPattern)) {
      if (cap !== undefined && cap < 10 && (p.humanSocialScores[k as HumanSocialPattern] ?? 0) > cap) {
        return false;
      }
    }
    for (const [k, cap] of Object.entries(s.maxRiskPattern)) {
      if (cap !== undefined && cap < 10 && (p.riskScores[k as RiskFactor] ?? 0) > cap) {
        return false;
      }
    }
    for (const [k, range] of Object.entries(s.agilityStyleRange)) {
      if (!range) continue;
      const [lo, hi] = range;
      if (lo <= 1 && hi >= 10) continue;
      const val = p.agilityScores[k as AgilityPattern] ?? 0;
      if (val < lo || val > hi) return false;
    }
    for (const [k, range] of Object.entries(s.instinctRange)) {
      if (!range) continue;
      const [lo, hi] = range;
      if (lo <= 1 && hi >= 10) continue;
      const val = p.instinctScores[k as InstinctSubtype] ?? 0;
      if (val < lo || val > hi) return false;
    }
    for (const [k, range] of Object.entries(s.currencyRange)) {
      if (!range) continue;
      const [lo, hi] = range;
      if (lo <= 1 && hi >= 10) continue;
      const val = p.currencyScores[k as TrainingCurrency] ?? 0;
      if (val < lo || val > hi) return false;
    }
    return true;
  });

  // Phase 3: Relative top-30% trims in step order (8 neuroticism → 9 social frictions → 10 risks)
  for (const pat of s.excludedNeuroPatterns) {
    pool = excludeTopPercent(pool, (p) => p.neuroScores[pat] ?? 0);
  }
  for (const pat of s.excludedDogPatterns) {
    pool = excludeTopPercent(pool, (p) => p.socialScores[pat] ?? 0);
  }
  for (const pat of s.excludedHumanPatterns) {
    pool = excludeTopPercent(pool, (p) => p.humanSocialScores[pat] ?? 0);
  }
  for (const r of s.excludedRisks) {
    pool = excludeTopPercent(pool, (p) => p.riskScores[r] ?? 0);
  }

  return pool.sort((a, b) => a.rank - b.rank);
}

export default function BreedWalkthroughPage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [stepDir, setStepDir] = useState<'forward' | 'back'>('forward');
  const [state, setState] = useState<WalkthroughState>(DEFAULT_STATE);
  const [pinnedSlugs, setPinnedSlugs] = useState<string[]>([]);
  const [singleMatchOpen, setSingleMatchOpen] = useState(false);
  const prevFilteredCountRef = useRef<number | null>(null);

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

  // Pool of breeds matching everything EXCEPT the currently active step (for live histograms).
  const currentStep = STEPS[stepIdx];
  const stepPool = useMemo(
    () => filterWalkthrough(dogIntelligenceProfiles, resetStepState(currentStep.id, state)),
    [currentStep.id, state]
  );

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
    if (pinnedSlugs.length > 0) {
      params.set('pin', pinnedSlugs.join(','));
    }
    return `/intelligence?${params.toString()}`;
  }, [filtered, totalCount, pinnedSlugs]);

  const workloadPool = useMemo(() => stepPool.map((p) => p.scores.workload), [stepPool]);
  const dogFrictionPool = useMemo(() => stepPool.map((p) => p.scores.soc_dog), [stepPool]);
  const humanFrictionPool = useMemo(() => stepPool.map((p) => p.scores.soc_human), [stepPool]);
  const vocalPool = useMemo(() => stepPool.map((p) => p.scores.vocal), [stepPool]);
  const neuroPool = useMemo(() => stepPool.map((p) => p.scores.neuro), [stepPool]);
  const companionPool = useMemo(() => stepPool.map((p) => p.instinctScores.companion), [stepPool]);
  const agilityPool = useMemo(() => stepPool.map((p) => p.scores.agil), [stepPool]);
  const iqPool = useMemo(() => stepPool.map((p) => p.scores.iq), [stepPool]);
  const workPool = useMemo(() => stepPool.map((p) => p.scores.work), [stepPool]);
  const learnPool = useMemo(() => stepPool.map((p) => p.scores.adapt), [stepPool]);
  const domPool = useMemo(() => stepPool.map((p) => p.scores.dom), [stepPool]);
  const protPool = useMemo(() => stepPool.map((p) => p.scores.prot), [stepPool]);

  // Sub-pattern pools adapt live to each primary slider sitting above them
  const agilitySubPool = useMemo(
    () =>
      stepPool.filter((p) => p.scores.agil >= state.agilityMin && p.scores.agil <= state.agilityMax),
    [stepPool, state.agilityMin, state.agilityMax]
  );
  const currencySubPool = useMemo(
    () =>
      stepPool.filter((p) => p.scores.work >= state.workMin && p.scores.work <= state.workMax),
    [stepPool, state.workMin, state.workMax]
  );
  const neuroSubPool = useMemo(
    () => stepPool.filter((p) => p.scores.neuro >= state.neuroMin && p.scores.neuro <= state.neuroMax),
    [stepPool, state.neuroMin, state.neuroMax]
  );
  const dogSubPool = useMemo(
    () =>
      stepPool.filter(
        (p) => p.scores.soc_dog >= state.dogFrictionMin && p.scores.soc_dog <= state.dogFrictionMax
      ),
    [stepPool, state.dogFrictionMin, state.dogFrictionMax]
  );
  const humanSubPool = useMemo(
    () =>
      stepPool.filter(
        (p) =>
          p.scores.soc_human >= state.humanFrictionMin &&
          p.scores.soc_human <= state.humanFrictionMax
      ),
    [stepPool, state.humanFrictionMin, state.humanFrictionMax]
  );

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

                {currentStep.id === 'risks' && (
                  <div className="wt-stack">
                    <p className="wt-group-label">Risk watchouts</p>
                    <div className="wt-sub-slider-grid">
                      {RISK_FACTOR_META.map((meta) => (
                        <WalkthroughHistogramSlider
                          key={meta.key}
                          compact
                          mode="max"
                          bins={12}
                          values={stepPool.map((p) => p.riskScores[meta.key] ?? 0)}
                          min={1}
                          max={10}
                          step={0.5}
                          value={state.maxRiskPattern[meta.key] ?? 10}
                          onChange={(v) =>
                            setState((p) => ({
                              ...p,
                              maxRiskPattern: { ...p.maxRiskPattern, [meta.key]: v },
                            }))
                          }
                          labelPrefix={meta.label}
                          formatLabel={(v) => (v >= 10 ? 'Any' : `≤ ${v.toFixed(1)}`)}
                          ariaLabel={`Max ${meta.label}`}
                          accentColor={meta.hue}
                        />
                      ))}
                    </div>

                    <WalkthroughHistogramSlider
                      mode="range"
                      values={workPool}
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
                    />

                    <p className="wt-group-label">Preferred training incentive</p>
                    <div className="wt-stack">
                      {TRAINING_CURRENCY_META.map((meta) => {
                        const [lo, hi] = state.currencyRange[meta.key] ?? [1, 10];
                        return (
                          <WalkthroughHistogramSlider
                            key={meta.key}
                            compact
                            mode="range"
                            bins={14}
                            values={currencySubPool.map((p) => p.currencyScores[meta.key] ?? 0)}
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
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {currentStep.id === 'social_patterns' && (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={dogFrictionPool}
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
                    />
                    <div className="wt-sub-slider-grid">
                      {SOCIAL_PATTERN_META.filter((m) => m.key !== 'soft_tolerance').map((meta) => (
                        <WalkthroughHistogramSlider
                          key={meta.key}
                          compact
                          mode="max"
                          bins={12}
                          values={dogSubPool.map((p) => p.socialScores[meta.key] ?? 0)}
                          min={1}
                          max={10}
                          step={0.5}
                          value={state.maxDogPattern[meta.key] ?? 10}
                          onChange={(v) =>
                            setState((p) => ({
                              ...p,
                              maxDogPattern: { ...p.maxDogPattern, [meta.key]: v },
                            }))
                          }
                          labelPrefix={meta.label}
                          formatLabel={(v) => (v >= 10 ? 'Any' : `≤ ${v.toFixed(1)}`)}
                          ariaLabel={`Max ${meta.label}`}
                          accentColor={meta.hue}
                        />
                      ))}
                    </div>

                    <WalkthroughHistogramSlider
                      mode="range"
                      values={humanFrictionPool}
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
                    />
                    <div className="wt-sub-slider-grid">
                      {HUMAN_SOCIAL_PATTERN_META.filter(
                        (m) => m.key !== 'soft_handler_openness'
                      ).map((meta) => (
                        <WalkthroughHistogramSlider
                          key={meta.key}
                          compact
                          mode="max"
                          bins={12}
                          values={humanSubPool.map((p) => p.humanSocialScores[meta.key] ?? 0)}
                          min={1}
                          max={10}
                          step={0.5}
                          value={state.maxHumanPattern[meta.key] ?? 10}
                          onChange={(v) =>
                            setState((p) => ({
                              ...p,
                              maxHumanPattern: { ...p.maxHumanPattern, [meta.key]: v },
                            }))
                          }
                          labelPrefix={meta.label}
                          formatLabel={(v) => (v >= 10 ? 'Any' : `≤ ${v.toFixed(1)}`)}
                          ariaLabel={`Max ${meta.label}`}
                          accentColor={meta.hue}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {currentStep.id === 'stress_patterns' && (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={neuroPool}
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
                    />
                    <div className="wt-sub-slider-grid">
                      {NEURO_PATTERN_META.map((meta) => (
                        <WalkthroughHistogramSlider
                          key={meta.key}
                          compact
                          mode="max"
                          bins={12}
                          values={neuroSubPool.map((p) => p.neuroScores[meta.key] ?? 0)}
                          min={1}
                          max={10}
                          step={0.5}
                          value={state.maxNeuroPattern[meta.key] ?? 10}
                          onChange={(v) =>
                            setState((p) => ({
                              ...p,
                              maxNeuroPattern: { ...p.maxNeuroPattern, [meta.key]: v },
                            }))
                          }
                          labelPrefix={meta.label}
                          formatLabel={(v) => (v >= 10 ? 'Any' : `≤ ${v.toFixed(1)}`)}
                          ariaLabel={`Max ${meta.label}`}
                          accentColor={meta.hue}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {currentStep.id === 'instinct' && (
                  <div className="wt-stack">
                    {INSTINCT_SUBTYPE_META.filter(
                      (meta) => meta.key !== 'guard' && meta.key !== 'companion'
                    ).map((meta) => {
                      const [lo, hi] = state.instinctRange[meta.key] ?? [1, 10];
                      return (
                        <WalkthroughHistogramSlider
                          key={meta.key}
                          compact
                          mode="range"
                          bins={14}
                          values={stepPool.map((p) => p.instinctScores[meta.key] ?? 0)}
                          min={1}
                          max={10}
                          step={0.5}
                          lowValue={lo}
                          highValue={hi}
                          onLowChange={(v) =>
                            setState((p) => ({
                              ...p,
                              instinctRange: {
                                ...p.instinctRange,
                                [meta.key]: [v, hi],
                              },
                            }))
                          }
                          onHighChange={(v) =>
                            setState((p) => ({
                              ...p,
                              instinctRange: {
                                ...p.instinctRange,
                                [meta.key]: [lo, v],
                              },
                            }))
                          }
                          labelPrefix={meta.label}
                          formatLabel={(v) => `${v.toFixed(1)}`}
                          ariaLabel={`${meta.label} range`}
                          accentColor={meta.hue}
                          description={meta.description}
                        />
                      );
                    })}
                  </div>
                )}

                {currentStep.id === 'style' && (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={agilityPool}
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
                    />
                    {AGILITY_PATTERN_META.map((meta) => {
                      const [lo, hi] = state.agilityStyleRange[meta.key] ?? [1, 10];
                      return (
                        <WalkthroughHistogramSlider
                          key={meta.key}
                          compact
                          mode="range"
                          bins={14}
                          values={agilitySubPool.map((p) => p.agilityScores[meta.key] ?? 0)}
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
                        />
                      );
                    })}
                  </div>
                )}

                {currentStep.id === 'workload' && (
                  <WalkthroughHistogramSlider
                    mode="range"
                    values={workloadPool}
                    min={1}
                    max={10}
                    step={0.5}
                    lowValue={state.workloadMin}
                    highValue={state.workloadMax}
                    onLowChange={(v) => setState((p) => ({ ...p, workloadMin: v }))}
                    onHighChange={(v) => setState((p) => ({ ...p, workloadMax: v }))}
                    formatLabel={(v) => `${v.toFixed(1)}/10`}
                    ariaLabel="Daily exercise & workload range"
                    presets={WORKLOAD_PRESETS}
                    accentColor={DIM_COLOR.workload}
                  />
                )}

                {currentStep.id === 'temperament' && (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={domPool}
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
                    />
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={protPool}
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
                      accentColor="#D97272"
                    />
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={vocalPool}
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
                    />
                  </div>
                )}

                {currentStep.id === 'ability' && (
                  <div className="wt-stack">
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={iqPool}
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
                    />
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={learnPool}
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
                    />
                    <WalkthroughHistogramSlider
                      mode="range"
                      values={companionPool}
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
                      accentColor="#E88AA8"
                    />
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

        <a href="#wt-stage" className="wt-mobile-float-pill">
          🐾 <strong>{filtered.length}</strong> matches ↓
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
                <h2 id="wt-single-match-title">{winner.breed}</h2>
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

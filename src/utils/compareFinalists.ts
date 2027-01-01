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
  aTag: string;
  bTag: string;
  /** Signed diff (a - b), positive means A is higher. */
  delta: number;
  absDelta: number;
  /** Normalized importance score for ranking core differences. */
  importance: number;
  higherSide: 'a' | 'b' | 'tie';
  /** Plain-English explanation comparing the higher vs lower breed. */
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

function levelTag(score: number, kind: 'normal' | 'risk' | 'friction' = 'normal'): string {
  if (kind === 'risk') {
    if (score >= 7.2) return 'High risk';
    if (score >= 5.2) return 'Moderate risk';
    return 'Lower risk';
  }
  if (kind === 'friction') {
    if (score >= 7.0) return 'Strong';
    if (score >= 4.8) return 'Moderate';
    return 'Low';
  }
  if (score >= 8.2) return 'Very high';
  if (score >= 6.6) return 'High';
  if (score >= 4.5) return 'Moderate';
  return 'Low';
}

const CANINE_EXPLANATIONS: Record<string, (hi: string, lo: string) => string> = {
  // Primary dimensions
  'dim:iq': (hi, lo) => `${hi} learns structured cues noticeably faster; ${lo} takes a few more calm reps.`,
  'dim:work': (hi, lo) => `${hi} is more eager to take direction and follow plans; ${lo} is a bit more independent.`,
  'dim:adapt': (hi, lo) => `${hi} figures out new puzzles on its own faster; ${lo} prefers clearer step-by-step guidance.`,
  'dim:ei': (hi, lo) => `${hi} tunes more strongly into your mood and tone; ${lo} is less rattled by emotional shifts.`,
  'dim:si': (hi, lo) => `${hi} tracks room layout, exits, and distances more sharply than ${lo}.`,
  'dim:agil': (hi, lo) => `${hi} is lighter-footed, quicker to turn, and faster off the mark than ${lo}.`,
  'dim:inst': (hi, lo) => `${hi} carries stronger innate breed drive; ${lo} is easier to redirect away from triggers.`,
  'dim:workload': (hi, lo) => `${hi} needs more daily exercise and structured jobs to stay settled than ${lo}.`,
  'dim:dom': (hi, lo) => `${hi} pushes boundaries more assertively; ${lo} yields more easily with gentle guidance.`,
  'dim:prot': (hi, lo) => `${hi} is more alert and protective of home/family; ${lo} greets newcomers more casually.`,
  'dim:soc_dog': (hi, lo) => `${hi} brings more dog-to-dog friction or intensity; ${lo} is easier-going around other dogs.`,
  'dim:soc_human': (hi, lo) => `${hi} is more selective or pushy with strangers; ${lo} handles visitors more calmly.`,
  'dim:neuro': (hi, lo) => `${hi} is more prone to stress loops when unsettled; ${lo} has a steadier baseline.`,
  'dim:vocal': (hi, lo) => `${hi} barks and vocalises noticeably more; ${lo} is the quieter day-to-day option.`,

  // Agility & movement styles
  'agil:point_crouch': (hi, lo) => `${hi} naturally freezes into a stealth crouch/point on birds and motion; ${lo} moves straight in.`,
  'agil:nimble_acrobatic': (hi, lo) => `${hi} turns tighter and pivots through tight cover better; ${lo} favors straighter lines.`,
  'agil:burst_sprint': (hi, lo) => `${hi} explodes into faster straight-line open-ground sprints; ${lo} works closer with quicker stops.`,
  'agil:endurance_trot': (hi, lo) => `${hi} is built to cruise longer distances steadily; ${lo} prefers shorter work-and-rest bursts.`,
  'agil:heavy_grounded': (hi, lo) => `${hi} is sturdier and more grounded; ${lo} is lighter and springier on its feet.`,

  // Instinct subtypes
  'inst:herding_eye': (hi, lo) => `${hi} tracks and locks onto moving targets more intensely than ${lo}.`,
  'inst:chase': (hi, lo) => `${hi} reacts faster to sudden movement flashes (higher chase reflex) than ${lo}.`,
  'inst:scent': (hi, lo) => `${hi} gets locked on trails and smells more deeply — recall takes extra work vs ${lo}.`,
  'inst:guard': (hi, lo) => `${hi} has stronger natural patrol and territory-guarding instinct than ${lo}.`,
  'inst:retrieve': (hi, lo) => `${hi} is more driven to carry, fetch, and bring items back to you than ${lo}.`,
  'inst:hunt_dig': (hi, lo) => `${hi} has stronger vermin/digging curiosity in bushes and soil than ${lo}.`,
  'inst:sled_endurance': (hi, lo) => `${hi} is built for sustained long-range stamina and moving forward; ${lo} settles more easily in shorter bursts.`,
  'inst:companion': (hi, lo) => `${hi} craves close sofa time and human companionship more than ${lo}.`,

  // Stress patterns
  'neuro:separation': (hi, lo) => `${hi} struggles more when left home alone; ${lo} handles solo hours more calmly.`,
  'neuro:hyper_vigilant': (hi, lo) => `${hi} stays on alert scanning the environment longer; ${lo} switches off more easily.`,
  'neuro:handler_sensitive': (hi, lo) => `${hi} reads tension in your voice much harder — calm, soft tone matters more than with ${lo}.`,
  'neuro:anxious_attachment': (hi, lo) => `${hi} leans more toward velcro shadowing and reassurance seeking than ${lo}.`,
  'neuro:fixation_loop': (hi, lo) => `${hi} gets stuck staring or obsessing over triggers longer; ${lo} breaks focus more easily.`,
  'neuro:frenetic_arousal': (hi, lo) => `${hi} spins up faster at exciting moments and takes longer to wind down than ${lo}.`,
  'neuro:frustration_reactive': (hi, lo) => `${hi} acts out faster when bored or under-worked; ${lo} tolerates quiet days better.`,
  'neuro:barrier_frustration': (hi, lo) => `${hi} strains more behind fences, doors, or on leash when held back than ${lo}.`,
  'neuro:territorial_vigilance': (hi, lo) => `${hi} patrols windows and doorways more closely than ${lo}.`,
  'neuro:noise_reactive': (hi, lo) => `${hi} startles more at sudden bangs or loud noises than ${lo}.`,
  'neuro:fear_reactive': (hi, lo) => `${hi} withdraws or reacts cautiously around unfamiliar things more than ${lo}.`,

  // Dog social patterns
  'soc_dog:soft_tolerance': (hi, lo) => `${hi} is more of a pushover who yields space to rude dogs; ${lo} holds firmer boundaries.`,
  'soc_dog:clumsy_exuberance': (hi, lo) => `${hi} rushes into greetings more clumsily; ${lo} approaches other dogs more smoothly.`,
  'soc_dog:rough_play': (hi, lo) => `${hi} enjoys heavier body-slam wrestling; ${lo} prefers gentler or lower-contact play.`,
  'soc_dog:shoulder_barging': (hi, lo) => `${hi} uses more chest/shoulder bumping for space than ${lo}.`,
  'soc_dog:mounting_humping': (hi, lo) => `${hi} is more likely to test rank or mount when aroused than ${lo}.`,
  'soc_dog:eye_lock_stare': (hi, lo) => `${hi} holds harder staring eye contact toward other dogs than ${lo}.`,
  'soc_dog:herding_nip': (hi, lo) => `${hi} is more prone to heel-nipping running dogs to control movement than ${lo}.`,
  'soc_dog:resource_space_guard': (hi, lo) => `${hi} guards toys, chews, or personal space more firmly than ${lo}.`,
  'soc_dog:same_sex_friction': (hi, lo) => `${hi} is more selective with unfamiliar adult dogs of the same sex than ${lo}.`,

  // Human social patterns
  'soc_human:soft_handler_openness': (hi, lo) => `${hi} is more overly trusting/people-pleasing with strangers; ${lo} keeps slightly more reserve.`,
  'soc_human:jumping_barging': (hi, lo) => `${hi} is more likely to jump or barge guests on arrival; ${lo} greets a touch calmer.`,
  'soc_human:demanding_attention': (hi, lo) => `${hi} paws, nudges, or demands attention more persistently than ${lo}.`,
  'soc_human:stranger_aloofness': (hi, lo) => `${hi} warms up to strangers more slowly; ${lo} accepts new people faster.`,
  'soc_human:territorial_barrier': (hi, lo) => `${hi} barks or blocks visitors at the front door/gate more than ${lo}.`,
  'soc_human:handling_sensitivity': (hi, lo) => `${hi} is more sensitive to awkward hugging or grabbing than ${lo}.`,
  'soc_human:herding_crowd_control': (hi, lo) => `${hi} circles or nips running kids more to manage movement than ${lo}.`,

  // Training currencies
  'currency:food': (hi, lo) => `${hi} is more motivated by treats/kibble (easier food luring); ${lo} relies more on other rewards.`,
  'currency:access': (hi, lo) => `${hi} cares more about earned freedom, doors, and sniff breaks than ${lo}.`,
  'currency:affection': (hi, lo) => `${hi} responds more strongly to warm praise and physical affection than ${lo}.`,
  'currency:play_retrieve': (hi, lo) => `${hi} lights up more for tug, balls, and fetch games than ${lo}.`,
  'currency:job_task': (hi, lo) => `${hi} is fueled more by doing a structured job itself; ${lo} works more for treats or praise.`,
  'currency:space_relief': (hi, lo) => `${hi} values calm space and ending drills early more than ${lo}.`,

  // Risks
  'risk:wandering': (hi, lo) => `${hi} is more likely to slip gates or roam on a trail — fence security matters more than with ${lo}.`,
  'risk:scavenging': (hi, lo) => `${hi} is more likely to snatch rubbish, baits, or dropped food than ${lo}.`,
  'risk:wildlife': (hi, lo) => `${hi} is more likely to chase birds, stock, or cats — tighter recall rules matter than with ${lo}.`,
  'risk:chewing': (hi, lo) => `${hi} is more prone to chewing or yard mischief when bored than ${lo}.`,
  'risk:possession': (hi, lo) => `${hi} is more likely to guard stolen items or high-value chews than ${lo}.`,
};

function makeNumericDiff(
  id: string,
  group: FinalistFactorGroup,
  label: string,
  hue: string,
  aValue: number,
  bValue: number,
  breedA: string,
  breedB: string,
  mode: FinalistMode,
  weightMultiplier = 1
): FinalistDifference | null {
  const delta = +(aValue - bValue).toFixed(2);
  const absDelta = Math.abs(delta);
  if (absDelta < 0.35) return null;

  const higherSide = delta > 0 ? 'a' : 'b';
  const hiName = higherSide === 'a' ? breedA : breedB;
  const loName = higherSide === 'a' ? breedB : breedA;

  const kind: 'normal' | 'risk' | 'friction' =
    group === 'risk'
      ? 'risk'
      : group === 'social_dog' || group === 'social_human' || group === 'neuro'
        ? 'friction'
        : 'normal';

  const explainFn = mode === 'canine' ? CANINE_EXPLANATIONS[id] : undefined;
  const summary = explainFn
    ? explainFn(hiName, loName)
    : `${hiName} leans noticeably higher on ${label.toLowerCase()} than ${loName}.`;

  return {
    id,
    group,
    label,
    hue,
    aValue,
    bValue,
    aDisplay: aValue.toFixed(1),
    bDisplay: bValue.toFixed(1),
    aTag: levelTag(aValue, kind),
    bTag: levelTag(bValue, kind),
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
      a.breed,
      b.breed,
      mode,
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
      a.breed,
      b.breed,
      mode,
      1.08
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
      a.breed,
      b.breed,
      mode,
      1.05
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
      a.breed,
      b.breed,
      mode,
      0.95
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
      a.breed,
      b.breed,
      mode,
      0.92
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
      a.breed,
      b.breed,
      mode,
      0.92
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
      a.breed,
      b.breed,
      mode,
      0.9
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
      a.breed,
      b.breed,
      mode,
      0.88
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
      aTag: a.hypoallergenic ? 'Low-shed' : 'Regular shed',
      bTag: b.hypoallergenic ? 'Low-shed' : 'Regular shed',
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
        aTag: a.priceNzd.mid <= b.priceNzd.mid ? 'Lower cost' : 'Higher cost',
        bTag: b.priceNzd.mid < a.priceNzd.mid ? 'Lower cost' : 'Higher cost',
        delta: a.priceNzd.mid - b.priceNzd.mid,
        absDelta: nzdDiff,
        importance: Math.min(2.6, nzdDiff / 500),
        higherSide: a.priceNzd.mid < b.priceNzd.mid ? 'a' : 'b',
        summary: `~$${Math.round(nzdDiff).toLocaleString('en-NZ')} NZD midpoint difference between the two breeds.`,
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

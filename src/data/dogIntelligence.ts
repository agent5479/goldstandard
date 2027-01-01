/* ============================================================
   Dog intelligence profiles — Coren top 50 + estimated expansion
   Scores on a 1–10 scale across 14 dimensions.
   ============================================================ */

import { breeds, type BreedCategory } from './breeds';
import {
  breedMatchesAnyQueryTerm,
  getBreedCoatColorInfo,
  getBreedTitleParts,
  type CoatColor,
} from './breedIdentity';
import { breedPhysicalAppearance } from './breedPhysicalAppearance';
import { getBreedSensitivityDetail } from './breedSensitivityResolvers';
import type { SensitivityId } from './breedSensitivities';
import {
  CATEGORY_NEURO_BLEND,
  getBreedNeuroticismInclination,
  getCategoryNeuroticismDefault,
  resolveNeuroBlend,
  type NeuroPattern,
  type NeuroticismInclination,
} from './breedTraits';
import { BREED_SIZE_GRADES, type SizeClass } from './breedSizeGrades';

export type { NeuroPattern };

export type IntelligenceDimension =
  | 'iq'
  | 'inst'
  | 'adapt'
  | 'work'
  | 'ei'
  | 'si'
  | 'dom'
  | 'prot'
  | 'neuro'
  | 'vocal'
  | 'soc_dog'
  | 'soc_human'
  | 'workload'
  | 'agil';

export type InstinctSubtype =
  | 'herding_eye'
  | 'chase'
  | 'scent'
  | 'guard'
  | 'retrieve'
  | 'hunt_dig'
  | 'sled_endurance'
  | 'companion';

export type SocialPattern =
  | 'soft_tolerance'
  | 'rough_play'
  | 'shoulder_barging'
  | 'clumsy_exuberance'
  | 'mounting_humping'
  | 'eye_lock_stare'
  | 'herding_nip'
  | 'resource_space_guard'
  | 'same_sex_friction';

export type HumanSocialPattern =
  | 'soft_handler_openness'
  | 'jumping_barging'
  | 'demanding_attention'
  | 'stranger_aloofness'
  | 'territorial_barrier'
  | 'handling_sensitivity'
  | 'herding_crowd_control';

export type AgilityPattern =
  | 'point_crouch'
  | 'nimble_acrobatic'
  | 'burst_sprint'
  | 'endurance_trot'
  | 'heavy_grounded';

export type TrainingCurrency =
  | 'food'
  | 'access'
  | 'affection'
  | 'play_retrieve'
  | 'job_task'
  | 'space_relief';

export type RiskFactor =
  | 'wandering'
  | 'scavenging'
  | 'wildlife'
  | 'chewing'
  | 'possession';

export interface TraitSegment {
  key:
    | InstinctSubtype
    | NeuroPattern
    | SocialPattern
    | HumanSocialPattern
    | AgilityPattern
    | TrainingCurrency;
  label: string;
  hue: string;
  weight: number;
  score: number;
}

export type IntelligenceScores = Record<IntelligenceDimension, number>;

/** Dimensions using hue + intensity encoding (not green-gray spectrum). */
export const TRAIT_TYPED_DIMENSIONS: IntelligenceDimension[] = [
  'inst',
  'dom',
  'prot',
  'neuro',
  'vocal',
  'soc_dog',
  'soc_human',
  'workload',
  'agil',
];

export const COGNITIVE_DIMENSIONS: IntelligenceDimension[] = [
  'iq',
  'adapt',
  'work',
  'ei',
  'si',
];

export function isTraitTypedDimension(key: IntelligenceDimension): boolean {
  return TRAIT_TYPED_DIMENSIONS.includes(key);
}

export function isSegmentedDimension(key: IntelligenceDimension): boolean {
  return (
    key === 'inst' ||
    key === 'neuro' ||
    key === 'soc_dog' ||
    key === 'soc_human' ||
    key === 'agil'
  );
}

/** Distinct hues for dominance, protectiveness/guarding, and neuroticism columns. */
export const DOM_HUE = '#5A9E54';
export const PROT_HUE = '#C85A48';
/** Coral-rose for neuroticism column and stress-pattern segments. */
export const NEURO_HUE = '#D96B78';
/** Orange for vocal / barking column. */
export const VOCAL_HUE = '#F0A84A';
/** Warm copper for dog-to-dog social friction column. */
export const SOCIAL_DOG_HUE = '#C47E4D';
/** Muted plum for human-social friction column. */
export const SOCIAL_HUMAN_HUE = '#8E6B9E';
/** Slate teal for daily workload & tasking requirement column. */
export const WORKLOAD_HUE = '#4D8B8B';
/** Emerald-cyan for agility, speed, and motor coordination column. */
export const AGIL_HUE = '#2EA07A';

export const AGILITY_PATTERN_META: {
  key: AgilityPattern;
  label: string;
  hue: string;
  description: string;
}[] = [
  {
    key: 'point_crouch',
    label: 'Point / crouch-freeze',
    hue: '#0D9488',
    description:
      'Sudden full-speed drop into a prone point or stalking crouch — sharp neuromuscular braking and stillness under high arousal (Brittany, Setters, Pointers, Border Collie).',
  },
  {
    key: 'nimble_acrobatic',
    label: 'Nimble / acrobatic',
    hue: '#3B82F6',
    description:
      'Tight turning radius, cat-footed balance, leaping, and rapid direction changes in dense cover or agility.',
  },
  {
    key: 'burst_sprint',
    label: 'Burst sprint',
    hue: '#D97706',
    description:
      'Explosive straight-line acceleration and high-velocity pursuit over open ground.',
  },
  {
    key: 'endurance_trot',
    label: 'Endurance trot',
    hue: '#6366F1',
    description:
      'Economical all-day ground-covering stride built for sustained mileage and rough terrain.',
  },
  {
    key: 'heavy_grounded',
    label: 'Heavy / grounded',
    hue: '#78716C',
    description:
      'Low-agility, heavier-boned, or compact structure built for steadiness, weight, or close-quarters grip rather than speed.',
  },
];

const agilityMetaByKey = new Map(AGILITY_PATTERN_META.map((m) => [m.key, m]));
const AGILITY_KEYS: AgilityPattern[] = AGILITY_PATTERN_META.map((m) => m.key);

export const TRAINING_CURRENCY_META: {
  key: TrainingCurrency;
  label: string;
  hue: string;
  description: string;
}[] = [
  {
    key: 'food',
    label: 'Food / bait',
    hue: '#16A34A',
    description:
      'High appetite for kibble or high-value treats — easy early luring, though drops off if over-fed or when scent/prey spikes.',
  },
  {
    key: 'access',
    label: 'Access / freedom',
    hue: '#0D9488',
    description:
      'Doors, gates, earned sniff breaks, and off-leash release — often out-competes treats when environmental arousal is high.',
  },
  {
    key: 'affection',
    label: 'Affection / praise',
    hue: '#E11D48',
    description:
      'Warm physical contact and calm social approval — high leverage, and means cold withdrawal or harsh tone hits harder.',
  },
  {
    key: 'play_retrieve',
    label: 'Play / retrieve',
    hue: '#2563EB',
    description:
      'Tug, ball, dummy retrieve, or chase games — turns high drive into an instant reward-and-reset loop.',
  },
  {
    key: 'job_task',
    label: 'Job / tasking',
    hue: '#4F46E5',
    description:
      'Carrying, herding, scenting, or structured problem-solving — the work itself is the primary dopamine hit.',
  },
  {
    key: 'space_relief',
    label: 'Space / relief',
    hue: '#64748B',
    description:
      'Backing off, giving distance, or ending a drill early — vital for guarded or independent dogs who find forced affection aversive.',
  },
];

const currencyMetaByKey = new Map(TRAINING_CURRENCY_META.map((m) => [m.key, m]));
const CURRENCY_KEYS: TrainingCurrency[] = TRAINING_CURRENCY_META.map((m) => m.key);

export const RISK_FACTOR_META: {
  key: RiskFactor;
  label: string;
  hue: string;
  description: string;
}[] = [
  {
    key: 'wandering',
    label: 'Wandering / escape',
    hue: '#D97706',
    description:
      'Fence-jumping, digging out, door-dashing, or disappearing on scent/trail if gates and recall are lax.',
  },
  {
    key: 'scavenging',
    label: 'Scavenging / poison',
    hue: '#8D5B4C',
    description:
      'Experimental eating of rubbish, beach carcasses, 1080/rodent baits, or socks/objects (foreign-body risk).',
  },
  {
    key: 'wildlife',
    label: 'Wildlife / stock chase',
    hue: '#DC2626',
    description:
      'Predatory chase or attack risk toward native birds, kiwi, penguins/seals, sheep, poultry, or neighbourhood cats.',
  },
  {
    key: 'chewing',
    label: 'Chewing / destruction',
    hue: '#9333EA',
    description:
      'Furniture, skirting-board, or yard destruction when under-tasked, bored, or left alone.',
  },
  {
    key: 'possession',
    label: 'Possession / guarding',
    hue: '#475569',
    description:
      'Guarding stolen items, high-value chews, food bowls, or resting spots.',
  },
];

export const RISK_KEYS: RiskFactor[] = RISK_FACTOR_META.map((m) => m.key);

export type RiskLevel = 'high' | 'moderate' | 'low';

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 7.0) return 'high';
  if (score >= 5.0) return 'moderate';
  return 'low';
}

export type WorkloadTier = 'high' | 'medium' | 'low';

export const WORKLOAD_TIER_META: {
  key: WorkloadTier;
  label: string;
  hue: string;
  description: string;
}[] = [
  {
    key: 'high',
    label: 'High maintenance (7.0+)',
    hue: '#B84A4A',
    description:
      'Demands daily structured jobs, mental tasking, and committed handler leadership — self-tasks destructively if under-worked.',
  },
  {
    key: 'medium',
    label: 'Medium maintenance (4.5–6.99)',
    hue: '#D99A45',
    description:
      'Needs consistent daily walks, clear boundaries, and moderate enrichment, with a reliable household off-switch.',
  },
  {
    key: 'low',
    label: 'Low maintenance (< 4.5)',
    hue: '#5EA87B',
    description:
      'Lower daily tasking demand and easier household settle — suited to owners trading top-end working drive for lower responsibility.',
  },
];

export function getWorkloadTier(score: number): WorkloadTier {
  if (score >= 7) return 'high';
  if (score >= 4.5) return 'medium';
  return 'low';
}

export const INSTINCT_SUBTYPE_META: {
  key: InstinctSubtype;
  label: string;
  hue: string;
  description: string;
}[] = [
  {
    key: 'herding_eye',
    label: 'Herding eye',
    hue: '#8BC45A',
    description:
      'Motion tracking, gather instinct, and eye-lock before movement (heeler nip — not protectiveness).',
  },
  {
    key: 'chase',
    label: 'Chase',
    hue: '#7A73C9',
    description: 'Sighthound-style visual chase trigger and prey pursuit (lunge after movement flash).',
  },
  {
    key: 'scent',
    label: 'Scent',
    hue: '#D99A45',
    description: 'Nose-led tracking, trailing, and scent fixation (recall fails on scent, not defiance).',
  },
  {
    key: 'guard',
    label: 'Guard',
    hue: '#C85A48',
    description: 'Bred-for guarding, patrol, and territorial assessment talent (distinct from stress vigilance).',
  },
  {
    key: 'retrieve',
    label: 'Retrieve',
    hue: '#4DB892',
    description: 'Soft mouth, fetch, and people-oriented working partnership.',
  },
  {
    key: 'hunt_dig',
    label: 'Hunt / dig',
    hue: '#E08855',
    description: 'Terrier-style earth work, vermin drive, and problem-solving hunt.',
  },
  {
    key: 'sled_endurance',
    label: 'Sled / endurance',
    hue: '#6AADE8',
    description: 'Spitz-type endurance, independence, and long-range drive.',
  },
  {
    key: 'companion',
    label: 'Companion',
    hue: '#E88AA8',
    description: 'People-focused companion drive rather than specialised field work.',
  },
];

export const NEURO_PATTERN_META: {
  key: NeuroPattern;
  label: string;
  hue: string;
  description: string;
}[] = [
  {
    key: 'separation',
    label: 'Separation stress',
    hue: '#E06658',
    description: 'Distress when left alone or separated from the handler (not handler-present velcro).',
  },
  {
    key: 'hyper_vigilant',
    label: 'Hyper-vigilant',
    hue: '#D99A45',
    description: 'Persistent threat scanning, anxious looping, and difficulty switching off.',
  },
  {
    key: 'handler_sensitive',
    label: 'Handler-sensitive',
    hue: '#5B9BD5',
    description:
      'Reads handler mood and tension; sigh and micro-signals track handler state; may shut down or spin up with handler energy.',
  },
  {
    key: 'anxious_attachment',
    label: 'Anxious attachment',
    hue: '#E88AA8',
    description:
      'Velcro bonding, demanding paw, gazing rituals, and small-dog handler indulgence — not the same as separation.',
  },
  {
    key: 'fixation_loop',
    label: 'Fixation loop',
    hue: '#7A73C9',
    description: 'Motion, stare, or scent lock — cannot break focus (stare-lock before lunge, yap-in-place).',
  },
  {
    key: 'frenetic_arousal',
    label: 'Frenetic arousal',
    hue: '#E08855',
    description:
      'Cannot settle; matches excited handler energy; demanding paw and helicopter tail at greetings.',
  },
  {
    key: 'frustration_reactive',
    label: 'Frustration reactive',
    hue: '#B8554D',
    description: 'Under-stimulated frustration → destruction, digging, or outbursts when outlets are denied.',
  },
  {
    key: 'barrier_frustration',
    label: 'Barrier frustration',
    hue: '#8C6BB1',
    description: 'Restraint stress on leash, fence, or threshold (leash/fence lunging when access blocked).',
  },
  {
    key: 'territorial_vigilance',
    label: 'Territorial vigilance',
    hue: '#4DB892',
    description: 'Home and perimeter patrol arousal; pack guarding during handler vulnerability (bathroom, sleep).',
  },
  {
    key: 'noise_reactive',
    label: 'Noise reactive',
    hue: '#C9B449',
    description: 'Startle and stress sensitivity to sounds and environmental noise.',
  },
  {
    key: 'fear_reactive',
    label: 'Fear reactive',
    hue: '#5A7D9A',
    description:
      'Caution, withdrawal, or defensive snappy patterns — whale eye, stiff freeze, weight back (often misread as guilt).',
  },
];

export interface NeuroPatternSignal {
  label: string;
  guideAnchor: string;
}

export const NEURO_PATTERN_SIGNALS: Record<NeuroPattern, NeuroPatternSignal[]> = {
  separation: [
    { label: 'Distress vocalising when left alone', guideAnchor: '#symptom-glossary' },
  ],
  hyper_vigilant: [
    { label: 'Persistent scanning and difficulty switching off', guideAnchor: '#symptom-glossary' },
  ],
  handler_sensitive: [
    { label: 'Sigh tracks handler mood — safe vs disappointed', guideAnchor: '#three-second-pause' },
    { label: 'Whale eye when handler looms or reaches', guideAnchor: '#symptom-glossary' },
    { label: 'Compulsive handler licking when insecure', guideAnchor: '#symptom-compulsive-lick-handler' },
  ],
  anxious_attachment: [
    { label: 'Demanding paw for attention', guideAnchor: '#symptom-glossary' },
    { label: 'Demand lean at thresholds vs trust lean at rest', guideAnchor: '#context-of-contact' },
    { label: 'Whale eye misread as sass or guilt', guideAnchor: '#common-pitfalls' },
    { label: 'Persistent licking of handler skin or clothing', guideAnchor: '#symptom-compulsive-lick-handler' },
    { label: 'Compulsive self-licking (paws, flank)', guideAnchor: '#symptom-compulsive-lick-self' },
  ],
  fixation_loop: [
    { label: 'Stiffening / freeze before lunge', guideAnchor: '#symptom-glossary' },
    { label: 'Locked stare at triggers', guideAnchor: '#dog-ready-stance' },
  ],
  frenetic_arousal: [
    { label: 'Demanding paw and nudging', guideAnchor: '#symptom-glossary' },
    { label: 'Helicopter tail at greetings', guideAnchor: '#home-return' },
  ],
  frustration_reactive: [
    { label: 'Destructive outbursts when outlets denied', guideAnchor: '#access' },
  ],
  barrier_frustration: [
    { label: 'Leash / fence lunging when access blocked', guideAnchor: '#leash' },
  ],
  territorial_vigilance: [
    { label: 'Pack guarding — bathroom follow, facing away', guideAnchor: '#pack-guarding' },
    { label: 'Perimeter patrol at boundaries', guideAnchor: '#front-door' },
  ],
  noise_reactive: [
    { label: 'Startle to sudden sounds', guideAnchor: '#symptom-glossary' },
  ],
  fear_reactive: [
    { label: 'Whale eye — whites visible, head turned', guideAnchor: '#symptom-glossary' },
    { label: 'Weight back / stiff posture', guideAnchor: '#three-second-pause' },
    { label: 'Tail tucked — read safety, not guilt', guideAnchor: '#symptom-glossary' },
  ],
};

export function getNeuroPatternSignals(pattern: NeuroPattern): NeuroPatternSignal[] {
  return NEURO_PATTERN_SIGNALS[pattern] ?? [];
}

export const SOCIAL_PATTERN_META: {
  key: SocialPattern;
  label: string;
  hue: string;
  description: string;
}[] = [
  {
    key: 'soft_tolerance',
    label: 'Overly tolerant / pushover',
    hue: '#5EA87B',
    description:
      'Yields space easily and absorbs pushy or rude greetings without pushing back — great for avoiding fights, but can be bullied or quietly shut down by boisterous dogs.',
  },
  {
    key: 'clumsy_exuberance',
    label: 'Clumsy exuberance',
    hue: '#E6A24C',
    description:
      'Boundary-blind greeting rush and bouncy physical crowding that can overwhelm sensitive or smaller dogs.',
  },
  {
    key: 'rough_play',
    label: 'Rough play / body-slam',
    hue: '#D97E4A',
    description:
      'Heavy wrestling, paw-slapping, and full-body checking — normal for bully/retriever types, abrasive to soft dogs.',
  },
  {
    key: 'shoulder_barging',
    label: 'Shoulder barging',
    hue: '#C96A5B',
    description:
      'Assertive or clumsy chest/shoulder bumping to claim space, doorways, or social advantage.',
  },
  {
    key: 'mounting_humping',
    label: 'Mounting / rank-testing',
    hue: '#9B6BB3',
    description:
      'Arousal or status mounting, T-positioning, and chin-over-shoulder rank checks that trigger fights if unchecked.',
  },
  {
    key: 'eye_lock_stare',
    label: 'Eye-lock intimidation',
    hue: '#5E7FA8',
    description:
      'Hard stare, freeze, or stalking eye-lock before approach — other dogs read this as an immediate threat.',
  },
  {
    key: 'herding_nip',
    label: 'Herding / heel nipping',
    hue: '#7FA85B',
    description:
      'Control-nipping flanks, heels, or necks when dogs run or scatter — movement management rather than malice.',
  },
  {
    key: 'resource_space_guard',
    label: 'Space / resource guard',
    hue: '#C95A5A',
    description:
      'Snapping or stiffening over toys, chews, handlers, or personal bubble when approached.',
  },
  {
    key: 'same_sex_friction',
    label: 'Same-sex / adult friction',
    hue: '#8F4D5A',
    description:
      'Selective or escalating intolerance toward unfamiliar adult dogs (often emerging around 12–18 months).',
  },
];

const socialMetaByKey = new Map(SOCIAL_PATTERN_META.map((m) => [m.key, m]));
const SOCIAL_KEYS: SocialPattern[] = SOCIAL_PATTERN_META.map((m) => m.key);

export const HUMAN_SOCIAL_PATTERN_META: {
  key: HumanSocialPattern;
  label: string;
  hue: string;
  description: string;
}[] = [
  {
    key: 'soft_handler_openness',
    label: 'Overly trusting / people-pleaser',
    hue: '#5EA87B',
    description:
      'Welcomes strangers and absorbs clumsy handling without snapping — easygoing with visitors, though can be overwhelmed by rough kids or harsh handler tone.',
  },
  {
    key: 'jumping_barging',
    label: 'Jumping / greeting barge',
    hue: '#E6A24C',
    description:
      'Over-excited leaping, chest-bumping, or mouthy greeting rush when visitors arrive.',
  },
  {
    key: 'demanding_attention',
    label: 'Demanding / pushy space',
    hue: '#D97E4A',
    description:
      'Demanding paw, leaning, vocal nagging, or crowding people for attention or access.',
  },
  {
    key: 'stranger_aloofness',
    label: 'Stranger suspicion',
    hue: '#6E7F9E',
    description:
      'Watchful, aloof, or wary around unfamiliar people — rejects forced patting or looming.',
  },
  {
    key: 'territorial_barrier',
    label: 'Door / gate guarding',
    hue: '#C95A5A',
    description:
      'Barking, blocking, or charging at visitors arriving at the front door, gate, or vehicle.',
  },
  {
    key: 'handling_sensitivity',
    label: 'Handling / touch snap risk',
    hue: '#9B6BB3',
    description:
      'Stiffening, whale eye, or defensive snap when hugged, loomed over, or handled awkwardly.',
  },
  {
    key: 'herding_crowd_control',
    label: 'Heel / child herding',
    hue: '#7FA85B',
    description:
      'Circling, body-blocking, or nipping running children and guests to control movement.',
  },
];

const humanSocialMetaByKey = new Map(HUMAN_SOCIAL_PATTERN_META.map((m) => [m.key, m]));
const HUMAN_SOCIAL_KEYS: HumanSocialPattern[] = HUMAN_SOCIAL_PATTERN_META.map((m) => m.key);

const instinctMetaByKey = new Map(INSTINCT_SUBTYPE_META.map((m) => [m.key, m]));
const neuroMetaByKey = new Map(NEURO_PATTERN_META.map((m) => [m.key, m]));

const MAX_SEGMENT_COUNT = 3;

export function capSegmentBlend<T extends string>(
  blend: Partial<Record<T, number>>,
  max = MAX_SEGMENT_COUNT
): Partial<Record<T, number>> {
  const entries = (Object.entries(blend) as [T, number][])
    .filter(([, w]) => w > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, max);
  if (entries.length === 0) return {} as Partial<Record<T, number>>;
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  return Object.fromEntries(entries.map(([k, w]) => [k, w / total])) as Partial<Record<T, number>>;
}

const CATEGORY_INSTINCT_SUBTYPE: Record<BreedCategory, InstinctSubtype> = {
  herding: 'herding_eye',
  sighthound: 'chase',
  scenthound: 'scent',
  guardian: 'guard',
  giant: 'guard',
  terrier: 'hunt_dig',
  spitz: 'sled_endurance',
  clingy: 'retrieve',
  small: 'companion',
};

/** Multi-segment instinct blends for breeds that span types. */
const INSTINCT_SEGMENT_OVERRIDES: Record<string, Partial<Record<InstinctSubtype, number>>> = {
  'Border Collie': { herding_eye: 0.85, chase: 0.15 },
  'Rough / Smooth Collie': { herding_eye: 0.8, chase: 0.2 },
  'Staffordshire Bull Terrier (Staffy)': { retrieve: 0.6, hunt_dig: 0.4 },
  'American Staffordshire Terrier': { retrieve: 0.6, hunt_dig: 0.4 },
  'Pit Bull type': { retrieve: 0.6, hunt_dig: 0.4 },
  'American Bulldog': { retrieve: 0.55, guard: 0.45 },
  'Rhodesian Ridgeback': { chase: 0.45, guard: 0.55 },
  Beagle: { scent: 0.85, companion: 0.15 },
  'Basset Hound': { scent: 0.9, companion: 0.1 },
  Dachshund: { hunt_dig: 0.7, scent: 0.3 },
  'Miniature Dachshund': { hunt_dig: 0.75, scent: 0.25 },
  Dalmatian: { retrieve: 0.5, chase: 0.5 },
  Boxer: { retrieve: 0.6, guard: 0.4 },
  'Bull Terrier': { retrieve: 0.55, hunt_dig: 0.45 },
  'German Wirehaired Pointer': { retrieve: 0.5, scent: 0.5 },
  Vizsla: { retrieve: 0.7, scent: 0.3 },
  Weimaraner: { retrieve: 0.65, chase: 0.35 },
  'Lagotto Romagnolo': { retrieve: 0.4, scent: 0.6 },
  'Nova Scotia Duck Tolling Retriever': { retrieve: 0.75, chase: 0.25 },
  'Field Golden Retriever': { retrieve: 0.7, scent: 0.3 },
  'Portuguese Water Dog': { retrieve: 0.6, scent: 0.4 },
  'Jack Russell Terrier': { hunt_dig: 0.85, chase: 0.15 },
  'Parson Russell Terrier': { hunt_dig: 0.85, chase: 0.15 },
  'Border Terrier': { hunt_dig: 0.8, herding_eye: 0.2 },
  'Airedale Terrier': { hunt_dig: 0.7, guard: 0.3 },
  'Standard Schnauzer': { hunt_dig: 0.6, guard: 0.4 },
  'Giant Schnauzer': { guard: 0.65, hunt_dig: 0.35 },
  'Miniature Schnauzer': { hunt_dig: 0.7, companion: 0.3 },
  'Belgian Malinois': { guard: 0.7, herding_eye: 0.3 },
  'German Shepherd': { guard: 0.75, herding_eye: 0.25 },
  'Doberman Pinscher': { guard: 0.8, retrieve: 0.2 },
  Doberman: { guard: 0.8, retrieve: 0.2 },
  'White Swiss Shepherd': { herding_eye: 0.55, guard: 0.45 },
  'Australian Cattle Dog': { herding_eye: 0.85, hunt_dig: 0.15 },
  'Australian Cattle Dog (Blue Heeler)': { herding_eye: 0.85, hunt_dig: 0.15 },
  Kelpie: { herding_eye: 0.9, hunt_dig: 0.1 },
  'NZ Huntaway': { herding_eye: 0.5, scent: 0.5 },
  'Shiba Inu': { sled_endurance: 0.5, guard: 0.5 },
  Basenji: { hunt_dig: 0.5, chase: 0.5 },
  'Cane Corso': { guard: 0.85, retrieve: 0.15 },
  Bullmastiff: { guard: 0.9, retrieve: 0.1 },
};

/** Multi-segment stress-pattern blends for breeds that span types (max 3 each). */
const NEURO_SEGMENT_OVERRIDES: Record<string, Partial<Record<NeuroPattern, number>>> = {
  // Herding
  'Border Collie': { fixation_loop: 0.4, anxious_attachment: 0.35, hyper_vigilant: 0.25 },
  'Rough / Smooth Collie': { fixation_loop: 0.35, anxious_attachment: 0.35, hyper_vigilant: 0.3 },
  Collie: { fixation_loop: 0.35, anxious_attachment: 0.35, hyper_vigilant: 0.3 },
  'Shetland Sheepdog (Sheltie)': { fixation_loop: 0.35, anxious_attachment: 0.35, hyper_vigilant: 0.3 },
  Kelpie: { fixation_loop: 0.4, barrier_frustration: 0.35, frustration_reactive: 0.25 },
  'Australian Cattle Dog': { fixation_loop: 0.35, barrier_frustration: 0.35, frustration_reactive: 0.3 },
  'Australian Cattle Dog (Blue Heeler)': {
    fixation_loop: 0.35,
    barrier_frustration: 0.35,
    frustration_reactive: 0.3,
  },
  'NZ Huntaway': { frenetic_arousal: 0.35, fixation_loop: 0.35, territorial_vigilance: 0.3 },
  'NZ Heading Dog': { fixation_loop: 0.4, hyper_vigilant: 0.35, anxious_attachment: 0.25 },
  'Australian Shepherd': { fixation_loop: 0.35, anxious_attachment: 0.35, hyper_vigilant: 0.3 },
  'Mini Australian Shepherd': { fixation_loop: 0.35, anxious_attachment: 0.35, hyper_vigilant: 0.3 },
  'Welsh Corgi (Pembroke / Cardigan)': { fixation_loop: 0.35, anxious_attachment: 0.35, hyper_vigilant: 0.3 },
  'Old English Sheepdog': { fixation_loop: 0.35, anxious_attachment: 0.35, handler_sensitive: 0.3 },
  'Belgian Shepherd (Groenendael / Tervuren)': {
    fixation_loop: 0.35,
    hyper_vigilant: 0.35,
    territorial_vigilance: 0.3,
  },
  // Guardians
  'German Shepherd': { territorial_vigilance: 0.35, hyper_vigilant: 0.35, barrier_frustration: 0.3 },
  'Belgian Malinois': { territorial_vigilance: 0.35, hyper_vigilant: 0.35, barrier_frustration: 0.3 },
  'Doberman Pinscher': { territorial_vigilance: 0.35, hyper_vigilant: 0.35, barrier_frustration: 0.3 },
  Doberman: { territorial_vigilance: 0.35, hyper_vigilant: 0.35, barrier_frustration: 0.3 },
  Rottweiler: { territorial_vigilance: 0.4, hyper_vigilant: 0.35, fear_reactive: 0.25 },
  Akita: { territorial_vigilance: 0.4, fear_reactive: 0.35, handler_sensitive: 0.25 },
  'Cane Corso': { territorial_vigilance: 0.4, hyper_vigilant: 0.35, handler_sensitive: 0.25 },
  Bullmastiff: { territorial_vigilance: 0.4, hyper_vigilant: 0.35, fear_reactive: 0.25 },
  'Rhodesian Ridgeback': { territorial_vigilance: 0.4, hyper_vigilant: 0.35, barrier_frustration: 0.25 },
  'Mastiff (English / Bull / Neapolitan)': {
    territorial_vigilance: 0.4,
    fear_reactive: 0.35,
    handler_sensitive: 0.25,
  },
  Boerboel: { territorial_vigilance: 0.4, hyper_vigilant: 0.35, fear_reactive: 0.25 },
  'Shar Pei': { territorial_vigilance: 0.35, fear_reactive: 0.35, handler_sensitive: 0.3 },
  'Chow Chow': { territorial_vigilance: 0.4, fear_reactive: 0.35, handler_sensitive: 0.25 },
  // Clingy / retriever types
  'Golden Retriever': { handler_sensitive: 0.5, separation: 0.35, anxious_attachment: 0.15 },
  'Show Golden Retriever': { handler_sensitive: 0.45, anxious_attachment: 0.3, separation: 0.25 },
  'Field Golden Retriever': { handler_sensitive: 0.5, frustration_reactive: 0.28, separation: 0.22 },
  'English Labrador Retriever': { separation: 0.4, anxious_attachment: 0.32, handler_sensitive: 0.28 },
  'American Labrador Retriever': { frenetic_arousal: 0.45, fixation_loop: 0.3, separation: 0.25 },
  'French Brittany': { handler_sensitive: 0.5, separation: 0.3, anxious_attachment: 0.2 },
  'American Brittany': { frenetic_arousal: 0.4, separation: 0.3, handler_sensitive: 0.3 },
  'Miniature Poodle': { separation: 0.35, anxious_attachment: 0.35, hyper_vigilant: 0.3 },
  'Toy Poodle': { separation: 0.35, anxious_attachment: 0.4, hyper_vigilant: 0.25 },
  'Standard Poodle': { handler_sensitive: 0.35, anxious_attachment: 0.35, separation: 0.3 },
  'Poodle (Standard)': { handler_sensitive: 0.35, anxious_attachment: 0.35, separation: 0.3 },
  Cavoodle: { separation: 0.35, anxious_attachment: 0.4, hyper_vigilant: 0.25 },
  'Cavoodle / Spoodle': { separation: 0.35, anxious_attachment: 0.4, hyper_vigilant: 0.25 },
  Boxer: { handler_sensitive: 0.35, separation: 0.35, frenetic_arousal: 0.3 },
  'Bulldog (British)': { separation: 0.35, anxious_attachment: 0.35, handler_sensitive: 0.3 },
  'French Bulldog': { anxious_attachment: 0.35, separation: 0.35, fear_reactive: 0.3 },
  // Terriers
  'Jack Russell Terrier': { frustration_reactive: 0.35, fixation_loop: 0.35, barrier_frustration: 0.3 },
  'Miniature Schnauzer': { frustration_reactive: 0.35, fixation_loop: 0.35, barrier_frustration: 0.3 },
  'Border Terrier': { frustration_reactive: 0.35, fixation_loop: 0.35, barrier_frustration: 0.3 },
  'Bull Terrier': { frustration_reactive: 0.4, fixation_loop: 0.35, frenetic_arousal: 0.25 },
  'Staffordshire Bull Terrier (Staffy)': {
    handler_sensitive: 0.35,
    anxious_attachment: 0.35,
    barrier_frustration: 0.3,
  },
  'American Staffordshire Terrier': {
    handler_sensitive: 0.35,
    anxious_attachment: 0.35,
    barrier_frustration: 0.3,
  },
  'Pit Bull type': { handler_sensitive: 0.35, anxious_attachment: 0.35, barrier_frustration: 0.3 },
  'West Highland White Terrier (Westie)': {
    frustration_reactive: 0.35,
    fixation_loop: 0.35,
    barrier_frustration: 0.3,
  },
  'Fox Terrier': { frustration_reactive: 0.35, fixation_loop: 0.35, barrier_frustration: 0.3 },
  'Airedale Terrier': { frustration_reactive: 0.35, fixation_loop: 0.35, barrier_frustration: 0.3 },
  Dachshund: { fixation_loop: 0.4, frustration_reactive: 0.35, separation: 0.25 },
  'Miniature Dachshund': { fixation_loop: 0.4, frustration_reactive: 0.35, separation: 0.25 },
  // Scenthounds
  Beagle: { fixation_loop: 0.4, frustration_reactive: 0.35, separation: 0.25 },
  'Basset Hound': { fixation_loop: 0.45, frustration_reactive: 0.35, separation: 0.2 },
  Bloodhound: { fixation_loop: 0.45, frustration_reactive: 0.35, separation: 0.2 },
  Coonhound: { fixation_loop: 0.4, frustration_reactive: 0.35, separation: 0.25 },
  'Foxhound (English / American)': { fixation_loop: 0.4, frustration_reactive: 0.35, separation: 0.25 },
  // Spitz
  'Siberian Husky': { frustration_reactive: 0.35, frenetic_arousal: 0.35, separation: 0.3 },
  'Alaskan Malamute': { frustration_reactive: 0.35, frenetic_arousal: 0.35, separation: 0.3 },
  Samoyed: { frustration_reactive: 0.35, frenetic_arousal: 0.3, separation: 0.35 },
  Keeshond: { frustration_reactive: 0.35, hyper_vigilant: 0.35, separation: 0.3 },
  'Shiba Inu': { territorial_vigilance: 0.35, fear_reactive: 0.35, handler_sensitive: 0.3 },
  // Sighthounds
  Whippet: { fear_reactive: 0.4, handler_sensitive: 0.35, noise_reactive: 0.25 },
  Greyhound: { fear_reactive: 0.4, handler_sensitive: 0.35, noise_reactive: 0.25 },
  // Giants
  'Bernese Mountain Dog': { handler_sensitive: 0.4, separation: 0.35, fear_reactive: 0.25 },
  'Great Dane': { fear_reactive: 0.35, handler_sensitive: 0.35, separation: 0.3 },
  'Anatolian Shepherd / Maremma': { fear_reactive: 0.35, territorial_vigilance: 0.35, handler_sensitive: 0.3 },
  'Great Pyrenees (Pyrenean Mountain Dog)': {
    fear_reactive: 0.35,
    territorial_vigilance: 0.35,
    handler_sensitive: 0.3,
  },
  Newfoundland: { handler_sensitive: 0.4, separation: 0.35, fear_reactive: 0.25 },
  'St Bernard': { handler_sensitive: 0.4, separation: 0.35, fear_reactive: 0.25 },
  // Small breeds
  Chihuahua: { anxious_attachment: 0.4, fear_reactive: 0.35, separation: 0.25 },
  'Yorkshire Terrier': { anxious_attachment: 0.4, fear_reactive: 0.35, separation: 0.25 },
  Pomeranian: { anxious_attachment: 0.4, fear_reactive: 0.35, separation: 0.25 },
  Maltese: { anxious_attachment: 0.4, fear_reactive: 0.35, separation: 0.25 },
  Papillon: { anxious_attachment: 0.35, fear_reactive: 0.35, separation: 0.3 },
  'Bichon Frise': { anxious_attachment: 0.35, separation: 0.35, handler_sensitive: 0.3 },
  'Shih Tzu': { anxious_attachment: 0.4, fear_reactive: 0.35, separation: 0.25 },
  'Maltese Shih Tzu cross': { anxious_attachment: 0.4, fear_reactive: 0.35, separation: 0.25 },
  Pug: { anxious_attachment: 0.35, separation: 0.35, fear_reactive: 0.3 },
  'Boston Terrier': { anxious_attachment: 0.35, separation: 0.35, frenetic_arousal: 0.3 },
  'Cavalier King Charles Spaniel': {
    handler_sensitive: 0.35,
    anxious_attachment: 0.35,
    separation: 0.3,
  },
  // Spaniels / pointers
  'Cocker Spaniel': { handler_sensitive: 0.4, separation: 0.35, anxious_attachment: 0.25 },
  'German Shorthaired Pointer': {
    fixation_loop: 0.35,
    frustration_reactive: 0.35,
    frenetic_arousal: 0.3,
  },
};

function resolveNeuroBaseBlend(
  breedName: string,
  category: BreedCategory
): Partial<Record<NeuroPattern, number>> {
  const lookupNames = [breedName, BREED_TO_COREN[breedName]].filter(Boolean) as string[];
  for (const name of lookupNames) {
    const override = NEURO_SEGMENT_OVERRIDES[name];
    if (override) return { ...override };
  }
  return { ...CATEGORY_NEURO_BLEND[category] };
}

export function getResolvedNeuroBlend(
  breedName: string,
  category: BreedCategory
): Partial<Record<NeuroPattern, number>> {
  return resolveNeuroBlend(breedName, resolveNeuroBaseBlend(breedName, category));
}

/** Coren reference rows — six cognitive dimensions only; behavioural scores are derived. */
type CorenScores = Pick<IntelligenceScores, 'iq' | 'inst' | 'adapt' | 'work' | 'ei' | 'si'>;

export interface BreedNzdPrice {
  low: number;
  high: number;
  mid: number;
  note: string;
}

export interface DogIntelligenceProfile {
  breed: string;
  displayBreed: string;
  slug: string;
  breedKeys: string[];
  rank: number;
  sizeClass: SizeClass;
  hypoallergenic: boolean;
  coatColors: CoatColor[];
  coatColorNote: string;
  priceNzd: BreedNzdPrice;
  scores: IntelligenceScores;
  instinctScores: Record<InstinctSubtype, number>;
  neuroScores: Record<NeuroPattern, number>;
  socialScores: Record<SocialPattern, number>;
  humanSocialScores: Record<HumanSocialPattern, number>;
  agilityScores: Record<AgilityPattern, number>;
  currencyScores: Record<TrainingCurrency, number>;
  riskScores: Record<RiskFactor, number>;
  instinctSegments: TraitSegment[];
  neuroSegments: TraitSegment[];
  socialSegments: TraitSegment[];
  humanSocialSegments: TraitSegment[];
  agilitySegments: TraitSegment[];
  currencySegments: TraitSegment[];
  currencyTip: string;
  source: 'coren' | 'estimated';
  provenance: {
    iq: 'coren-based' | 'estimate';
    behavioural: 'derived' | 'override';
  };
}

export function toBreedSlug(breedName: string): string {
  return breedName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Breeds widely recognised for low-shedding, hair-type, or single-coat profiles
 * suited to allergy-sensitive households (no dog is 100% allergen-free).
 */
export const HYPOALLERGENIC_BREEDS: ReadonlySet<string> = new Set([
  'Poodle (Standard)',
  'Standard Poodle',
  'Miniature Poodle',
  'Toy Poodle',
  'Portuguese Water Dog',
  'Irish Water Spaniel',
  'Spanish Water Dog',
  'Lagotto Romagnolo',
  'Bichon Frise',
  'Maltese',
  'Havanese',
  'Coton de Tulear',
  'Shih Tzu',
  'Lhasa Apso',
  'Yorkshire Terrier',
  'Silky Terrier',
  'Chinese Crested',
  'Affenpinscher',
  'Brussels Griffon',
  'Miniature Schnauzer',
  'Standard Schnauzer',
  'Giant Schnauzer',
  'Soft-Coated Wheaten Terrier',
  'Kerry Blue Terrier',
  'Bedlington Terrier',
  'Airedale Terrier',
  'Black Russian Terrier',
  'Puli',
  'Komondor',
  'Afghan Hound',
  'Basenji',
  'Italian Greyhound',
  'Maltese Shih Tzu cross',
  'Schnoodle',
]);

export function isBreedHypoallergenic(breedName: string): boolean {
  return HYPOALLERGENIC_BREEDS.has(breedName);
}

export const INTELLIGENCE_DIMENSIONS: {
  key: IntelligenceDimension;
  label: string;
  shortLabel: string;
  color: string;
  description: string;
}[] = [
  {
    key: 'iq',
    label: 'Overall IQ',
    shortLabel: 'IQ',
    color: '#6AADE8',
    description:
      'Composite obedience/working intelligence — how quickly the breed typically learns commands and performs in structured training. Top-tier breeds are ranked from Stanley Coren\'s research.',
  },
  {
    key: 'work',
    label: 'Working & obedience',
    shortLabel: 'Work',
    color: '#D99A45',
    description:
      'Responsiveness to handler direction during structured training — repetition learning, command reliability, and willingness to work cooperatively with a person.',
  },
  {
    key: 'adapt',
    label: 'Self-learning',
    shortLabel: 'Learn',
    color: '#4DB892',
    description:
      'Independent learning and problem-solving without step-by-step instruction — figuring out puzzles, reading new situations, and generalising lessons on their own (distinct from command obedience IQ).',
  },
  {
    key: 'ei',
    label: 'Emotional intelligence',
    shortLabel: 'Emot',
    color: '#E88AA8',
    description:
      'Social and emotional attunement to people — reading household mood, bonding intensity, and sensitivity to human emotion. Not the same as anxiety or neuroticism alone.',
  },
  {
    key: 'si',
    label: 'Spatial',
    shortLabel: 'Spat',
    color: '#7A73C9',
    description:
      'Awareness of surroundings, distances, and object positions — navigation, visual memory, and spatial problem-solving in the environment.',
  },
  {
    key: 'agil',
    label: 'Agility & coordination',
    shortLabel: 'Agil',
    color: AGIL_HUE,
    description:
      'Physical speed, proprioceptive coordination, and controlled-movement poise (10 = lightning-fast, nimble, or prone-pointing precision; 1 = heavy-boned, low-agility structure). Hover cells to inspect movement styles.',
  },
  {
    key: 'inst',
    label: 'Instinct intensity',
    shortLabel: 'Instinct',
    color: '#8BC45A',
    description:
      'Strength of innate drive for the work the breed was developed for — bar colour shows instinct type (herding eye, chase, scent, guard, etc.); vividness shows intensity (1–10). Not the same as protectiveness.',
  },
  {
    key: 'workload',
    label: 'Daily workload',
    shortLabel: 'Workload',
    color: WORKLOAD_HUE,
    description:
      'Daily tasking, exercise, and handler responsibility required (10 = high-maintenance working engine needing daily jobs; 1 = low-maintenance companion with an easy off-switch).',
  },
  {
    key: 'dom',
    label: 'Dominance',
    shortLabel: 'Dom',
    color: DOM_HUE,
    description:
      'Tendency toward assertive or rank-seeking behaviour with people and other dogs — pushiness, guarding position, and challenging boundaries. Bar vividness shows strength; not a good/bad scale.',
  },
  {
    key: 'prot',
    label: 'Protectiveness',
    shortLabel: 'Prot',
    color: PROT_HUE,
    description:
      'Drive to guard household, territory, or family — alertness to strangers and vigilance. Bar vividness shows strength. Distinct from guard instinct talent in the Instinct column.',
  },
  {
    key: 'soc_dog',
    label: 'Social friction (dogs)',
    shortLabel: 'Dog soc',
    color: SOCIAL_DOG_HUE,
    description:
      'Propensity for dog-to-dog antisocial or friction behaviours (10 = high dominance, rough play, barging, mounting, eye-lock, or nipping; 1 = soft, high tolerance such as Show Golden Retriever).',
  },
  {
    key: 'soc_human',
    label: 'Social friction (humans)',
    shortLabel: 'Hum soc',
    color: SOCIAL_HUMAN_HUE,
    description:
      'Propensity for human-directed social friction (10 = stranger suspicion, door guarding, handling sensitivity, or heavy jumping/herding; 1 = warm, easygoing tolerance with visitors).',
  },
  {
    key: 'neuro',
    label: 'Potential neuroticism',
    shortLabel: 'Neur',
    color: NEURO_HUE,
    description:
      'Estimated baseline propensity for stress-looping — red bar segments show which patterns tend to express (separation, hyper-vigilance, handler-sensitivity, etc.); vividness shows strength. Handler-attuned breeds may present higher anxiety than the baseline when structure or warmth is inconsistent. Not a label for any individual dog.',
  },
  {
    key: 'vocal',
    label: 'Vocal / barking',
    shortLabel: 'Vocal',
    color: VOCAL_HUE,
    description:
      'Typical vocal output — alert barking, baying, yapping, or habitual noise. Bar vividness shows how vocal the breed type tends to be; upbringing and structure strongly shape expression.',
  },
];

export const INTELLIGENCE_DIMENSION_KEYS = INTELLIGENCE_DIMENSIONS.map((d) => d.key);

export const DIMENSION_ICONS: Record<IntelligenceDimension, string> = {
  iq: '🧠',
  work: '⚡',
  adapt: '🧩',
  ei: '💛',
  si: '🧭',
  agil: '💨',
  inst: '🎯',
  workload: '🏋️',
  dom: '👑',
  prot: '🛡️',
  soc_dog: '🐕',
  soc_human: '🧑',
  neuro: '🌀',
  vocal: '🗣️',
};

/** Named crosses excluded from the main rankings table — use the mix explorer instead. */
export const NAMED_CROSS_BREEDS = new Set([
  'Labradoodle / Groodle',
  'Cavoodle / Spoodle',
  'Cockapoo',
  'Schnoodle',
  'Bernedoodle',
  'Retrodoodle / Sheepadoodle',
  'Border Collie x Huntaway',
  'Pig Dog (NZ hunting cross)',
  'Spaniel-cross working dog',
  'Beagle-cross',
  'Maltese Shih Tzu cross',
  'Chihuahua cross',
  'Pomsky',
  'Lurcher',
]);

/** Parent breed names used to average intelligence proxies for named crosses. */
export const NAMED_CROSS_PARENTS: Record<string, string[]> = {
  'Labradoodle / Groodle': ['English Labrador Retriever', 'Poodle (Standard)'],
  'Cavoodle / Spoodle': ['Cavalier King Charles Spaniel', 'Miniature Poodle'],
  'Cockapoo': ['Show Cocker Spaniel', 'Miniature Poodle'],
  'Schnoodle': ['Miniature Schnauzer', 'Miniature Poodle'],
  'Bernedoodle': ['Bernese Mountain Dog', 'Poodle (Standard)'],
  'Retrodoodle / Sheepadoodle': ['Old English Sheepdog', 'Poodle (Standard)'],
  'Border Collie x Huntaway': ['Working Border Collie', 'NZ Huntaway'],
  'Pig Dog (NZ hunting cross)': ['Staffordshire Bull Terrier (Staffy)', 'Greyhound'],
  'Spaniel-cross working dog': ['Working Springer Spaniel', 'Working Border Collie'],
  'Beagle-cross': ['Beagle', 'Staffordshire Bull Terrier (Staffy)'],
  'Maltese Shih Tzu cross': ['Maltese', 'Shih Tzu'],
  'Chihuahua cross': ['Chihuahua', 'Jack Russell Terrier'],
  'Pomsky': ['Pomeranian', 'Siberian Husky'],
  'Lurcher': ['Greyhound', 'Working Border Collie'],
};

export function isNamedCrossBreed(name: string): boolean {
  return NAMED_CROSS_BREEDS.has(name);
}

export function getNamedCrossParents(name: string): string[] | undefined {
  return NAMED_CROSS_PARENTS[name];
}
type RawCoren = CorenScores & { breed: string; rank: number };

const COREN_TOP_50: RawCoren[] = [
  { rank: 1, breed: 'Border Collie', iq: 9.8, inst: 9.5, adapt: 9.8, work: 9.9, ei: 8.2, si: 9.5 },
  { rank: 2, breed: 'Poodle', iq: 9.6, inst: 8.5, adapt: 9.5, work: 9.7, ei: 8.8, si: 8.0 },
  { rank: 3, breed: 'German Shepherd', iq: 9.4, inst: 9.2, adapt: 9.2, work: 9.5, ei: 9.0, si: 8.8 },
  { rank: 4, breed: 'Golden Retriever', iq: 9.2, inst: 9.0, adapt: 8.6, work: 9.2, ei: 9.5, si: 7.8 },
  { rank: 5, breed: 'Doberman Pinscher', iq: 9.0, inst: 8.8, adapt: 8.8, work: 9.1, ei: 8.5, si: 8.6 },
  { rank: 6, breed: 'Shetland Sheepdog', iq: 8.9, inst: 9.2, adapt: 8.5, work: 9.0, ei: 8.0, si: 9.0 },
  { rank: 7, breed: 'Labrador Retriever', iq: 8.8, inst: 9.0, adapt: 8.4, work: 8.9, ei: 9.4, si: 7.6 },
  { rank: 8, breed: 'Papillon', iq: 8.7, inst: 7.5, adapt: 8.3, work: 8.8, ei: 7.5, si: 8.0 },
  { rank: 9, breed: 'Rottweiler', iq: 8.6, inst: 8.8, adapt: 8.5, work: 8.7, ei: 7.8, si: 8.2 },
  { rank: 10, breed: 'Australian Cattle Dog', iq: 8.5, inst: 9.3, adapt: 8.6, work: 8.6, ei: 7.2, si: 9.2 },
  { rank: 11, breed: 'Pembroke Welsh Corgi', iq: 8.4, inst: 8.8, adapt: 8.0, work: 8.5, ei: 8.0, si: 8.8 },
  { rank: 12, breed: 'Miniature Schnauzer', iq: 8.3, inst: 8.0, adapt: 8.2, work: 8.4, ei: 7.6, si: 7.5 },
  { rank: 13, breed: 'English Springer Spaniel', iq: 8.2, inst: 8.8, adapt: 7.8, work: 8.3, ei: 8.5, si: 7.8 },
  { rank: 14, breed: 'Belgian Tervuren', iq: 8.1, inst: 9.0, adapt: 8.4, work: 8.2, ei: 7.8, si: 9.0 },
  { rank: 15, breed: 'Schipperke', iq: 8.0, inst: 7.8, adapt: 7.9, work: 8.1, ei: 7.0, si: 8.0 },
  { rank: 16, breed: 'Belgian Sheepdog', iq: 7.9, inst: 8.8, adapt: 8.0, work: 8.0, ei: 7.6, si: 8.8 },
  { rank: 17, breed: 'Collie', iq: 7.9, inst: 8.5, adapt: 7.7, work: 7.9, ei: 8.5, si: 8.2 },
  { rank: 18, breed: 'Keeshond', iq: 7.8, inst: 7.5, adapt: 7.4, work: 7.8, ei: 8.6, si: 7.2 },
  { rank: 19, breed: 'German Shorthaired Pointer', iq: 7.7, inst: 9.2, adapt: 7.8, work: 7.7, ei: 7.5, si: 8.5 },
  { rank: 20, breed: 'Flat-Coated Retriever', iq: 7.7, inst: 8.5, adapt: 7.5, work: 7.7, ei: 8.4, si: 7.4 },
  { rank: 21, breed: 'English Cocker Spaniel', iq: 7.6, inst: 8.5, adapt: 7.3, work: 7.6, ei: 8.7, si: 7.0 },
  { rank: 22, breed: 'Standard Schnauzer', iq: 7.6, inst: 7.8, adapt: 7.7, work: 7.6, ei: 7.2, si: 7.6 },
  { rank: 23, breed: 'Brittany Spaniel', iq: 7.5, inst: 8.8, adapt: 7.5, work: 7.5, ei: 7.8, si: 8.0 },
  { rank: 24, breed: 'Cocker Spaniel', iq: 7.4, inst: 8.2, adapt: 7.0, work: 7.4, ei: 9.0, si: 6.8 },
  { rank: 25, breed: 'Weimaraner', iq: 7.4, inst: 9.0, adapt: 7.6, work: 7.4, ei: 7.5, si: 8.2 },
  { rank: 26, breed: 'Belgian Malinois', iq: 7.3, inst: 9.2, adapt: 8.2, work: 7.3, ei: 7.0, si: 9.0 },
  { rank: 27, breed: 'Bernese Mountain Dog', iq: 7.2, inst: 8.0, adapt: 6.8, work: 7.2, ei: 9.0, si: 7.0 },
  { rank: 28, breed: 'Pomeranian', iq: 7.1, inst: 7.0, adapt: 6.8, work: 7.1, ei: 8.0, si: 6.5 },
  { rank: 29, breed: 'Irish Water Spaniel', iq: 7.1, inst: 8.5, adapt: 7.2, work: 7.1, ei: 7.5, si: 7.5 },
  { rank: 30, breed: 'Vizsla', iq: 7.0, inst: 9.0, adapt: 7.0, work: 7.0, ei: 8.8, si: 7.8 },
  { rank: 31, breed: 'Cardigan Welsh Corgi', iq: 7.0, inst: 8.5, adapt: 7.2, work: 7.0, ei: 7.8, si: 8.5 },
  { rank: 32, breed: 'Chesapeake Bay Retriever', iq: 6.9, inst: 8.8, adapt: 7.0, work: 6.9, ei: 7.5, si: 7.5 },
  { rank: 33, breed: 'Yorkshire Terrier', iq: 6.8, inst: 7.2, adapt: 6.9, work: 6.8, ei: 7.8, si: 6.4 },
  { rank: 34, breed: 'Giant Schnauzer', iq: 6.8, inst: 8.2, adapt: 7.5, work: 6.8, ei: 7.2, si: 7.8 },
  { rank: 35, breed: 'Portuguese Water Dog', iq: 6.7, inst: 8.5, adapt: 7.0, work: 6.7, ei: 8.0, si: 7.5 },
  { rank: 36, breed: 'Airedale Terrier', iq: 6.7, inst: 8.0, adapt: 7.2, work: 6.7, ei: 7.2, si: 7.2 },
  { rank: 37, breed: 'Bouvier des Flandres', iq: 6.6, inst: 8.8, adapt: 7.4, work: 6.6, ei: 7.0, si: 8.5 },
  { rank: 38, breed: 'Border Terrier', iq: 6.5, inst: 8.0, adapt: 7.0, work: 6.5, ei: 7.5, si: 7.0 },
  { rank: 39, breed: 'Siberian Husky', iq: 6.4, inst: 8.5, adapt: 7.5, work: 6.4, ei: 8.2, si: 8.8 },
  { rank: 40, breed: 'Australian Shepherd', iq: 6.4, inst: 9.0, adapt: 8.0, work: 6.4, ei: 8.0, si: 9.0 },
  { rank: 41, breed: 'Irish Setter', iq: 6.3, inst: 8.5, adapt: 6.2, work: 6.3, ei: 8.5, si: 6.8 },
  { rank: 42, breed: 'Boxer', iq: 6.2, inst: 7.8, adapt: 6.5, work: 6.2, ei: 8.8, si: 6.5 },
  { rank: 43, breed: 'Great Dane', iq: 6.1, inst: 7.5, adapt: 6.0, work: 6.1, ei: 8.5, si: 6.5 },
  { rank: 44, breed: 'Samoyed', iq: 6.0, inst: 7.8, adapt: 6.5, work: 6.0, ei: 8.5, si: 7.0 },
  { rank: 45, breed: 'Dalmatian', iq: 5.9, inst: 7.5, adapt: 6.8, work: 5.9, ei: 7.0, si: 7.2 },
  { rank: 46, breed: 'Jack Russell Terrier', iq: 5.8, inst: 8.5, adapt: 7.8, work: 5.8, ei: 7.2, si: 7.8 },
  { rank: 47, breed: 'Beagle', iq: 5.6, inst: 9.2, adapt: 7.5, work: 5.6, ei: 7.8, si: 7.5 },
  { rank: 48, breed: 'Bloodhound', iq: 5.5, inst: 9.8, adapt: 6.5, work: 5.5, ei: 7.5, si: 8.8 },
  { rank: 49, breed: 'Bulldog', iq: 5.0, inst: 6.5, adapt: 4.8, work: 5.0, ei: 7.5, si: 5.0 },
  { rank: 50, breed: 'Afghan Hound', iq: 4.5, inst: 9.0, adapt: 5.0, work: 4.5, ei: 6.5, si: 5.5 },
];

const corenByName = new Map(COREN_TOP_50.map((entry) => [entry.breed, entry]));

/** breeds.ts name → Coren canonical breed name */
const BREED_TO_COREN: Record<string, string> = {
  'Show Golden Retriever': 'Golden Retriever',
  'English Labrador Retriever': 'Labrador Retriever',
  'American Labrador Retriever': 'Labrador Retriever',
  'French Brittany': 'Brittany Spaniel',
  'American Brittany': 'Brittany Spaniel',
  Doberman: 'Doberman Pinscher',
  'Springer Spaniel': 'English Springer Spaniel',
  'Show Springer Spaniel': 'English Springer Spaniel',
  'Working Springer Spaniel': 'English Springer Spaniel',
  'Cocker Spaniel': 'English Cocker Spaniel',
  'Show Cocker Spaniel': 'English Cocker Spaniel',
  'Working Cocker Spaniel': 'English Cocker Spaniel',
  'Show Border Collie': 'Border Collie',
  'Working Border Collie': 'Border Collie',
  'Show Australian Shepherd': 'Australian Shepherd',
  'Working Australian Shepherd': 'Australian Shepherd',
  'Show-Line German Shepherd': 'German Shepherd',
  'Working-Line German Shepherd': 'German Shepherd',
  'English Pointer': 'Pointer',
  'German Shorthaired Pointer': 'German Shorthaired Pointer',
  'Pointer (English / GSP)': 'German Shorthaired Pointer',
  'Poodle (Standard)': 'Poodle',
  'Bulldog (British)': 'Bulldog',
  'Australian Cattle Dog (Blue Heeler)': 'Australian Cattle Dog',
  'Shetland Sheepdog (Sheltie)': 'Shetland Sheepdog',
  'Rough / Smooth Collie': 'Collie',
  'Belgian Shepherd (Groenendael)': 'Belgian Sheepdog',
  'Belgian Tervuren': 'Belgian Tervuren',
  'Belgian Shepherd (Groenendael / Tervuren)': 'Belgian Tervuren',
};

/** Post-alias score deltas applied on top of Coren or averaged profiles */
const BREED_SCORE_DELTAS: Record<string, Partial<IntelligenceScores>> = {
  'Show Golden Retriever': { iq: -0.3 },
  'English Labrador Retriever': { iq: -0.2, work: -0.2 },
  'American Labrador Retriever': { iq: 0.2, inst: 0.4, adapt: 0.3, work: 0.4, si: 0.3, ei: -0.6 },
  'French Brittany': { iq: -0.1, work: 0.1, ei: 0.3 },
  'American Brittany': { inst: 0.3, adapt: 0.2, work: 0.2, vocal: 0.6 },
  'Show Cocker Spaniel': { iq: -0.4, work: -0.4, inst: -0.6 },
  'Working Cocker Spaniel': { iq: 0.3, work: 0.6, inst: 0.8, adapt: 0.4 },
  'Show Springer Spaniel': { iq: -0.3, work: -0.3, inst: -0.5 },
  'Working Springer Spaniel': { iq: 0.2, work: 0.5, inst: 0.7, adapt: 0.3 },
  'Show Border Collie': { iq: -0.4, work: -0.5, inst: -0.6 },
  'Working Border Collie': { iq: 0.1, work: 0.2, inst: 0.4 },
  'Show Australian Shepherd': { iq: -0.2, work: -0.3, inst: -0.4 },
  'Working Australian Shepherd': { iq: 0.3, work: 0.5, inst: 0.6, adapt: 0.3 },
  'Show-Line German Shepherd': { iq: -0.4, work: -0.4, inst: -0.5 },
  'Working-Line German Shepherd': { iq: 0.2, work: 0.4, inst: 0.5, adapt: 0.3 },
  'Miniature Poodle': { iq: -0.1, work: -0.1 },
  'Toy Poodle': { iq: -0.2, work: -0.2, si: -0.3 },
  'Wirehaired Vizsla': { adapt: -0.2 },
  'Parson Russell Terrier': { work: 0.2 },
  'Mini Australian Shepherd': { iq: -0.3, work: -0.4, si: -0.2 },
  'Miniature Dachshund': { si: -0.3 },
};

const CATEGORY_DEFAULTS: Record<BreedCategory, IntelligenceScores> = {
  herding: { iq: 7.0, inst: 8.8, adapt: 7.5, work: 7.2, ei: 7.5, si: 8.5, dom: 6.0, prot: 5.0, neuro: 6.8, vocal: 5.0, soc_dog: 5.8, soc_human: 5.2, workload: 8.2, agil: 8.6 },
  clingy: { iq: 6.8, inst: 8.0, adapt: 7.0, work: 7.0, ei: 8.5, si: 7.0, dom: 4.5, prot: 4.5, neuro: 5.0, vocal: 4.0, soc_dog: 3.4, soc_human: 2.8, workload: 5.6, agil: 7.0 },
  sighthound: { iq: 5.0, inst: 9.0, adapt: 5.2, work: 4.6, ei: 6.8, si: 5.8, dom: 3.5, prot: 3.0, neuro: 5.0, vocal: 3.0, soc_dog: 4.2, soc_human: 3.6, workload: 4.4, agil: 9.1 },
  spitz: { iq: 5.8, inst: 7.8, adapt: 6.5, work: 5.5, ei: 8.0, si: 7.8, dom: 5.5, prot: 5.0, neuro: 5.0, vocal: 8.5, soc_dog: 6.8, soc_human: 5.4, workload: 7.4, agil: 7.3 },
  terrier: { iq: 6.0, inst: 8.2, adapt: 7.0, work: 5.8, ei: 7.2, si: 7.0, dom: 6.5, prot: 4.5, neuro: 6.8, vocal: 7.0, soc_dog: 6.6, soc_human: 4.8, workload: 6.6, agil: 7.6 },
  scenthound: { iq: 5.4, inst: 9.0, adapt: 6.8, work: 5.2, ei: 7.5, si: 7.2, dom: 4.0, prot: 3.5, neuro: 3.0, vocal: 8.0, soc_dog: 3.2, soc_human: 2.6, workload: 5.4, agil: 6.2 },
  guardian: { iq: 7.2, inst: 8.5, adapt: 7.8, work: 7.4, ei: 7.5, si: 8.0, dom: 7.5, prot: 9.0, neuro: 5.0, vocal: 6.5, soc_dog: 7.6, soc_human: 7.2, workload: 7.8, agil: 5.0 },
  giant: { iq: 5.8, inst: 7.5, adapt: 5.5, work: 5.5, ei: 8.5, si: 6.5, dom: 7.0, prot: 8.5, neuro: 3.5, vocal: 4.5, soc_dog: 4.8, soc_human: 4.2, workload: 4.6, agil: 3.2 },
  small: { iq: 6.2, inst: 6.8, adapt: 6.5, work: 6.0, ei: 7.8, si: 6.2, dom: 5.5, prot: 3.5, neuro: 6.8, vocal: 7.5, soc_dog: 4.9, soc_human: 4.6, workload: 3.4, agil: 6.0 },
};

/** Known estimates for breeds outside Coren top 50 (tier 2 hints). */
const TIER2_OVERRIDES: Record<string, Partial<IntelligenceScores>> = {
  'Staffordshire Bull Terrier (Staffy)': { iq: 6.2, inst: 7.5, adapt: 6.5, work: 6.0, ei: 8.8, si: 6.5 },
  'American Staffordshire Terrier': { iq: 6.3, inst: 7.6, adapt: 6.6, work: 6.1, ei: 8.7, si: 6.6 },
  'Pit Bull type': { iq: 6.1, inst: 7.4, adapt: 6.4, work: 5.9, ei: 8.6, si: 6.4 },
  'American Bulldog': { iq: 5.8, inst: 7.2, adapt: 6.0, work: 5.7, ei: 8.2, si: 6.2 },
  Kelpie: { iq: 8.3, inst: 9.2, adapt: 8.2, work: 8.2, ei: 7.0, si: 9.0 },
  'NZ Huntaway': { iq: 7.4, inst: 9.0, adapt: 7.4, work: 8.0, ei: 7.5, si: 8.5 },
  'Smithfield (Smithfield Collie)': { iq: 7.9, inst: 9.0, adapt: 7.8, work: 8.1, ei: 7.6, si: 8.8 },
  'Australian Stumpy Tail Cattle Dog': { iq: 8.1, inst: 9.1, adapt: 7.8, work: 8.0, ei: 7.0, si: 8.7 },
  'Spanish Water Dog': { iq: 7.6, inst: 8.5, adapt: 7.5, work: 7.6, ei: 8.1, si: 7.6 },
  'Welsh Springer Spaniel': { iq: 7.0, inst: 8.2, adapt: 6.9, work: 7.0, ei: 8.4, si: 7.1 },
  'Australian Terrier': { iq: 6.6, inst: 8.2, adapt: 7.0, work: 6.4, ei: 7.5, si: 7.2 },
  'Tenterfield Terrier': { iq: 6.8, inst: 8.3, adapt: 7.2, work: 6.7, ei: 7.6, si: 7.4 },
  'Miniature Fox Terrier': { iq: 6.9, inst: 8.4, adapt: 7.2, work: 6.8, ei: 7.6, si: 7.4 },
  'NZ Heading Dog': { iq: 8.6, inst: 9.3, adapt: 8.5, work: 8.4, ei: 7.8, si: 9.2 },
  Koolie: { iq: 8.2, inst: 9.1, adapt: 8.0, work: 8.0, ei: 7.2, si: 9.0 },
  Greyhound: { iq: 4.8, inst: 9.2, adapt: 5.0, work: 4.4, ei: 6.5, si: 5.5 },
  Whippet: { iq: 5.2, inst: 9.0, adapt: 5.5, work: 4.8, ei: 6.8, si: 5.8 },
  'French Bulldog': { iq: 4.8, inst: 6.0, adapt: 5.0, work: 4.6, ei: 8.0, si: 5.2 },
  Pug: { iq: 4.6, inst: 6.2, adapt: 5.2, work: 4.5, ei: 8.2, si: 5.0 },
  Chihuahua: { iq: 6.0, inst: 6.5, adapt: 6.8, work: 5.8, ei: 7.5, si: 6.0 },
  'Shiba Inu': { iq: 6.2, inst: 7.8, adapt: 6.8, work: 5.8, ei: 7.0, si: 7.5 },
  Basenji: { iq: 5.5, inst: 8.0, adapt: 6.5, work: 5.2, ei: 6.8, si: 7.0 },
  'Curly-Coated Retriever': { iq: 7.4, inst: 8.4, adapt: 7.2, work: 7.3, ei: 8.0, si: 7.2 },
  'Nova Scotia Duck Tolling Retriever': { iq: 7.8, inst: 8.8, adapt: 7.6, work: 7.7, ei: 8.5, si: 7.8 },
  'Field Golden Retriever': { iq: 9.3, inst: 9.3, adapt: 9.0, work: 9.6, ei: 9.5, si: 8.3 },
  'German Wirehaired Pointer': { iq: 7.5, inst: 9.0, adapt: 7.6, work: 7.4, ei: 7.4, si: 8.3 },
  'Gordon Setter': { iq: 6.5, inst: 8.4, adapt: 6.4, work: 6.4, ei: 8.2, si: 6.6 },
  'Field English Setter (Llewellin)': { iq: 7.4, inst: 9.0, adapt: 7.4, work: 7.8, ei: 7.8, si: 7.8 },
  'Show English Setter': { iq: 6.2, inst: 7.8, adapt: 6.2, work: 6.0, ei: 8.5, si: 6.6 },
  'English Setter': { iq: 6.4, inst: 8.3, adapt: 6.3, work: 6.3, ei: 8.3, si: 6.7 },
  'Lagotto Romagnolo': { iq: 7.2, inst: 8.2, adapt: 7.4, work: 7.0, ei: 8.0, si: 7.2 },
  'Bull Terrier': { iq: 5.8, inst: 7.0, adapt: 6.0, work: 5.6, ei: 8.0, si: 6.0 },
  'Rhodesian Ridgeback': { iq: 6.4, inst: 8.2, adapt: 6.8, work: 6.2, ei: 7.8, si: 7.5 },
  Newfoundland: { iq: 6.8, inst: 8.0, adapt: 6.5, work: 6.8, ei: 9.2, si: 6.8 },
  'St Bernard': { iq: 5.6, inst: 7.2, adapt: 5.4, work: 5.4, ei: 8.8, si: 6.2 },
  Leonberger: { iq: 6.4, inst: 7.8, adapt: 6.2, work: 6.2, ei: 8.6, si: 6.8 },
  'Cavalier King Charles Spaniel': { iq: 6.4, inst: 7.5, adapt: 6.5, work: 6.2, ei: 9.0, si: 6.2 },
  'Bichon Frise': { iq: 6.8, inst: 7.0, adapt: 7.0, work: 6.6, ei: 8.2, si: 6.5 },
  Dachshund: { iq: 6.2, inst: 8.5, adapt: 6.8, work: 5.8, ei: 7.5, si: 6.8 },
  'Basset Hound': { iq: 5.2, inst: 9.0, adapt: 6.2, work: 5.0, ei: 7.8, si: 6.8 },
  Akita: { iq: 6.5, inst: 8.0, adapt: 6.8, work: 6.4, ei: 7.2, si: 7.5 },
  'Cane Corso': { iq: 6.8, inst: 8.5, adapt: 7.2, work: 6.8, ei: 7.5, si: 7.8 },
  Bullmastiff: { iq: 5.8, inst: 7.5, adapt: 5.8, work: 5.6, ei: 8.0, si: 6.5 },
  'White Swiss Shepherd': { iq: 9.0, inst: 9.0, adapt: 8.8, work: 8.8, ei: 8.5, si: 8.6 },
};

const NEUROTICISM_EI_DELTA: Record<string, number> = {
  low: -0.3,
  moderate: 0,
  elevated: 0.3,
  high: 0.5,
};

const NEUROTICISM_SCORE: Record<NeuroticismInclination, number> = {
  low: 3.0,
  moderate: 5.0,
  elevated: 6.8,
  high: 8.2,
};

/** Category guess for Coren-only breed names used in the mix picker. */
const COREN_BREED_CATEGORY: Record<string, BreedCategory> = {
  'Border Collie': 'herding',
  Poodle: 'clingy',
  'German Shepherd': 'guardian',
  'Golden Retriever': 'clingy',
  'Doberman Pinscher': 'guardian',
  'Shetland Sheepdog': 'herding',
  'Labrador Retriever': 'clingy',
  Papillon: 'small',
  Rottweiler: 'guardian',
  'Australian Cattle Dog': 'herding',
  'Pembroke Welsh Corgi': 'herding',
  'Miniature Schnauzer': 'terrier',
  'English Springer Spaniel': 'clingy',
  'Belgian Tervuren': 'guardian',
  Schipperke: 'spitz',
  'Belgian Sheepdog': 'guardian',
  Collie: 'herding',
  Keeshond: 'spitz',
  'German Shorthaired Pointer': 'clingy',
  'Flat-Coated Retriever': 'clingy',
  'English Cocker Spaniel': 'clingy',
  'Standard Schnauzer': 'terrier',
  'Brittany Spaniel': 'clingy',
  'Cocker Spaniel': 'clingy',
  Weimaraner: 'clingy',
  'Belgian Malinois': 'guardian',
  'Bernese Mountain Dog': 'giant',
  Pomeranian: 'small',
  'Irish Water Spaniel': 'clingy',
  Vizsla: 'clingy',
  'Cardigan Welsh Corgi': 'herding',
  'Chesapeake Bay Retriever': 'clingy',
  'Yorkshire Terrier': 'small',
  'Giant Schnauzer': 'guardian',
  'Portuguese Water Dog': 'clingy',
  'Airedale Terrier': 'terrier',
  'Bouvier des Flandres': 'herding',
  'Border Terrier': 'terrier',
  'Siberian Husky': 'spitz',
  'Australian Shepherd': 'herding',
  'Irish Setter': 'clingy',
  Boxer: 'clingy',
  'Great Dane': 'giant',
  Samoyed: 'spitz',
  Dalmatian: 'clingy',
  'Jack Russell Terrier': 'terrier',
  Beagle: 'scenthound',
  Bloodhound: 'scenthound',
  Bulldog: 'clingy',
  'Afghan Hound': 'sighthound',
};

/** Breed-specific behavioural overrides — breeds.ts and Coren canonical names. */
const BEHAVIORAL_OVERRIDES: Record<
  string,
  Partial<Pick<IntelligenceScores, 'dom' | 'prot' | 'neuro' | 'vocal' | 'soc_dog' | 'soc_human' | 'workload' | 'agil'>>
> = {
  'German Shepherd': { dom: 7.5, prot: 9.2, workload: 8.8, agil: 8.4 },
  'Show-Line German Shepherd': { dom: 6.6, prot: 8.2, neuro: 7.0, soc_dog: 6.2, soc_human: 5.8, workload: 7.0, agil: 7.2 },
  'Working-Line German Shepherd': { dom: 8.4, prot: 9.5, neuro: 5.6, soc_dog: 7.6, soc_human: 7.2, workload: 9.5, agil: 8.9 },
  'Doberman Pinscher': { dom: 7.2, prot: 9.0, workload: 8.2, agil: 8.5 },
  Doberman: { dom: 7.2, prot: 9.0, workload: 8.2, agil: 8.5 },
  Rottweiler: { dom: 8.0, prot: 9.5, workload: 7.6, agil: 5.4 },
  'Belgian Malinois': { dom: 7.8, prot: 9.3, workload: 9.8, agil: 9.7 },
  'Belgian Tervuren': { dom: 7.0, prot: 8.5, workload: 8.6, agil: 9.1 },
  'Belgian Sheepdog': { dom: 7.0, prot: 8.5, workload: 8.6, agil: 9.1 },
  Bullmastiff: { dom: 7.5, prot: 8.8, workload: 4.6, agil: 3.4 },
  'Cane Corso': { dom: 8.0, prot: 9.2, workload: 7.4, agil: 5.2 },
  Akita: { dom: 7.8, prot: 8.5, workload: 7.2, agil: 6.0 },
  'Border Collie': { dom: 5.5, prot: 4.0, workload: 9.5, agil: 9.8 },
  'Show Border Collie': { dom: 4.6, prot: 3.6, soc_dog: 4.2, soc_human: 3.5, workload: 7.4, agil: 8.6 },
  'Working Border Collie': { dom: 5.8, prot: 4.2, soc_dog: 5.4, soc_human: 4.6, workload: 9.7, agil: 9.8 },
  Kelpie: { agil: 9.6 },
  'Smithfield (Smithfield Collie)': { dom: 5.8, prot: 6.2, soc_dog: 5.4, soc_human: 4.8, workload: 8.3, agil: 8.9 },
  'Australian Stumpy Tail Cattle Dog': { dom: 6.8, prot: 7.4, soc_dog: 6.6, soc_human: 6.2, workload: 8.8, agil: 9.1 },
  'Irish Water Spaniel': { dom: 4.4, prot: 4.6, soc_dog: 3.8, soc_human: 3.6, workload: 7.4, agil: 8.2 },
  'Spanish Water Dog': { dom: 5.0, prot: 6.0, soc_dog: 4.6, soc_human: 4.8, workload: 7.6, agil: 8.4 },
  'Welsh Springer Spaniel': { dom: 3.8, prot: 3.8, soc_dog: 3.0, soc_human: 2.5, workload: 6.6, agil: 8.1 },
  'Australian Terrier': { dom: 6.4, prot: 4.8, vocal: 7.2, workload: 6.2, agil: 7.8 },
  'Tenterfield Terrier': { dom: 6.0, prot: 4.4, vocal: 7.0, workload: 6.5, agil: 8.4 },
  'Miniature Fox Terrier': { dom: 5.8, prot: 4.2, vocal: 7.0, workload: 6.4, agil: 8.6 },
  'Australian Shepherd': { agil: 9.1 },
  'Show Australian Shepherd': { dom: 4.8, prot: 5.4, soc_dog: 4.4, soc_human: 4.0, workload: 7.0, agil: 8.3 },
  'Working Australian Shepherd': { dom: 6.4, prot: 6.8, soc_dog: 6.0, soc_human: 5.4, workload: 9.0, agil: 9.3 },
  'Golden Retriever': { dom: 3.5, prot: 4.0, soc_dog: 1.8, soc_human: 1.6, workload: 4.6, agil: 6.4 },
  'Show Golden Retriever': { dom: 3.5, prot: 4.0, soc_dog: 1.7, soc_human: 1.5, workload: 4.1, agil: 5.4 },
  'Field Golden Retriever': { dom: 4.0, prot: 4.2, soc_dog: 3.4, soc_human: 2.8, workload: 8.0, agil: 8.3 },
  'English Labrador Retriever': { dom: 3.6, prot: 3.8, soc_dog: 2.5, soc_human: 2.1, workload: 4.4, agil: 5.2 },
  'American Labrador Retriever': { dom: 4.4, prot: 4.2, soc_dog: 4.6, soc_human: 3.6, workload: 7.9, agil: 8.1 },
  'French Brittany': { dom: 3.6, prot: 3.8, soc_dog: 3.0, soc_human: 2.5, workload: 6.4, agil: 9.0 },
  'American Brittany': { dom: 4.5, prot: 4.0, soc_dog: 4.5, soc_human: 3.4, workload: 8.1, agil: 9.4 },
  'English Setter': { agil: 8.9 },
  'Show English Setter': { dom: 3.4, prot: 3.2, soc_dog: 2.6, soc_human: 2.0, workload: 5.8, agil: 7.6 },
  'Field English Setter (Llewellin)': { dom: 4.2, prot: 3.6, soc_dog: 3.4, soc_human: 2.6, workload: 8.2, agil: 9.2 },
  'Irish Setter': { agil: 8.8 },
  'Gordon Setter': { agil: 8.4 },
  Pointer: { agil: 9.2 },
  'German Shorthaired Pointer': { agil: 9.1 },
  'German Wirehaired Pointer': { agil: 8.7 },
  Vizsla: { agil: 9.2 },
  Weimaraner: { agil: 8.8 },
  'English Springer Spaniel': { agil: 8.3 },
  'Show Springer Spaniel': { dom: 3.6, prot: 3.5, soc_dog: 2.8, soc_human: 2.2, workload: 5.4, agil: 7.2 },
  'Working Springer Spaniel': { dom: 4.6, prot: 4.0, soc_dog: 3.8, soc_human: 2.8, workload: 8.5, agil: 9.1 },
  'Cocker Spaniel': { agil: 7.7 },
  'Show Cocker Spaniel': { dom: 4.0, prot: 3.4, soc_dog: 3.2, soc_human: 2.8, workload: 4.5, agil: 6.4 },
  'Working Cocker Spaniel': { dom: 4.8, prot: 3.8, soc_dog: 3.8, soc_human: 2.6, workload: 8.5, agil: 9.2 },
  'Standard Poodle': { agil: 8.8 },
  Papillon: { agil: 9.0 },
  Whippet: { agil: 9.4 },
  Greyhound: { agil: 9.2 },
  'Irish Wolfhound': { agil: 6.2 },
  'Scottish Deerhound': { agil: 6.5 },
  'Staghound (NZ hunting type)': { agil: 7.8 },
  'English Mastiff': { dom: 7.4, prot: 8.4, workload: 4.4, agil: 3.1 },
  'Neapolitan Mastiff': { dom: 7.9, prot: 9.2, workload: 5.0, agil: 3.0 },
  'Anatolian Shepherd': { dom: 7.6, prot: 9.5, workload: 5.2, agil: 4.8 },
  'Maremma Sheepdog': { dom: 7.0, prot: 9.0, workload: 5.0, agil: 5.2 },
  'Flat-Coated Retriever': { dom: 3.8, prot: 4.2 },
  Beagle: { dom: 4.5, prot: 3.5, vocal: 8.5 },
  'Siberian Husky': { dom: 6.0, prot: 4.5, vocal: 8.8 },
  'Great Dane': { dom: 5.5, prot: 6.5 },
  Chihuahua: { neuro: 7.5, vocal: 8.0 },
  'Toy Poodle': { neuro: 8.0, vocal: 6.5 },
  'Miniature Poodle': { neuro: 7.0, vocal: 6.0, agil: 8.7 },
  'Cavalier King Charles Spaniel': { neuro: 7.2, vocal: 5.5 },
  'French Bulldog': { neuro: 6.5, vocal: 6.0, agil: 3.8 },
  Pug: { neuro: 6.0, vocal: 5.5, agil: 3.3 },
  'Jack Russell Terrier': { dom: 7.0, prot: 4.0, vocal: 7.5, agil: 8.8 },
  'Staffordshire Bull Terrier (Staffy)': { dom: 6.5, prot: 6.0 },
  'Anatolian Shepherd / Maremma': { dom: 7.5, prot: 9.5 },
  'Great Pyrenees (Pyrenean Mountain Dog)': { dom: 7.0, prot: 9.0 },
  Basenji: { vocal: 2.0 },
  Bloodhound: { vocal: 8.5 },
  Samoyed: { vocal: 8.0 },
  Keeshond: { vocal: 8.2 },
  Schipperke: { vocal: 7.5 },
  'Yorkshire Terrier': { vocal: 8.5 },
  Pomeranian: { vocal: 8.0 },
  'Basset Hound': { vocal: 8.5, agil: 2.9 },
  Bulldog: { vocal: 3.5, agil: 2.4 },
  'Bulldog (British)': { vocal: 3.5 },
};

function roundScore(value: number): number {
  return Math.round(Math.max(1, Math.min(10, value)) * 100) / 100;
}

const SIZE_DEFAULT_KG: Record<SizeClass, number> = {
  toy: 3.2,
  small: 7.2,
  medium: 17.5,
  large: 33.0,
  giant: 58.0,
};

const SENS_LEVEL_CENTERED: Record<NeuroticismInclination, number> = {
  low: -1,
  moderate: -0.33,
  elevated: 0.33,
  high: 1,
};

interface BreedDomainSignals {
  weightKg: number;
  massCentered: number;
  corenRankCentered: number;
  sens: Record<SensitivityId, number>;
  instBlend: Partial<Record<InstinctSubtype, number>>;
  neuroBlend: Partial<Record<NeuroPattern, number>>;
  traitSignature: number;
}

const domainSignalsCache = new Map<string, BreedDomainSignals>();

function clampUnit(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

function parseWeightMidpointKg(breedName: string, sizeClass: SizeClass): number {
  const lookup =
    breedPhysicalAppearance[breedName] ??
    (BREED_TO_COREN[breedName] ? breedPhysicalAppearance[BREED_TO_COREN[breedName]] : undefined);
  if (lookup) {
    const rangeMatch = lookup.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*\+?\s*kg/i);
    if (rangeMatch) {
      return (parseFloat(rangeMatch[1]) + parseFloat(rangeMatch[2])) / 2;
    }
    const singleMatch = lookup.match(/(\d+(?:\.\d+)?)\s*\+?\s*kg/i);
    if (singleMatch) {
      return parseFloat(singleMatch[1]);
    }
  }
  return SIZE_DEFAULT_KG[sizeClass];
}

function getBreedDomainSignals(
  breedName: string,
  category: BreedCategory,
  sizeClass: SizeClass = BREED_SIZE_GRADES[breedName] ?? 'medium'
): BreedDomainSignals {
  const cacheKey = `${breedName}|${category}|${sizeClass}`;
  const cached = domainSignalsCache.get(cacheKey);
  if (cached) return cached;

  const weightKg = parseWeightMidpointKg(breedName, sizeClass);
  const massNorm = Math.max(
    0,
    Math.min(1, (Math.log(Math.max(1.5, weightKg)) - Math.log(2.0)) / (Math.log(78) - Math.log(2.0)))
  );
  const massCentered = (massNorm - 0.5) * 2;

  const corenName = BREED_TO_COREN[breedName] ?? breedName;
  const corenEntry = corenByName.get(corenName);
  const corenRankCentered = corenEntry ? (25.5 - corenEntry.rank) / 24.5 : 0;

  const sensDetails = getBreedSensitivityDetail(breedName);
  const sens: Record<SensitivityId, number> = {
    handler_mood: 0,
    correction_delivery: 0,
    noise: 0,
    movement_visual: 0,
    separation: 0,
    novelty: 0,
    touch_handling: 0,
    social_stranger: 0,
  };
  for (const item of sensDetails) {
    sens[item.id] = SENS_LEVEL_CENTERED[item.level] ?? 0;
  }

  const instBlend = resolveInstinctBlend(breedName, category);
  const neuroBlend = getResolvedNeuroBlend(breedName, category);

  // Small deterministic tie-order signature derived from morphological & text profile length/weights
  const appearanceText = breedPhysicalAppearance[breedName] ?? breedName;
  let hashAcc = Math.round(weightKg * 37);
  for (let i = 0; i < appearanceText.length; i++) {
    hashAcc = (hashAcc * 31 + appearanceText.charCodeAt(i)) % 100003;
  }
  const traitSignature = (hashAcc / 100003) * 2 - 1;

  const signals: BreedDomainSignals = {
    weightKg,
    massCentered,
    corenRankCentered,
    sens,
    instBlend,
    neuroBlend,
    traitSignature,
  };
  domainSignalsCache.set(cacheKey, signals);
  return signals;
}

function cognitiveDelineationOffset(
  dim: keyof CorenScores,
  base: CorenScores,
  sig: BreedDomainSignals,
  amplitude: number
): number {
  const { sens, instBlend, massCentered, corenRankCentered, traitSignature } = sig;
  const maxBlend = Math.max(0.5, ...Object.values(instBlend).map((v) => v ?? 0));
  let raw = 0;

  switch (dim) {
    case 'iq':
      raw =
        0.36 * corenRankCentered +
        0.30 * ((base.work + base.adapt + base.si - 3 * base.iq) / 2.4) +
        0.18 * ((base.inst - 8) / 2) +
        0.10 * (-sens.novelty * 0.6 + massCentered * 0.4) +
        0.06 * traitSignature;
      break;
    case 'inst':
      raw =
        0.34 * ((maxBlend - 0.65) * 2.2) +
        0.26 * ((base.si + base.work - 15) / 5) +
        0.20 * sens.movement_visual +
        0.14 * corenRankCentered +
        0.06 * traitSignature;
      break;
    case 'adapt':
      raw =
        0.34 * ((base.iq + base.si - 2 * base.adapt) / 2.4) +
        0.26 * -sens.novelty +
        0.20 *
          ((instBlend.hunt_dig ?? 0) +
            (instBlend.sled_endurance ?? 0) -
            (instBlend.companion ?? 0) * 0.5) +
        0.14 * corenRankCentered +
        0.06 * traitSignature;
      break;
    case 'work':
      raw =
        0.36 * corenRankCentered +
        0.30 * ((base.iq + base.ei - 2 * base.work) / 2.4) +
        0.18 * sens.handler_mood +
        0.10 * massCentered +
        0.06 * traitSignature;
      break;
    case 'ei':
      raw =
        0.34 * sens.handler_mood +
        0.24 * sens.separation +
        0.22 * ((instBlend.companion ?? 0) + (instBlend.retrieve ?? 0) - 0.5) +
        0.14 * ((base.work - 7) / 3) +
        0.06 * traitSignature;
      break;
    case 'si':
      raw =
        0.32 * sens.movement_visual +
        0.28 *
          ((instBlend.herding_eye ?? 0) +
            (instBlend.chase ?? 0) +
            (instBlend.scent ?? 0) -
            0.4) +
        0.20 * ((base.adapt + base.inst - 2 * base.si) / 2.8) +
        0.14 * massCentered +
        0.06 * traitSignature;
      break;
  }

  return clampUnit(raw) * amplitude;
}

function extractCorenScores(raw: CorenScores): CorenScores {
  return {
    iq: raw.iq,
    inst: raw.inst,
    adapt: raw.adapt,
    work: raw.work,
    ei: raw.ei,
    si: raw.si,
  };
}

function averageCorenScores(list: CorenScores[]): CorenScores {
  const keys: (keyof CorenScores)[] = ['iq', 'inst', 'adapt', 'work', 'ei', 'si'];
  const result = {} as CorenScores;
  for (const key of keys) {
    result[key] = roundScore(list.reduce((sum, s) => sum + s[key], 0) / list.length);
  }
  return result;
}

function corenToFullScores(
  raw: CorenScores,
  breedName: string,
  category: BreedCategory
): IntelligenceScores {
  return enrichBehavioralScores(breedName, category, {
    ...extractCorenScores(raw),
    dom: 0,
    prot: 0,
    neuro: 0,
    vocal: 0,
    soc_dog: 0,
    soc_human: 0,
    workload: 0,
    agil: 0,
  });
}

const CATEGORY_INSTINCT_VECTORS: Record<BreedCategory, Record<InstinctSubtype, number>> = {
  herding: { herding_eye: 8.8, chase: 6.8, scent: 4.5, guard: 4.8, retrieve: 5.2, hunt_dig: 4.0, sled_endurance: 5.5, companion: 6.2 },
  clingy: { herding_eye: 2.2, chase: 4.2, scent: 6.0, guard: 3.2, retrieve: 8.2, hunt_dig: 3.5, sled_endurance: 4.2, companion: 8.8 },
  sighthound: { herding_eye: 2.5, chase: 9.4, scent: 3.5, guard: 2.5, retrieve: 3.0, hunt_dig: 4.2, sled_endurance: 5.5, companion: 6.0 },
  scenthound: { herding_eye: 2.0, chase: 5.5, scent: 9.4, guard: 3.0, retrieve: 3.5, hunt_dig: 5.2, sled_endurance: 6.5, companion: 6.4 },
  guardian: { herding_eye: 4.5, chase: 4.8, scent: 4.8, guard: 9.0, retrieve: 4.5, hunt_dig: 3.8, sled_endurance: 5.2, companion: 5.8 },
  giant: { herding_eye: 2.5, chase: 3.2, scent: 4.2, guard: 8.6, retrieve: 3.5, hunt_dig: 3.0, sled_endurance: 5.5, companion: 6.8 },
  terrier: { herding_eye: 2.8, chase: 7.4, scent: 6.2, guard: 4.8, retrieve: 4.5, hunt_dig: 9.0, sled_endurance: 5.0, companion: 5.5 },
  spitz: { herding_eye: 3.0, chase: 6.8, scent: 5.2, guard: 5.5, retrieve: 3.2, hunt_dig: 5.5, sled_endurance: 9.0, companion: 5.4 },
  small: { herding_eye: 1.8, chase: 3.8, scent: 4.2, guard: 3.5, retrieve: 3.5, hunt_dig: 4.5, sled_endurance: 2.5, companion: 9.0 },
};

const INSTINCT_SCORE_OVERRIDES: Record<string, Partial<Record<InstinctSubtype, number>>> = {
  // Retrievers & gundogs
  'Field Golden Retriever': { retrieve: 9.5, scent: 8.2, companion: 8.5, chase: 5.5, hunt_dig: 4.5, sled_endurance: 5.5, herding_eye: 2.5, guard: 3.5 },
  'Show Golden Retriever': { retrieve: 8.4, companion: 9.2, scent: 6.0, chase: 3.8, hunt_dig: 3.2, sled_endurance: 3.6, herding_eye: 2.0, guard: 3.0 },
  'English Labrador Retriever': { retrieve: 8.8, scent: 7.2, companion: 9.0, chase: 4.0, hunt_dig: 3.5, sled_endurance: 4.2, herding_eye: 1.8, guard: 3.2 },
  'American Labrador Retriever': { retrieve: 9.6, scent: 8.2, companion: 8.2, chase: 5.4, hunt_dig: 4.4, sled_endurance: 6.4, herding_eye: 2.4, guard: 3.4 },
  'French Brittany': { retrieve: 8.2, scent: 8.4, companion: 8.8, chase: 5.4, hunt_dig: 4.4, sled_endurance: 5.0, herding_eye: 2.6, guard: 3.0 },
  'American Brittany': { retrieve: 8.5, scent: 8.8, companion: 8.0, chase: 6.6, hunt_dig: 5.0, sled_endurance: 6.8, herding_eye: 3.0, guard: 3.2 },
  'Flat-Coated Retriever': { retrieve: 9.0, scent: 7.2, companion: 8.6, chase: 5.2, hunt_dig: 3.8, sled_endurance: 5.4, herding_eye: 2.2, guard: 3.2 },
  'Chesapeake Bay Retriever': { retrieve: 9.1, scent: 7.0, companion: 7.4, chase: 4.8, hunt_dig: 4.0, sled_endurance: 6.8, herding_eye: 2.2, guard: 5.8 },
  'Nova Scotia Duck Tolling Retriever': { retrieve: 9.0, scent: 7.0, companion: 8.0, chase: 6.8, hunt_dig: 4.5, sled_endurance: 5.5, herding_eye: 3.5, guard: 3.5 },
  'Poodle (Standard)': { retrieve: 8.6, companion: 8.2, scent: 6.8, chase: 5.2, sled_endurance: 6.0, guard: 4.2, hunt_dig: 4.0, herding_eye: 2.8 },
  'Miniature Poodle': { retrieve: 7.0, companion: 8.8, scent: 5.8, chase: 4.5, sled_endurance: 3.5, guard: 3.8, hunt_dig: 4.2, herding_eye: 2.2 },
  'Toy Poodle': { retrieve: 5.8, companion: 9.2, scent: 4.8, chase: 3.8, sled_endurance: 2.2, guard: 3.2, hunt_dig: 3.8, herding_eye: 1.8 },
  'Cocker Spaniel': { retrieve: 8.2, scent: 8.0, companion: 8.8, chase: 5.5, hunt_dig: 4.8, sled_endurance: 4.2, herding_eye: 2.2, guard: 3.0 },
  'Springer Spaniel': { retrieve: 8.6, scent: 8.4, companion: 8.4, chase: 6.0, hunt_dig: 5.0, sled_endurance: 5.8, herding_eye: 2.5, guard: 3.2 },
  Vizsla: { retrieve: 8.5, scent: 7.8, companion: 8.6, chase: 6.5, hunt_dig: 4.5, sled_endurance: 7.0, herding_eye: 3.0, guard: 3.5 },
  Weimaraner: { retrieve: 8.2, scent: 7.4, companion: 8.2, chase: 7.4, hunt_dig: 4.5, sled_endurance: 7.2, herding_eye: 3.2, guard: 5.0 },
  'Pointer (English / GSP)': { retrieve: 8.0, scent: 8.4, companion: 7.6, chase: 7.2, hunt_dig: 4.5, sled_endurance: 7.6, herding_eye: 3.5, guard: 3.8 },
  'German Wirehaired Pointer': { retrieve: 8.2, scent: 8.5, companion: 7.2, chase: 7.0, hunt_dig: 5.5, sled_endurance: 7.5, herding_eye: 3.5, guard: 5.5 },
  'Staffordshire Bull Terrier (Staffy)': { retrieve: 7.2, companion: 9.0, hunt_dig: 6.8, chase: 6.0, guard: 5.2, scent: 4.8, sled_endurance: 4.5, herding_eye: 2.0 },
  'American Staffordshire Terrier': { retrieve: 7.0, companion: 8.4, hunt_dig: 6.5, chase: 6.2, guard: 6.2, scent: 4.8, sled_endurance: 5.0, herding_eye: 2.2 },
  // Herding
  'Border Collie': { herding_eye: 9.8, chase: 7.8, retrieve: 7.5, sled_endurance: 7.5, scent: 5.0, guard: 4.0, hunt_dig: 3.5, companion: 6.0 },
  'NZ Heading Dog': { herding_eye: 9.7, chase: 7.5, retrieve: 6.2, sled_endurance: 8.2, scent: 5.2, guard: 4.2, hunt_dig: 3.5, companion: 5.5 },
  'NZ Huntaway': { herding_eye: 7.2, scent: 7.6, sled_endurance: 8.4, chase: 6.0, guard: 6.2, retrieve: 4.8, hunt_dig: 4.5, companion: 6.0 },
  Kelpie: { herding_eye: 9.5, chase: 7.6, sled_endurance: 8.4, retrieve: 6.8, scent: 5.2, guard: 5.0, hunt_dig: 5.0, companion: 5.6 },
  'Australian Cattle Dog (Blue Heeler)': { herding_eye: 9.2, chase: 7.2, guard: 6.8, hunt_dig: 5.8, sled_endurance: 7.8, retrieve: 5.8, scent: 5.2, companion: 5.5 },
  'Australian Shepherd': { herding_eye: 9.0, chase: 7.0, retrieve: 7.2, sled_endurance: 6.8, guard: 5.5, scent: 5.0, hunt_dig: 4.0, companion: 7.2 },
  'Shetland Sheepdog (Sheltie)': { herding_eye: 8.4, chase: 6.2, companion: 7.8, retrieve: 6.2, guard: 4.8, scent: 4.5, sled_endurance: 4.8, hunt_dig: 3.5 },
  'Rough / Smooth Collie': { herding_eye: 8.2, chase: 6.0, companion: 8.2, retrieve: 6.0, guard: 5.0, scent: 4.5, sled_endurance: 4.8, hunt_dig: 3.2 },
  'Welsh Corgi (Pembroke / Cardigan)': { herding_eye: 8.0, chase: 6.0, companion: 7.8, hunt_dig: 5.0, guard: 5.2, retrieve: 5.2, scent: 4.8, sled_endurance: 4.0 },
  // Guardians & Giants
  'German Shepherd': { guard: 9.0, herding_eye: 7.6, scent: 7.8, retrieve: 7.2, chase: 6.8, sled_endurance: 7.0, hunt_dig: 4.0, companion: 6.5 },
  'Belgian Malinois': { guard: 9.5, herding_eye: 8.0, chase: 8.4, retrieve: 8.2, scent: 7.5, sled_endurance: 8.2, hunt_dig: 4.5, companion: 5.5 },
  Rottweiler: { guard: 9.4, companion: 6.8, retrieve: 5.8, scent: 5.5, chase: 4.8, herding_eye: 4.5, sled_endurance: 5.5, hunt_dig: 3.5 },
  Doberman: { guard: 9.2, chase: 6.5, retrieve: 6.5, companion: 7.4, scent: 5.5, sled_endurance: 6.4, herding_eye: 4.0, hunt_dig: 3.5 },
  'Cane Corso': { guard: 9.4, companion: 6.2, chase: 5.2, retrieve: 5.0, scent: 4.8, sled_endurance: 4.8, herding_eye: 3.2, hunt_dig: 3.5 },
  'Rhodesian Ridgeback': { guard: 8.0, chase: 8.2, scent: 6.8, sled_endurance: 7.4, companion: 6.4, retrieve: 4.2, hunt_dig: 4.2, herding_eye: 2.8 },
  'Great Dane': { guard: 7.4, companion: 8.0, chase: 4.2, scent: 4.2, retrieve: 4.0, sled_endurance: 3.8, hunt_dig: 2.5, herding_eye: 2.2 },
  'Bernese Mountain Dog': { guard: 6.8, companion: 8.6, sled_endurance: 6.2, retrieve: 5.2, scent: 4.8, chase: 3.2, hunt_dig: 3.0, herding_eye: 2.8 },
  Newfoundland: { guard: 6.5, companion: 8.8, retrieve: 7.2, sled_endurance: 6.0, scent: 4.5, chase: 2.5, hunt_dig: 2.5, herding_eye: 2.0 },
  'Great Pyrenees (Pyrenean Mountain Dog)': { guard: 9.4, companion: 6.2, sled_endurance: 6.0, scent: 4.8, chase: 3.5, retrieve: 3.0, hunt_dig: 3.5, herding_eye: 3.0 },
  // Sighthounds
  Greyhound: { chase: 9.8, sled_endurance: 5.0, companion: 6.5, scent: 3.2, retrieve: 2.8, hunt_dig: 3.5, guard: 2.2, herding_eye: 2.5 },
  Whippet: { chase: 9.5, companion: 7.5, sled_endurance: 4.8, retrieve: 4.0, scent: 3.5, hunt_dig: 3.8, guard: 2.2, herding_eye: 2.5 },
  'Italian Greyhound': { chase: 8.2, companion: 8.4, sled_endurance: 3.0, retrieve: 3.2, scent: 3.2, hunt_dig: 3.2, guard: 2.0, herding_eye: 2.0 },
  Saluki: { chase: 9.6, sled_endurance: 7.8, scent: 4.2, companion: 5.2, retrieve: 2.5, hunt_dig: 3.5, guard: 3.2, herding_eye: 2.5 },
  // Scenthounds
  Beagle: { scent: 9.6, companion: 7.4, chase: 6.2, hunt_dig: 5.8, sled_endurance: 6.5, retrieve: 4.0, guard: 2.5, herding_eye: 2.0 },
  Bloodhound: { scent: 9.9, sled_endurance: 7.2, companion: 6.0, chase: 4.5, hunt_dig: 4.2, retrieve: 3.0, guard: 3.2, herding_eye: 1.8 },
  'Basset Hound': { scent: 9.5, companion: 7.6, hunt_dig: 5.2, chase: 4.0, sled_endurance: 4.2, retrieve: 3.0, guard: 2.8, herding_eye: 1.8 },
  Dachshund: { hunt_dig: 9.0, scent: 8.4, chase: 6.5, companion: 7.4, guard: 4.8, sled_endurance: 4.2, retrieve: 3.2, herding_eye: 2.0 },
  'Miniature Dachshund': { hunt_dig: 8.6, scent: 8.0, chase: 6.0, companion: 8.0, guard: 4.6, sled_endurance: 3.2, retrieve: 3.0, herding_eye: 1.8 },
  // Terriers
  'Jack Russell Terrier': { hunt_dig: 9.6, chase: 8.2, scent: 6.8, sled_endurance: 6.2, retrieve: 5.5, guard: 4.8, companion: 5.5, herding_eye: 3.0 },
  'Border Terrier': { hunt_dig: 9.0, chase: 7.4, scent: 6.8, sled_endurance: 6.0, companion: 6.8, retrieve: 4.8, guard: 4.2, herding_eye: 3.8 },
  'Airedale Terrier': { hunt_dig: 8.6, guard: 7.2, chase: 7.2, scent: 6.8, retrieve: 6.2, sled_endurance: 6.2, companion: 6.0, herding_eye: 3.2 },
  'Miniature Schnauzer': { hunt_dig: 7.8, guard: 6.2, companion: 7.8, chase: 6.2, scent: 5.5, retrieve: 5.2, sled_endurance: 4.2, herding_eye: 2.8 },
  // Spitz
  'Siberian Husky': { sled_endurance: 9.8, chase: 8.0, hunt_dig: 6.5, scent: 5.5, guard: 3.5, companion: 5.2, retrieve: 2.8, herding_eye: 3.2 },
  'Alaskan Malamute': { sled_endurance: 9.6, chase: 7.2, hunt_dig: 6.2, guard: 5.2, scent: 5.2, companion: 5.8, retrieve: 2.8, herding_eye: 2.8 },
  Samoyed: { sled_endurance: 8.8, companion: 7.8, chase: 6.0, hunt_dig: 5.2, scent: 4.8, guard: 4.0, retrieve: 3.8, herding_eye: 4.2 },
  'Shiba Inu': { sled_endurance: 7.0, guard: 6.8, chase: 7.4, hunt_dig: 6.2, scent: 5.8, companion: 4.8, retrieve: 2.5, herding_eye: 2.5 },
  Basenji: { chase: 7.8, hunt_dig: 7.4, scent: 6.5, sled_endurance: 6.4, guard: 4.8, companion: 5.0, retrieve: 2.8, herding_eye: 2.5 },
  // Small
  'Cavalier King Charles Spaniel': { companion: 9.6, retrieve: 5.0, scent: 5.2, chase: 4.2, hunt_dig: 3.2, guard: 2.2, sled_endurance: 2.5, herding_eye: 1.8 },
  'French Bulldog': { companion: 9.2, guard: 4.2, hunt_dig: 4.0, chase: 3.5, retrieve: 3.8, scent: 3.5, sled_endurance: 2.0, herding_eye: 1.8 },
  Pug: { companion: 9.2, scent: 3.8, hunt_dig: 3.2, chase: 3.0, retrieve: 3.5, guard: 3.0, sled_endurance: 1.8, herding_eye: 1.5 },
  Chihuahua: { companion: 8.6, guard: 5.4, hunt_dig: 4.5, chase: 4.0, scent: 4.0, retrieve: 3.0, sled_endurance: 2.0, herding_eye: 1.8 },
};

const INSTINCT_KEYS: InstinctSubtype[] = [
  'herding_eye',
  'chase',
  'scent',
  'guard',
  'retrieve',
  'hunt_dig',
  'sled_endurance',
  'companion',
];

export function buildInstinctScores(
  breedName: string,
  category: BreedCategory,
  scores: IntelligenceScores
): Record<InstinctSubtype, number> {
  const base = CATEGORY_INSTINCT_VECTORS[category];
  const blend = resolveInstinctBlend(breedName, category);
  const corenName = BREED_TO_COREN[breedName];
  const override = INSTINCT_SCORE_OVERRIDES[breedName] ?? (corenName ? INSTINCT_SCORE_OVERRIDES[corenName] : undefined);
  const result = {} as Record<InstinctSubtype, number>;

  const sig = getBreedDomainSignals(breedName, category);

  for (const key of INSTINCT_KEYS) {
    if (override?.[key] !== undefined) {
      const micro =
        clampUnit(
          (scores.inst - 8) * 0.25 +
            (scores.work - 7) * 0.2 +
            sig.massCentered * 0.25 +
            sig.traitSignature * 0.3
        ) * 0.04;
      result[key] = roundScore(override[key]! + micro);
      continue;
    }
    let val = base[key];
    const segmentWeight = blend[key];
    if (segmentWeight !== undefined) {
      val = Math.max(val, scores.inst * (0.7 + segmentWeight * 0.3));
    }
    switch (key) {
      case 'herding_eye':
        val = val * 0.78 + scores.iq * 0.12 + scores.inst * 0.1;
        break;
      case 'chase':
        val = val * 0.78 + scores.inst * 0.14 + scores.work * 0.08;
        break;
      case 'scent':
        val = val * 0.8 + scores.inst * 0.12 + scores.work * 0.08;
        break;
      case 'guard':
        val = (val + scores.prot) / 2;
        break;
      case 'retrieve':
        val = val * 0.75 + scores.work * 0.15 + scores.ei * 0.1;
        break;
      case 'hunt_dig':
        val = val * 0.78 + scores.work * 0.12 + scores.dom * 0.1;
        break;
      case 'sled_endurance':
        val = val * 0.78 + scores.work * 0.22;
        break;
      case 'companion':
        val = (val + scores.ei) / 2;
        break;
    }
    result[key] = roundScore(val);
  }

  return result;
}

const NEURO_KEYS: NeuroPattern[] = [
  'separation',
  'hyper_vigilant',
  'handler_sensitive',
  'anxious_attachment',
  'fixation_loop',
  'frenetic_arousal',
  'frustration_reactive',
  'barrier_frustration',
  'territorial_vigilance',
  'noise_reactive',
  'fear_reactive',
];

const CATEGORY_NEURO_VECTORS: Record<BreedCategory, Record<NeuroPattern, number>> = {
  clingy: {
    separation: 6.0,
    hyper_vigilant: 3.5,
    handler_sensitive: 7.4,
    anxious_attachment: 6.2,
    fixation_loop: 3.0,
    frenetic_arousal: 5.5,
    frustration_reactive: 4.5,
    barrier_frustration: 4.2,
    territorial_vigilance: 2.8,
    noise_reactive: 3.5,
    fear_reactive: 3.0,
  },
  herding: {
    separation: 5.2,
    hyper_vigilant: 6.8,
    handler_sensitive: 7.2,
    anxious_attachment: 4.8,
    fixation_loop: 7.8,
    frenetic_arousal: 6.0,
    frustration_reactive: 6.4,
    barrier_frustration: 6.2,
    territorial_vigilance: 5.0,
    noise_reactive: 6.2,
    fear_reactive: 4.2,
  },
  guardian: {
    separation: 3.5,
    hyper_vigilant: 7.4,
    handler_sensitive: 5.2,
    anxious_attachment: 3.0,
    fixation_loop: 5.5,
    frenetic_arousal: 3.8,
    frustration_reactive: 5.2,
    barrier_frustration: 6.5,
    territorial_vigilance: 8.4,
    noise_reactive: 3.8,
    fear_reactive: 4.0,
  },
  giant: {
    separation: 4.2,
    hyper_vigilant: 5.8,
    handler_sensitive: 4.5,
    anxious_attachment: 3.5,
    fixation_loop: 3.2,
    frenetic_arousal: 2.8,
    frustration_reactive: 3.5,
    barrier_frustration: 4.5,
    territorial_vigilance: 7.4,
    noise_reactive: 3.2,
    fear_reactive: 3.0,
  },
  terrier: {
    separation: 3.8,
    hyper_vigilant: 5.8,
    handler_sensitive: 4.2,
    anxious_attachment: 3.5,
    fixation_loop: 7.4,
    frenetic_arousal: 6.8,
    frustration_reactive: 7.6,
    barrier_frustration: 7.4,
    territorial_vigilance: 5.2,
    noise_reactive: 4.5,
    fear_reactive: 3.2,
  },
  sighthound: {
    separation: 5.8,
    hyper_vigilant: 4.0,
    handler_sensitive: 6.2,
    anxious_attachment: 4.5,
    fixation_loop: 5.8,
    frenetic_arousal: 3.0,
    frustration_reactive: 3.2,
    barrier_frustration: 4.2,
    territorial_vigilance: 2.2,
    noise_reactive: 5.4,
    fear_reactive: 4.8,
  },
  scenthound: {
    separation: 6.4,
    hyper_vigilant: 3.5,
    handler_sensitive: 4.5,
    anxious_attachment: 5.2,
    fixation_loop: 6.2,
    frenetic_arousal: 4.2,
    frustration_reactive: 5.0,
    barrier_frustration: 5.4,
    territorial_vigilance: 3.0,
    noise_reactive: 3.5,
    fear_reactive: 3.0,
  },
  spitz: {
    separation: 6.2,
    hyper_vigilant: 5.4,
    handler_sensitive: 3.8,
    anxious_attachment: 3.2,
    fixation_loop: 4.8,
    frenetic_arousal: 5.5,
    frustration_reactive: 6.8,
    barrier_frustration: 6.8,
    territorial_vigilance: 5.2,
    noise_reactive: 4.2,
    fear_reactive: 3.8,
  },
  small: {
    separation: 7.2,
    hyper_vigilant: 6.0,
    handler_sensitive: 6.8,
    anxious_attachment: 7.8,
    fixation_loop: 4.5,
    frenetic_arousal: 5.8,
    frustration_reactive: 4.8,
    barrier_frustration: 5.0,
    territorial_vigilance: 5.2,
    noise_reactive: 6.8,
    fear_reactive: 6.4,
  },
};

const NEURO_SCORE_OVERRIDES: Record<string, Partial<Record<NeuroPattern, number>>> = {
  'Field Golden Retriever': {
    handler_sensitive: 8.0,
    frustration_reactive: 7.2,
    frenetic_arousal: 6.4,
    separation: 5.4,
    anxious_attachment: 4.2,
    barrier_frustration: 4.8,
    fixation_loop: 4.2,
    hyper_vigilant: 3.8,
    territorial_vigilance: 2.5,
    noise_reactive: 2.5,
    fear_reactive: 2.0,
  },
  'Show Golden Retriever': {
    handler_sensitive: 7.4,
    anxious_attachment: 5.8,
    separation: 5.5,
    frenetic_arousal: 3.8,
    frustration_reactive: 3.4,
    barrier_frustration: 3.2,
    fixation_loop: 2.5,
    hyper_vigilant: 2.8,
    territorial_vigilance: 2.4,
    noise_reactive: 2.5,
    fear_reactive: 2.0,
  },
  'English Labrador Retriever': {
    handler_sensitive: 5.8,
    separation: 5.4,
    anxious_attachment: 5.2,
    frenetic_arousal: 5.4,
    frustration_reactive: 4.6,
    barrier_frustration: 4.2,
    fear_reactive: 1.9,
    territorial_vigilance: 2.4,
    noise_reactive: 2.2,
  },
  'American Labrador Retriever': {
    handler_sensitive: 6.0,
    separation: 5.8,
    anxious_attachment: 4.8,
    frenetic_arousal: 7.8,
    fixation_loop: 6.0,
    frustration_reactive: 6.2,
    barrier_frustration: 5.4,
    fear_reactive: 2.0,
    territorial_vigilance: 2.8,
    noise_reactive: 2.4,
  },
  'French Brittany': {
    handler_sensitive: 7.8,
    separation: 6.0,
    anxious_attachment: 5.6,
    frenetic_arousal: 5.8,
    frustration_reactive: 4.8,
    barrier_frustration: 4.4,
    fear_reactive: 3.2,
    territorial_vigilance: 2.6,
    noise_reactive: 3.4,
  },
  'American Brittany': {
    handler_sensitive: 7.2,
    separation: 6.2,
    anxious_attachment: 5.2,
    frenetic_arousal: 7.6,
    frustration_reactive: 6.4,
    barrier_frustration: 5.8,
    fear_reactive: 2.8,
    territorial_vigilance: 3.0,
    noise_reactive: 3.6,
  },
  'Border Collie': {
    fixation_loop: 8.6,
    handler_sensitive: 8.2,
    hyper_vigilant: 7.6,
    noise_reactive: 7.2,
    frustration_reactive: 7.0,
    anxious_attachment: 5.8,
    separation: 5.4,
    barrier_frustration: 6.2,
    frenetic_arousal: 6.4,
    fear_reactive: 4.5,
    territorial_vigilance: 4.0,
  },
  'Belgian Malinois': {
    territorial_vigilance: 8.5,
    hyper_vigilant: 8.4,
    fixation_loop: 8.0,
    frustration_reactive: 7.8,
    barrier_frustration: 7.6,
    frenetic_arousal: 7.2,
    handler_sensitive: 6.8,
    separation: 4.2,
    fear_reactive: 3.0,
    noise_reactive: 3.5,
  },
  'German Shepherd': {
    territorial_vigilance: 8.2,
    hyper_vigilant: 7.8,
    handler_sensitive: 7.0,
    barrier_frustration: 7.0,
    frustration_reactive: 6.4,
    fixation_loop: 6.5,
    noise_reactive: 5.2,
    separation: 5.0,
    fear_reactive: 4.8,
  },
  'Poodle (Standard)': {
    handler_sensitive: 8.0,
    anxious_attachment: 6.0,
    separation: 5.8,
    frustration_reactive: 5.8,
    hyper_vigilant: 5.2,
    noise_reactive: 5.0,
    fear_reactive: 3.2,
  },
  'Miniature Poodle': {
    handler_sensitive: 8.4,
    anxious_attachment: 8.0,
    separation: 7.6,
    hyper_vigilant: 6.8,
    noise_reactive: 7.0,
    fear_reactive: 5.8,
  },
  'Toy Poodle': {
    handler_sensitive: 8.6,
    anxious_attachment: 8.6,
    separation: 8.2,
    hyper_vigilant: 7.2,
    noise_reactive: 7.6,
    fear_reactive: 6.8,
  },
  'Jack Russell Terrier': {
    frustration_reactive: 8.2,
    fixation_loop: 8.0,
    barrier_frustration: 7.8,
    frenetic_arousal: 7.6,
    territorial_vigilance: 5.8,
    fear_reactive: 2.8,
  },
  'Siberian Husky': {
    separation: 7.4,
    frustration_reactive: 7.6,
    barrier_frustration: 7.8,
    frenetic_arousal: 6.4,
    handler_sensitive: 3.2,
    fear_reactive: 3.0,
  },
  Greyhound: {
    separation: 6.2,
    noise_reactive: 5.8,
    fear_reactive: 5.2,
    handler_sensitive: 6.5,
    territorial_vigilance: 2.0,
    frustration_reactive: 2.8,
    frenetic_arousal: 2.4,
  },
  Beagle: {
    separation: 7.2,
    fixation_loop: 7.0,
    frustration_reactive: 5.8,
    barrier_frustration: 5.8,
    territorial_vigilance: 2.5,
    fear_reactive: 2.5,
  },
  'Cavalier King Charles Spaniel': {
    anxious_attachment: 8.5,
    separation: 8.0,
    handler_sensitive: 8.4,
    fear_reactive: 6.2,
    noise_reactive: 6.0,
    territorial_vigilance: 2.0,
    frustration_reactive: 2.5,
  },
};

export function buildNeuroScores(
  breedName: string,
  category: BreedCategory,
  sizeClass: SizeClass,
  scores: IntelligenceScores,
  instinctScores: Record<InstinctSubtype, number>
): Record<NeuroPattern, number> {
  const base = CATEGORY_NEURO_VECTORS[category];
  const resolvedBlend = getResolvedNeuroBlend(breedName, category);
  const corenName = BREED_TO_COREN[breedName];
  const override =
    NEURO_SCORE_OVERRIDES[breedName] ?? (corenName ? NEURO_SCORE_OVERRIDES[corenName] : undefined);
  const result = {} as Record<NeuroPattern, number>;

  const sizeSmallBoost = sizeClass === 'toy' ? 1.2 : sizeClass === 'small' ? 0.7 : 0;
  const sizeLargeDamp = sizeClass === 'giant' ? -0.7 : sizeClass === 'large' ? -0.3 : 0;

  const sig = getBreedDomainSignals(breedName, category, sizeClass);

  for (const key of NEURO_KEYS) {
    if (override?.[key] !== undefined) {
      const micro =
        clampUnit(
          (scores.neuro - 5.5) * 0.25 +
            (scores.ei - 7.5) * 0.2 +
            -sig.massCentered * 0.25 +
            sig.traitSignature * 0.3
        ) * 0.04;
      result[key] = roundScore(override[key]! + micro);
      continue;
    }

    let val = base[key];
    const blendWeight = resolvedBlend[key];
    if (blendWeight !== undefined) {
      val = Math.max(val, 4.5 + blendWeight * 6.5);
    }

    switch (key) {
      case 'separation':
        val = val * 0.7 + scores.ei * 0.2 + sizeSmallBoost * 0.6;
        break;
      case 'hyper_vigilant':
        val = val * 0.68 + scores.neuro * 0.2 + instinctScores.guard * 0.12;
        break;
      case 'handler_sensitive':
        val = val * 0.55 + scores.ei * 0.45;
        break;
      case 'anxious_attachment':
        val = val * 0.65 + scores.ei * 0.2 + sizeSmallBoost * 0.8;
        break;
      case 'fixation_loop':
        val = val * 0.6 + Math.max(instinctScores.herding_eye, instinctScores.chase, instinctScores.scent) * 0.4;
        break;
      case 'frenetic_arousal':
        val = val * 0.65 + scores.work * 0.25 + scores.neuro * 0.1;
        break;
      case 'frustration_reactive':
        val = val * 0.6 + scores.work * 0.25 + Math.max(instinctScores.hunt_dig, instinctScores.chase) * 0.15;
        break;
      case 'barrier_frustration':
        val = val * 0.65 + instinctScores.guard * 0.15 + instinctScores.chase * 0.2;
        break;
      case 'territorial_vigilance':
        val = val * 0.45 + scores.prot * 0.35 + instinctScores.guard * 0.2;
        break;
      case 'noise_reactive':
        val = val * 0.7 + scores.neuro * 0.25 + sizeSmallBoost * 0.7 + sizeLargeDamp * 0.4;
        break;
      case 'fear_reactive':
        val = val * 0.65 + scores.neuro * 0.3 + sizeSmallBoost * 0.7 + sizeLargeDamp * 0.5;
        break;
    }

    result[key] = roundScore(val);
  }

  return result;
}

function averageNeuroScores(profiles: DogIntelligenceProfile[]): Record<NeuroPattern, number> {
  const result = {} as Record<NeuroPattern, number>;
  for (const key of NEURO_KEYS) {
    const avg = profiles.reduce((sum, p) => sum + p.neuroScores[key], 0) / profiles.length;
    result[key] = roundScore(avg);
  }
  return result;
}

function averageInstinctScores(profiles: DogIntelligenceProfile[]): Record<InstinctSubtype, number> {
  const result = {} as Record<InstinctSubtype, number>;
  for (const key of INSTINCT_KEYS) {
    const avg = profiles.reduce((sum, p) => sum + p.instinctScores[key], 0) / profiles.length;
    result[key] = roundScore(avg);
  }
  return result;
}

function resolveInstinctBlend(
  breedName: string,
  category: BreedCategory
): Partial<Record<InstinctSubtype, number>> {
  const lookupNames = [breedName, BREED_TO_COREN[breedName]].filter(Boolean) as string[];
  for (const name of lookupNames) {
    const override = INSTINCT_SEGMENT_OVERRIDES[name];
    if (override) return override;
  }
  const primary = CATEGORY_INSTINCT_SUBTYPE[category];
  return { [primary]: 1 };
}

export function buildInstinctSegments(
  breedName: string,
  category: BreedCategory,
  instScore: number,
  instinctScores?: Record<InstinctSubtype, number>
): TraitSegment[] {
  // Derive directly from instinctScores when provided so bar chart splits
  // always reflect every strong instinct a user can filter by.
  if (instinctScores) {
    const workingEntries = (Object.entries(instinctScores) as [InstinctSubtype, number][])
      .filter(([key, val]) => key !== 'companion' && val >= 6.0)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);

    const chosen =
      workingEntries.length > 0
        ? workingEntries
        : (Object.entries(instinctScores) as [InstinctSubtype, number][])
            .sort(([, a], [, b]) => b - a)
            .slice(0, 2);

    const weightSum = chosen.reduce((sum, [, val]) => sum + Math.max(0.1, val), 0) || 1;
    return chosen.map(([key, val]) => {
      const meta = instinctMetaByKey.get(key)!;
      return {
        key,
        label: meta.label,
        hue: meta.hue,
        weight: Math.max(0.1, val) / weightSum,
        score: roundScore(instScore),
      };
    });
  }

  const blend = capSegmentBlend(resolveInstinctBlend(breedName, category));
  const entries = Object.entries(blend) as [InstinctSubtype, number][];
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
  return entries.map(([key, weight]) => {
    const meta = instinctMetaByKey.get(key)!;
    return {
      key,
      label: meta.label,
      hue: meta.hue,
      weight: weight / totalWeight,
      score: roundScore(instScore),
    };
  });
}

export function buildNeuroSegments(
  breedName: string,
  category: BreedCategory,
  neuroScore: number
): TraitSegment[] {
  const blend = capSegmentBlend(getResolvedNeuroBlend(breedName, category));
  const entries = Object.entries(blend) as [NeuroPattern, number][];
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
  return entries.map(([key, weight]) => {
    const meta = neuroMetaByKey.get(key)!;
    return {
      key,
      label: meta.label,
      hue: meta.hue,
      weight: weight / totalWeight,
      score: roundScore(neuroScore),
    };
  });
}

/** Weighted-average segment blend for mix explorer. */
export function blendTraitSegments(
  segmentLists: { segments: TraitSegment[]; fraction: number }[]
): TraitSegment[] {
  const byKey = new Map<string, { meta: TraitSegment; weightSum: number; scoreSum: number }>();

  for (const { segments, fraction } of segmentLists) {
    for (const seg of segments) {
      const key = String(seg.key);
      const contribution = seg.weight * fraction;
      const existing = byKey.get(key);
      if (existing) {
        existing.weightSum += contribution;
        existing.scoreSum += seg.score * contribution;
      } else {
        byKey.set(key, {
          meta: seg,
          weightSum: contribution,
          scoreSum: seg.score * contribution,
        });
      }
    }
  }

  const total = [...byKey.values()].reduce((sum, v) => sum + v.weightSum, 0);
  if (total === 0) return [];

  const merged = [...byKey.values()].map(({ meta, weightSum, scoreSum }) => ({
    key: meta.key,
    label: meta.label,
    hue: meta.hue,
    weight: weightSum / total,
    score: roundScore(scoreSum / weightSum),
  }));

  const capped = capSegmentBlend(
    Object.fromEntries(merged.map((seg) => [seg.key, seg.weight])) as Partial<
      Record<InstinctSubtype | NeuroPattern, number>
    >
  );
  type SegmentKey = InstinctSubtype | NeuroPattern;
  const cappedSegments = merged.filter((seg) => capped[seg.key as SegmentKey] !== undefined);
  const cappedTotal = cappedSegments.reduce(
    (sum, seg) => sum + (capped[seg.key as SegmentKey] ?? 0),
    0
  );

  return cappedSegments.map((seg) => ({
    ...seg,
    weight: (capped[seg.key as SegmentKey] ?? 0) / (cappedTotal || 1),
  }));
}

function resolveNeuroticismScore(breedName: string, category: BreedCategory): number {
  const inclination =
    getBreedNeuroticismInclination(breedName) ?? getCategoryNeuroticismDefault(category);
  return NEUROTICISM_SCORE[inclination];
}

function enrichBehavioralScores(
  breedName: string,
  category: BreedCategory,
  scores: IntelligenceScores
): IntelligenceScores {
  const defaults = CATEGORY_DEFAULTS[category];
  const lookupNames = [BREED_TO_COREN[breedName], breedName].filter(Boolean) as string[];
  let dom = defaults.dom;
  let prot = defaults.prot;
  let neuro = resolveNeuroticismScore(breedName, category);
  let vocal = defaults.vocal;
  let socDog = defaults.soc_dog;
  let socHuman = defaults.soc_human;
  let workload = defaults.workload;
  let agil = defaults.agil;
  let hasDom = false;
  let hasProt = false;
  let hasNeuro = false;
  let hasVocal = false;
  let hasSocDog = false;
  let hasSocHuman = false;
  let hasWorkload = false;
  let hasAgil = false;

  for (const name of lookupNames) {
    const override = BEHAVIORAL_OVERRIDES[name];
    if (!override) continue;
    if (override.dom !== undefined) {
      dom = override.dom;
      hasDom = true;
    }
    if (override.prot !== undefined) {
      prot = override.prot;
      hasProt = true;
    }
    if (override.neuro !== undefined) {
      neuro = override.neuro;
      hasNeuro = true;
    }
    if (override.vocal !== undefined) {
      vocal = override.vocal;
      hasVocal = true;
    }
    if (override.soc_dog !== undefined) {
      socDog = override.soc_dog;
      hasSocDog = true;
    }
    if (override.soc_human !== undefined) {
      socHuman = override.soc_human;
      hasSocHuman = true;
    }
    if (override.workload !== undefined) {
      workload = override.workload;
      hasWorkload = true;
    }
    if (override.agil !== undefined) {
      agil = override.agil;
      hasAgil = true;
    }
  }

  const sig = getBreedDomainSignals(breedName, category);
  const { sens, instBlend, neuroBlend, massCentered, traitSignature } = sig;

  const domSignal = clampUnit(
    0.30 * massCentered +
      0.24 * ((scores.si - scores.ei) / 2.8) +
      0.24 * ((instBlend.guard ?? 0) + (instBlend.hunt_dig ?? 0) - (instBlend.companion ?? 0)) +
      0.16 * -sens.correction_delivery +
      0.06 * traitSignature
  );
  const protSignal = clampUnit(
    0.36 * ((instBlend.guard ?? 0) * 1.8 - 0.25) +
      0.26 * massCentered +
      0.18 * sens.social_stranger +
      0.14 * ((scores.si - 7) / 3) +
      0.06 * traitSignature
  );
  const neuroSignal = clampUnit(
    0.34 * ((sens.noise + sens.separation + sens.novelty + sens.handler_mood) / 4) +
      0.22 * -massCentered +
      0.20 * ((scores.ei - 7.5) / 2.5) +
      0.18 *
        ((neuroBlend.fixation_loop ?? 0) +
          (neuroBlend.anxious_attachment ?? 0) +
          (neuroBlend.hyper_vigilant ?? 0) -
          0.35) +
      0.06 * traitSignature
  );
  const vocalSignal = clampUnit(
    0.32 *
      ((instBlend.scent ?? 0) +
        (instBlend.sled_endurance ?? 0) +
        (instBlend.hunt_dig ?? 0) * 0.7 -
        (instBlend.chase ?? 0) * 0.8) +
      0.26 * ((sens.noise + sens.separation) / 2) +
      0.20 * -massCentered +
      0.16 * ((scores.work - 7) / 3) +
      0.06 * traitSignature
  );
  const socDogSignal = clampUnit(
    0.30 * ((dom - 5) / 5) +
      0.24 * ((prot - 5) / 5) +
      0.22 * ((instBlend.guard ?? 0) + (instBlend.herding_eye ?? 0) - (instBlend.companion ?? 0)) +
      0.16 * sens.social_stranger +
      0.08 * traitSignature
  );
  const socHumanSignal = clampUnit(
    0.34 * sens.social_stranger +
      0.26 * ((prot - 5) / 5) +
      0.18 * sens.touch_handling +
      0.14 * ((dom - 5) / 5) +
      0.08 * traitSignature
  );
  const workloadSignal = clampUnit(
    0.32 * ((scores.work + scores.adapt - 14) / 4) +
      0.28 *
        ((instBlend.herding_eye ?? 0) +
          (instBlend.sled_endurance ?? 0) +
          (instBlend.guard ?? 0) * 0.7 -
          (instBlend.companion ?? 0) * 0.8) +
      0.20 * ((scores.inst - 7.5) / 2.5) +
      0.12 * ((neuroBlend.frustration_reactive ?? 0) + (neuroBlend.frenetic_arousal ?? 0) - 0.3) +
      0.08 * traitSignature
  );

  const agilSignal = clampUnit(
    0.34 * ((instBlend.chase ?? 0) + (instBlend.herding_eye ?? 0) * 0.9 - (instBlend.guard ?? 0) * 0.5) +
      0.26 * -massCentered +
      0.22 * ((scores.si + scores.inst - 14) / 4) +
      0.10 * ((scores.work - 6.5) / 3) +
      0.08 * traitSignature
  );

  return {
    ...scores,
    dom: roundScore(dom + domSignal * (hasDom ? 0.04 : 0.28)),
    prot: roundScore(prot + protSignal * (hasProt ? 0.04 : 0.28)),
    neuro: roundScore(neuro + neuroSignal * (hasNeuro ? 0.04 : 0.26)),
    vocal: roundScore(vocal + vocalSignal * (hasVocal ? 0.04 : 0.28)),
    soc_dog: roundScore(socDog + socDogSignal * (hasSocDog ? 0.04 : 0.35)),
    soc_human: roundScore(socHuman + socHumanSignal * (hasSocHuman ? 0.04 : 0.35)),
    workload: roundScore(workload + workloadSignal * (hasWorkload ? 0.05 : 0.45)),
    agil: roundScore(agil + agilSignal * (hasAgil ? 0.05 : 0.48)),
  };
}

function applyDeltas(base: IntelligenceScores, deltas: Partial<IntelligenceScores>): IntelligenceScores {
  const result = { ...base };
  for (const key of INTELLIGENCE_DIMENSION_KEYS) {
    if (deltas[key] !== undefined) {
      result[key] = roundScore(result[key] + deltas[key]!);
    }
  }
  return result;
}

function applyCognitiveDelineation(
  breedName: string,
  category: BreedCategory,
  scores: IntelligenceScores,
  amplitude: number
): IntelligenceScores {
  const sig = getBreedDomainSignals(breedName, category);
  const base: CorenScores = extractCorenScores(scores);
  const next = { ...scores };
  const cogKeys: (keyof CorenScores)[] = ['iq', 'inst', 'adapt', 'work', 'ei', 'si'];
  for (const key of cogKeys) {
    next[key] = roundScore(base[key] + cognitiveDelineationOffset(key, base, sig, amplitude));
  }
  return next;
}

function estimateFromCategory(breedName: string, category: BreedCategory): IntelligenceScores {
  let scores = { ...CATEGORY_DEFAULTS[category] };
  const tier2 = TIER2_OVERRIDES[breedName];
  if (tier2) {
    for (const key of INTELLIGENCE_DIMENSION_KEYS) {
      if (tier2[key] !== undefined) scores[key] = roundScore(tier2[key]!);
    }
  }
  const neuroIncl = getBreedNeuroticismInclination(breedName);
  if (neuroIncl) {
    scores.ei = roundScore(scores.ei + (NEUROTICISM_EI_DELTA[neuroIncl] ?? 0));
    scores.neuro = roundScore(NEUROTICISM_SCORE[neuroIncl]);
  }
  const deltas = BREED_SCORE_DELTAS[breedName];
  if (deltas) scores = applyDeltas(scores, deltas);
  scores = applyCognitiveDelineation(breedName, category, scores, tier2 ? 0.04 : 0.24);
  return enrichBehavioralScores(breedName, category, scores);
}

function resolveCorenScores(breedName: string): { scores: IntelligenceScores; source: 'coren' | 'estimated' } | null {
  const category =
    breeds.find((b) => b.name === breedName)?.category ??
    COREN_BREED_CATEGORY[BREED_TO_COREN[breedName] ?? breedName] ??
    'clingy';

  if (breedName === 'Welsh Corgi (Pembroke / Cardigan)') {
    const pembroke = corenByName.get('Pembroke Welsh Corgi');
    const cardigan = corenByName.get('Cardigan Welsh Corgi');
    if (pembroke && cardigan) {
      const averaged = applyCognitiveDelineation(
        breedName,
        'herding',
        {
          ...averageCorenScores([extractCorenScores(pembroke), extractCorenScores(cardigan)]),
          dom: 0,
          prot: 0,
          neuro: 0,
          vocal: 0,
          soc_dog: 0,
          soc_human: 0,
          workload: 0,
          agil: 0,
        },
        0.04
      );
      return {
        scores: enrichBehavioralScores(breedName, 'herding', averaged),
        source: 'coren',
      };
    }
  }

  if (breedName === 'Schnauzer (Standard / Miniature)') {
    // Deprecated merged label — averaged Coren profile for legacy stored breed strings.
    const standard = corenByName.get('Standard Schnauzer');
    const miniature = corenByName.get('Miniature Schnauzer');
    if (standard && miniature) {
      const averaged = applyCognitiveDelineation(
        breedName,
        'terrier',
        {
          ...averageCorenScores([extractCorenScores(standard), extractCorenScores(miniature)]),
          dom: 0,
          prot: 0,
          neuro: 0,
          vocal: 0,
          soc_dog: 0,
          soc_human: 0,
          workload: 0,
          agil: 0,
        },
        0.04
      );
      return {
        scores: enrichBehavioralScores(breedName, 'terrier', averaged),
        source: 'coren',
      };
    }
  }

  const corenName = BREED_TO_COREN[breedName] ?? breedName;
  const coren = corenByName.get(corenName);
  if (!coren) return null;

  let cogScores: IntelligenceScores = {
    ...extractCorenScores(coren),
    dom: 0,
    prot: 0,
    neuro: 0,
    vocal: 0,
    soc_dog: 0,
    soc_human: 0,
    workload: 0,
    agil: 0,
  };
  const deltas = BREED_SCORE_DELTAS[breedName];
  if (deltas) cogScores = applyDeltas(cogScores, deltas);
  cogScores = applyCognitiveDelineation(breedName, category, cogScores, 0.04);

  return { scores: enrichBehavioralScores(breedName, category, cogScores), source: 'coren' };
}

function buildSocialScores(
  breedName: string,
  category: BreedCategory,
  sizeClass: SizeClass,
  scores: IntelligenceScores,
  instinctScores: Record<InstinctSubtype, number>
): Record<SocialPattern, number> {
  const sig = getBreedDomainSignals(breedName, category, sizeClass);
  const s = scores.soc_dog;
  const isShowSoft =
    breedName === 'Show Golden Retriever' ||
    breedName === 'English Labrador Retriever' ||
    breedName === 'Cavalier King Charles Spaniel' ||
    breedName === 'Basset Hound' ||
    breedName === 'Beagle';
  const isBullyOrAthletic =
    breedName.includes('Staffy') ||
    breedName.includes('Staffordshire') ||
    breedName.includes('Pit Bull') ||
    breedName === 'Boxer' ||
    breedName === 'American Labrador Retriever' ||
    breedName === 'Field Golden Retriever' ||
    breedName === 'American Bulldog';

  const raw: Record<SocialPattern, number> = {
    soft_tolerance: isShowSoft
      ? roundScore(9.2 - s * 0.2 + sig.traitSignature * 0.1)
      : roundScore(10.2 - s * 0.85 + (instinctScores.companion - 6) * 0.25),
    clumsy_exuberance: roundScore(
      (category === 'clingy' ? 5.8 : 4.0) +
        (instinctScores.retrieve - 5) * 0.3 +
        (scores.ei - 7) * 0.25 +
        (breedName === 'Show Golden Retriever' ? -1.4 : 0) +
        (breedName === 'American Labrador Retriever' ? 1.4 : 0) +
        sig.traitSignature * 0.1
    ),
    rough_play: roundScore(
      (isBullyOrAthletic ? 7.6 : 4.2) +
        sig.massCentered * 1.1 +
        (s - 4.5) * 0.35 +
        (breedName === 'Show Golden Retriever' ? -1.8 : 0) +
        sig.traitSignature * 0.1
    ),
    shoulder_barging: roundScore(
      4.0 +
        sig.massCentered * 1.6 +
        (scores.dom - 5) * 0.45 +
        (isBullyOrAthletic ? 1.1 : 0) +
        (breedName === 'English Labrador Retriever' ? 0.6 : 0) +
        (breedName === 'Show Golden Retriever' ? -1.5 : 0) +
        sig.traitSignature * 0.1
    ),
    mounting_humping: roundScore(
      3.8 +
        (scores.dom - 5) * 0.6 +
        (s - 4.5) * 0.35 +
        (category === 'terrier' || category === 'spitz' ? 0.8 : 0) +
        sig.traitSignature * 0.1
    ),
    eye_lock_stare: roundScore(
      3.0 +
        (instinctScores.herding_eye - 4) * 0.65 +
        (instinctScores.guard - 5) * 0.3 +
        sig.sens.movement_visual * 0.6 +
        sig.traitSignature * 0.1
    ),
    herding_nip: roundScore(
      2.6 +
        (instinctScores.herding_eye - 3.5) * 0.72 +
        (category === 'herding' ? 1.2 : 0) +
        sig.traitSignature * 0.1
    ),
    resource_space_guard: roundScore(
      3.2 +
        (scores.prot - 4.5) * 0.55 +
        (scores.dom - 5) * 0.35 +
        sig.sens.social_stranger * 0.5 +
        sig.traitSignature * 0.1
    ),
    same_sex_friction: roundScore(
      2.8 +
        (s - 4) * 0.72 +
        (scores.dom - 5) * 0.45 +
        (category === 'guardian' || category === 'terrier' || category === 'spitz' ? 0.9 : 0) +
        sig.traitSignature * 0.1
    ),
  };

  return raw;
}

function buildSocialSegments(
  socialScores: Record<SocialPattern, number>,
  totalScore: number
): TraitSegment[] {
  // For low-friction breeds (<= 3.4), highlight soft_tolerance alongside any secondary friction
  const entries = (Object.entries(socialScores) as [SocialPattern, number][])
    .filter(([key, val]) => {
      if (totalScore <= 3.4) return key === 'soft_tolerance' || val >= 4.8;
      return key !== 'soft_tolerance' && val >= 4.2;
    })
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const chosen =
    entries.length > 0
      ? entries
      : ([['soft_tolerance', socialScores.soft_tolerance]] as [SocialPattern, number][]);

  const weightSum = chosen.reduce((sum, [, val]) => sum + Math.max(0.1, val), 0) || 1;
  return chosen.map(([key, val]) => {
    const meta = socialMetaByKey.get(key)!;
    return {
      key,
      label: meta.label,
      hue: meta.hue,
      weight: Math.max(0.1, val) / weightSum,
      score: totalScore,
    };
  });
}

function averageSocialScores(profiles: DogIntelligenceProfile[]): Record<SocialPattern, number> {
  const result = {} as Record<SocialPattern, number>;
  for (const key of SOCIAL_KEYS) {
    const avg = profiles.reduce((sum, p) => sum + p.socialScores[key], 0) / profiles.length;
    result[key] = roundScore(avg);
  }
  return result;
}

function buildHumanSocialScores(
  breedName: string,
  category: BreedCategory,
  sizeClass: SizeClass,
  scores: IntelligenceScores,
  instinctScores: Record<InstinctSubtype, number>
): Record<HumanSocialPattern, number> {
  const sig = getBreedDomainSignals(breedName, category, sizeClass);
  const s = scores.soc_human;
  const isWarm =
    breedName === 'Show Golden Retriever' ||
    breedName === 'English Labrador Retriever' ||
    breedName === 'Cavalier King Charles Spaniel' ||
    breedName === 'Beagle';
  const isBouncy =
    breedName === 'American Labrador Retriever' ||
    breedName === 'Field Golden Retriever' ||
    breedName === 'Boxer' ||
    breedName === 'American Brittany';

  return {
    soft_handler_openness: isWarm
      ? roundScore(9.4 - s * 0.2 + sig.traitSignature * 0.1)
      : roundScore(10.0 - s * 0.85 + (instinctScores.companion - 6) * 0.2),
    jumping_barging: roundScore(
      (isBouncy ? 7.2 : 4.2) +
        (category === 'clingy' ? 0.8 : 0) +
        (scores.ei - 7) * 0.25 +
        (breedName === 'Show Golden Retriever' ? -1.4 : 0) +
        (breedName === 'Field Golden Retriever' ? -1.1 : 0) +
        (breedName === 'American Labrador Retriever' ? 0.6 : 0) +
        sig.traitSignature * 0.1
    ),
    demanding_attention: roundScore(
      (category === 'clingy' || category === 'small' ? 5.6 : 4.0) +
        (scores.ei - 7) * 0.35 +
        sig.sens.separation * 0.5 +
        sig.traitSignature * 0.1
    ),
    stranger_aloofness: roundScore(
      2.6 +
        (scores.prot - 4.5) * 0.65 +
        sig.sens.social_stranger * 0.9 +
        (category === 'guardian' || category === 'spitz' ? 0.9 : 0) +
        sig.traitSignature * 0.1
    ),
    territorial_barrier: roundScore(
      2.5 +
        (scores.prot - 4.5) * 0.72 +
        (instinctScores.guard - 4) * 0.45 +
        sig.sens.social_stranger * 0.5 +
        sig.traitSignature * 0.1
    ),
    handling_sensitivity: roundScore(
      2.4 +
        sig.sens.touch_handling * 1.1 +
        (scores.neuro - 5) * 0.45 +
        (sizeClass === 'toy' || sizeClass === 'small' ? 0.8 : 0) +
        sig.traitSignature * 0.1
    ),
    herding_crowd_control: roundScore(
      2.2 +
        (instinctScores.herding_eye - 3.5) * 0.72 +
        (category === 'herding' ? 1.3 : 0) +
        sig.traitSignature * 0.1
    ),
  };
}

function buildHumanSocialSegments(
  humanSocialScores: Record<HumanSocialPattern, number>,
  totalScore: number
): TraitSegment[] {
  const entries = (Object.entries(humanSocialScores) as [HumanSocialPattern, number][])
    .filter(([key, val]) => {
      if (totalScore <= 3.2) return key === 'soft_handler_openness' || val >= 5.2;
      return key !== 'soft_handler_openness' && val >= 4.2;
    })
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const chosen =
    entries.length > 0
      ? entries
      : ([['soft_handler_openness', humanSocialScores.soft_handler_openness]] as [
          HumanSocialPattern,
          number,
        ][]);

  const weightSum = chosen.reduce((sum, [, val]) => sum + Math.max(0.1, val), 0) || 1;
  return chosen.map(([key, val]) => {
    const meta = humanSocialMetaByKey.get(key)!;
    return {
      key,
      label: meta.label,
      hue: meta.hue,
      weight: Math.max(0.1, val) / weightSum,
      score: totalScore,
    };
  });
}

function averageHumanSocialScores(
  profiles: DogIntelligenceProfile[]
): Record<HumanSocialPattern, number> {
  const result = {} as Record<HumanSocialPattern, number>;
  for (const key of HUMAN_SOCIAL_KEYS) {
    const avg = profiles.reduce((sum, p) => sum + p.humanSocialScores[key], 0) / profiles.length;
    result[key] = roundScore(avg);
  }
  return result;
}

const AGILITY_PATTERN_OVERRIDES: Record<string, Partial<Record<AgilityPattern, number>>> = {
  'French Brittany': { point_crouch: 9.2, nimble_acrobatic: 8.6, endurance_trot: 7.4 },
  'American Brittany': { point_crouch: 9.4, endurance_trot: 8.6, nimble_acrobatic: 8.4, burst_sprint: 8.0 },
  'Field English Setter (Llewellin)': { point_crouch: 9.4, endurance_trot: 8.8, burst_sprint: 8.2 },
  'Show English Setter': { point_crouch: 7.8, endurance_trot: 6.8 },
  'Working Cocker Spaniel': { nimble_acrobatic: 9.4, endurance_trot: 8.6, burst_sprint: 8.2 },
  'Show Cocker Spaniel': { nimble_acrobatic: 6.6, endurance_trot: 5.8 },
  'Working Springer Spaniel': { nimble_acrobatic: 9.2, endurance_trot: 8.8, burst_sprint: 8.2 },
  'Show Springer Spaniel': { endurance_trot: 6.8, nimble_acrobatic: 6.6 },
  'Show Border Collie': { point_crouch: 8.2, nimble_acrobatic: 8.6, endurance_trot: 7.8 },
  'Working Border Collie': { point_crouch: 9.6, nimble_acrobatic: 9.8, burst_sprint: 8.8 },
  'Working-Line German Shepherd': { nimble_acrobatic: 8.8, burst_sprint: 8.6, endurance_trot: 8.8 },
  'Show-Line German Shepherd': { endurance_trot: 7.0, heavy_grounded: 6.2 },
  'Irish Setter': { point_crouch: 9.0, burst_sprint: 8.2, endurance_trot: 8.0 },
  'Gordon Setter': { point_crouch: 8.8, endurance_trot: 8.2 },
  Pointer: { point_crouch: 9.5, burst_sprint: 8.8, endurance_trot: 8.4 },
  'German Shorthaired Pointer': { point_crouch: 9.2, endurance_trot: 8.8, burst_sprint: 8.4 },
  'German Wirehaired Pointer': { point_crouch: 8.9, endurance_trot: 8.6 },
  Vizsla: { point_crouch: 9.1, burst_sprint: 8.6, nimble_acrobatic: 8.4 },
  Weimaraner: { point_crouch: 8.8, burst_sprint: 8.4, endurance_trot: 8.2 },
  'Border Collie': { point_crouch: 9.4, nimble_acrobatic: 9.8, burst_sprint: 8.6 },
  Kelpie: { point_crouch: 9.0, nimble_acrobatic: 9.5, endurance_trot: 9.0 },
  'NZ Heading Dog': { point_crouch: 9.3, nimble_acrobatic: 9.4, endurance_trot: 8.8 },
  Koolie: { point_crouch: 8.8, nimble_acrobatic: 9.3, endurance_trot: 8.8 },
  'Belgian Malinois': { nimble_acrobatic: 9.8, burst_sprint: 9.2, endurance_trot: 8.4 },
  'Field Golden Retriever': { endurance_trot: 8.4, nimble_acrobatic: 7.8, burst_sprint: 7.2 },
  'Show Golden Retriever': { heavy_grounded: 7.2, endurance_trot: 5.4 },
  'English Labrador Retriever': { heavy_grounded: 7.4, endurance_trot: 5.2 },
  'American Labrador Retriever': { endurance_trot: 8.3, burst_sprint: 7.6, nimble_acrobatic: 7.4 },
  Whippet: { burst_sprint: 9.6, nimble_acrobatic: 8.6 },
  Greyhound: { burst_sprint: 9.8, endurance_trot: 6.4 },
};

function buildAgilityScores(
  breedName: string,
  category: BreedCategory,
  sizeClass: SizeClass,
  scores: IntelligenceScores,
  instinctScores: Record<InstinctSubtype, number>
): Record<AgilityPattern, number> {
  const sig = getBreedDomainSignals(breedName, category);
  const agil = scores.agil;
  const isHeavyFrame =
    sizeClass === 'giant' ||
    category === 'giant' ||
    category === 'guardian' ||
    agil <= 4.5;

  const base: Record<AgilityPattern, number> = {
    point_crouch: roundScore(
      2.0 +
        (instinctScores.herding_eye - 3.0) * 0.62 +
        (category === 'herding' ? 1.4 : 0) +
        (agil - 6.0) * 0.35 +
        sig.traitSignature * 0.08
    ),
    nimble_acrobatic: roundScore(
      2.6 +
        (agil - 4.5) * 0.72 +
        (sizeClass === 'small' || sizeClass === 'medium' ? 0.9 : -0.4) +
        (scores.si - 6.5) * 0.28 +
        sig.traitSignature * 0.08
    ),
    burst_sprint: roundScore(
      2.4 +
        (instinctScores.chase - 4.0) * 0.68 +
        (category === 'sighthound' ? 2.2 : 0) +
        (agil - 5.5) * 0.45 +
        sig.traitSignature * 0.08
    ),
    endurance_trot: roundScore(
      2.8 +
        (instinctScores.sled_endurance - 4.0) * 0.52 +
        (instinctScores.scent - 4.0) * 0.34 +
        (instinctScores.retrieve - 4.0) * 0.3 +
        (agil - 5.0) * 0.32 +
        sig.traitSignature * 0.08
    ),
    heavy_grounded: roundScore(
      (isHeavyFrame ? 6.4 : 2.6) +
        (7.5 - agil) * 0.75 +
        (sizeClass === 'giant' ? 1.6 : sizeClass === 'large' ? 0.6 : -0.5) +
        sig.traitSignature * 0.08
    ),
  };

  const override = AGILITY_PATTERN_OVERRIDES[breedName];
  if (override) {
    for (const k of AGILITY_KEYS) {
      if (override[k] !== undefined) base[k] = override[k]!;
    }
  }
  return base;
}

function buildAgilitySegments(
  agilityScores: Record<AgilityPattern, number>,
  totalScore: number
): TraitSegment[] {
  const entries = (Object.entries(agilityScores) as [AgilityPattern, number][])
    .filter(([key, val]) => {
      if (totalScore <= 4.4) return key === 'heavy_grounded' || val >= 5.2;
      return key !== 'heavy_grounded' && val >= 4.8;
    })
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const chosen =
    entries.length > 0
      ? entries
      : ([
          [
            totalScore <= 4.4 ? 'heavy_grounded' : 'endurance_trot',
            totalScore <= 4.4 ? agilityScores.heavy_grounded : agilityScores.endurance_trot,
          ],
        ] as [AgilityPattern, number][]);

  const weightSum = chosen.reduce((sum, [, val]) => sum + Math.max(0.1, val), 0) || 1;
  return chosen.map(([key, val]) => {
    const meta = agilityMetaByKey.get(key)!;
    return {
      key,
      label: meta.label,
      hue: meta.hue,
      weight: Math.max(0.1, val) / weightSum,
      score: totalScore,
    };
  });
}

function averageAgilityScores(
  profiles: DogIntelligenceProfile[]
): Record<AgilityPattern, number> {
  const result = {} as Record<AgilityPattern, number>;
  for (const key of AGILITY_KEYS) {
    const avg = profiles.reduce((sum, p) => sum + p.agilityScores[key], 0) / profiles.length;
    result[key] = roundScore(avg);
  }
  return result;
}

const CURRENCY_OVERRIDES: Record<string, Partial<Record<TrainingCurrency, number>>> = {
  'Show Golden Retriever': { food: 8.6, affection: 9.0, play_retrieve: 6.8, access: 5.5 },
  'Field Golden Retriever': { play_retrieve: 9.4, job_task: 8.8, food: 8.2, affection: 8.0, access: 7.4 },
  'English Labrador Retriever': { food: 9.5, affection: 8.4, play_retrieve: 7.6 },
  'American Labrador Retriever': { play_retrieve: 9.4, food: 9.5, job_task: 8.4, access: 7.4 },
  'French Brittany': { affection: 8.8, job_task: 8.4, food: 7.6, access: 7.8 },
  'American Brittany': { access: 8.8, job_task: 8.6, play_retrieve: 7.8, food: 7.2 },
  'Working Cocker Spaniel': { play_retrieve: 9.2, job_task: 8.6, food: 8.4, access: 8.0 },
  'Show Cocker Spaniel': { food: 8.8, affection: 8.8, space_relief: 4.5 },
  'Working Springer Spaniel': { play_retrieve: 9.2, job_task: 8.8, food: 8.2, access: 8.0 },
  'Show Springer Spaniel': { food: 8.6, affection: 8.8, play_retrieve: 7.2 },
  'Working-Line German Shepherd': { play_retrieve: 9.4, job_task: 9.4, food: 8.2, access: 7.6 },
  'Show-Line German Shepherd': { food: 8.2, affection: 8.0, job_task: 7.8 },
  'Working Border Collie': { job_task: 9.8, access: 8.8, play_retrieve: 8.4, food: 5.8 },
  'Show Border Collie': { job_task: 8.2, affection: 8.4, food: 7.4, play_retrieve: 7.8 },
  Kelpie: { job_task: 9.6, access: 8.8, play_retrieve: 7.8, food: 5.8 },
  'Belgian Malinois': { play_retrieve: 9.7, job_task: 9.5, food: 8.2, access: 7.8 },
  'Siberian Husky': { access: 9.4, space_relief: 7.6, job_task: 7.8, food: 5.2, affection: 4.5 },
  'Alaskan Malamute': { access: 8.8, space_relief: 7.8, food: 6.8, affection: 4.8 },
  Beagle: { food: 9.4, access: 8.2, affection: 6.8 },
  'Basset Hound': { food: 9.2, access: 7.4, affection: 7.2 },
  Greyhound: { space_relief: 8.4, access: 7.8, food: 6.4, affection: 6.8 },
  Whippet: { access: 8.2, play_retrieve: 7.6, affection: 7.6, food: 7.2, space_relief: 7.2 },
  'Shiba Inu': { space_relief: 9.0, access: 8.4, food: 6.4, affection: 3.8 },
  'Anatolian Shepherd / Maremma': { space_relief: 9.2, access: 7.6, food: 5.4, affection: 4.0 },
  'Cavalier King Charles Spaniel': { affection: 9.4, food: 8.4, space_relief: 4.0 },
  'Jack Russell Terrier': { play_retrieve: 8.6, access: 8.8, food: 7.8 },
};

function buildCurrencyScores(
  breedName: string,
  category: BreedCategory,
  scores: IntelligenceScores,
  instinctScores: Record<InstinctSubtype, number>
): Record<TrainingCurrency, number> {
  const sig = getBreedDomainSignals(breedName, category);
  const base: Record<TrainingCurrency, number> = {
    food: roundScore(
      (category === 'clingy' || category === 'scenthound' || category === 'small' ? 7.8 : 6.4) +
        (instinctScores.retrieve - 5) * 0.22 +
        (instinctScores.scent - 5) * 0.25 -
        (category === 'sighthound' || category === 'spitz' ? 0.9 : 0) +
        sig.traitSignature * 0.08
    ),
    access: roundScore(
      5.4 +
        (scores.inst - 7) * 0.45 +
        (instinctScores.chase + instinctScores.scent + instinctScores.sled_endurance - 14) * 0.16 +
        (category === 'spitz' || category === 'sighthound' || category === 'terrier' ? 1.2 : 0) +
        sig.traitSignature * 0.08
    ),
    affection: roundScore(
      4.2 +
        (scores.ei - 6.5) * 0.72 +
        (instinctScores.companion - 5) * 0.34 -
        (scores.dom - 5.5) * 0.22 +
        sig.traitSignature * 0.08
    ),
    play_retrieve: roundScore(
      3.6 +
        (instinctScores.retrieve - 4) * 0.56 +
        (instinctScores.chase - 4) * 0.32 +
        (scores.agil - 6) * 0.25 +
        sig.traitSignature * 0.08
    ),
    job_task: roundScore(
      3.4 +
        (scores.work - 5.5) * 0.58 +
        (instinctScores.herding_eye + instinctScores.guard + instinctScores.sled_endurance - 11) * 0.18 +
        (scores.workload - 5.5) * 0.34 +
        sig.traitSignature * 0.08
    ),
    space_relief: roundScore(
      3.2 +
        sig.sens.social_stranger * 0.95 +
        sig.sens.touch_handling * 0.65 +
        (category === 'guardian' || category === 'sighthound' || category === 'spitz' ? 1.5 : 0) -
        (instinctScores.companion - 6) * 0.25 +
        sig.traitSignature * 0.08
    ),
  };

  const override = CURRENCY_OVERRIDES[breedName];
  if (override) {
    for (const k of CURRENCY_KEYS) {
      if (override[k] !== undefined) base[k] = override[k]!;
    }
  }
  return base;
}

function buildCurrencySegments(
  currencyScores: Record<TrainingCurrency, number>
): TraitSegment[] {
  const chosen = (Object.entries(currencyScores) as [TrainingCurrency, number][])
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);
  const weightSum = chosen.reduce((sum, [, val]) => sum + Math.max(0.1, val), 0) || 1;
  const topScore = chosen[0]?.[1] ?? 7;
  return chosen.map(([key, val]) => {
    const meta = currencyMetaByKey.get(key)!;
    return {
      key,
      label: meta.label,
      hue: meta.hue,
      weight: Math.max(0.1, val) / weightSum,
      score: topScore,
    };
  });
}

function buildCurrencyMechanismTip(
  currencyScores: Record<TrainingCurrency, number>,
  instinctScores: Record<InstinctSubtype, number>
): string {
  const sorted = (Object.entries(currencyScores) as [TrainingCurrency, number][]).sort(
    ([, a], [, b]) => b - a
  );
  const top = sorted[0]?.[0] ?? 'food';
  const second = sorted[1]?.[0] ?? 'affection';

  if (top === 'food' && instinctScores.scent >= 8) {
    return 'High food drive indoors, but treats drop off once nose locks on scent — pair high-value bait with earned sniff access.';
  }
  if (top === 'access') {
    return 'Doors, gates, and freedom to explore out-rank kibble. Gate-manners and earned release are your strongest levers.';
  }
  if (top === 'space_relief') {
    return 'Respect distance and end reps early on success — nagging or forced petting erodes trust faster than food builds it.';
  }
  if (top === 'play_retrieve') {
    return 'Toy, tug, or retrieve out-performs static food drills. Use short play bursts to reward calm impulse control.';
  }
  if (top === 'job_task') {
    return 'Give a clear functional job (carrying, tracking, heelwork) — repetition without purpose leads to self-tasking.';
  }
  if (top === 'affection' && second === 'food') {
    return 'Warm social approval plus food works reliably; keep tone calm and matter-of-fact so sensitivity stays productive.';
  }
  const topLabel = currencyMetaByKey.get(top)?.label.toLowerCase() ?? 'food';
  const secondLabel = currencyMetaByKey.get(second)?.label.toLowerCase() ?? 'access';
  return `Lead with ${topLabel} backed by ${secondLabel}; avoid drilling past mental saturation.`;
}

function averageCurrencyScores(
  profiles: DogIntelligenceProfile[]
): Record<TrainingCurrency, number> {
  const result = {} as Record<TrainingCurrency, number>;
  for (const key of CURRENCY_KEYS) {
    const avg = profiles.reduce((sum, p) => sum + p.currencyScores[key], 0) / profiles.length;
    result[key] = roundScore(avg);
  }
  return result;
}

const RISK_OVERRIDES: Record<string, Partial<Record<RiskFactor, number>>> = {
  'Siberian Husky': { wandering: 9.6, wildlife: 8.8, chewing: 8.2, scavenging: 6.4 },
  'Alaskan Malamute': { wandering: 8.8, wildlife: 8.6, chewing: 7.6, possession: 7.2 },
  Beagle: { wandering: 9.0, scavenging: 9.4, chewing: 6.4, wildlife: 6.6 },
  'Basset Hound': { wandering: 7.8, scavenging: 8.8, possession: 6.2 },
  'English Labrador Retriever': { scavenging: 9.4, chewing: 6.6, wandering: 3.8, wildlife: 3.6 },
  'American Labrador Retriever': { scavenging: 9.2, chewing: 8.0, wildlife: 5.4, wandering: 5.2 },
  'Show Golden Retriever': { scavenging: 8.4, chewing: 5.4, wandering: 3.2, wildlife: 3.0 },
  'Field Golden Retriever': { scavenging: 8.6, chewing: 8.2, wildlife: 5.4, wandering: 5.0 },
  'French Brittany': { wildlife: 6.8, wandering: 5.4, chewing: 5.0, scavenging: 6.2 },
  'American Brittany': { wildlife: 8.0, wandering: 7.4, chewing: 7.2, scavenging: 6.8 },
  Greyhound: { wildlife: 9.2, wandering: 7.6, chewing: 3.8, scavenging: 5.4 },
  Whippet: { wildlife: 8.8, wandering: 7.0, chewing: 4.2, scavenging: 5.6 },
  'Jack Russell Terrier': { wildlife: 8.8, wandering: 8.2, chewing: 7.4, possession: 6.6 },
  'Belgian Malinois': { chewing: 8.8, wildlife: 7.4, possession: 7.0, wandering: 5.4 },
  'Working Cocker Spaniel': { wildlife: 7.8, scavenging: 7.6, chewing: 7.4, wandering: 6.4 },
  'Show Cocker Spaniel': { possession: 7.8, scavenging: 7.4, wildlife: 5.0, chewing: 4.8 },
  'Working Springer Spaniel': { wildlife: 7.6, wandering: 6.8, chewing: 7.2, scavenging: 7.2 },
  'Show Springer Spaniel': { scavenging: 7.0, chewing: 5.0, wildlife: 5.2 },
  'Working-Line German Shepherd': { chewing: 8.2, possession: 7.6, wildlife: 7.0, wandering: 5.4 },
  'Show-Line German Shepherd': { chewing: 6.0, possession: 6.2, wildlife: 5.4, wandering: 4.4 },
  'Working Border Collie': { chewing: 7.4, wildlife: 6.6, wandering: 5.4, scavenging: 4.4 },
  'Show Border Collie': { chewing: 5.4, wildlife: 5.0, wandering: 4.2, scavenging: 4.4 },
  'Cocker Spaniel': { possession: 7.6, scavenging: 7.4, wildlife: 5.8 },
  Dachshund: { scavenging: 7.6, wildlife: 7.4, possession: 7.2, wandering: 6.2 },
  'Cavalier King Charles Spaniel': { scavenging: 6.8, wandering: 4.2, wildlife: 3.2, chewing: 3.4, possession: 3.6 },
};

function buildRiskScores(
  breedName: string,
  category: BreedCategory,
  sizeClass: SizeClass,
  scores: IntelligenceScores,
  instinctScores: Record<InstinctSubtype, number>
): Record<RiskFactor, number> {
  const sig = getBreedDomainSignals(breedName, category);
  const base: Record<RiskFactor, number> = {
    wandering: roundScore(
      2.6 +
        (instinctScores.scent - 4) * 0.45 +
        (instinctScores.sled_endurance - 4) * 0.42 +
        (instinctScores.chase - 4) * 0.28 +
        (category === 'spitz' || category === 'scenthound' ? 1.4 : 0) -
        (instinctScores.companion - 6) * 0.25 +
        sig.traitSignature * 0.08
    ),
    scavenging: roundScore(
      3.4 +
        (instinctScores.scent - 4) * 0.44 +
        (instinctScores.retrieve - 4) * 0.34 +
        (category === 'clingy' || category === 'scenthound' ? 1.2 : 0) +
        sig.traitSignature * 0.08
    ),
    wildlife: roundScore(
      2.4 +
        (instinctScores.chase - 3.5) * 0.58 +
        (instinctScores.hunt_dig - 3.5) * 0.38 +
        (category === 'sighthound' || category === 'terrier' ? 1.2 : 0) +
        sig.traitSignature * 0.08
    ),
    chewing: roundScore(
      2.4 +
        (scores.workload - 4.5) * 0.56 +
        (scores.neuro - 5) * 0.25 +
        (instinctScores.hunt_dig - 4) * 0.24 -
        (sizeClass === 'toy' ? 0.8 : 0) +
        sig.traitSignature * 0.08
    ),
    possession: roundScore(
      2.4 +
        (scores.dom - 4.5) * 0.48 +
        (scores.soc_dog - 4.5) * 0.34 +
        (instinctScores.guard - 4) * 0.28 +
        sig.traitSignature * 0.08
    ),
  };

  const override = RISK_OVERRIDES[breedName];
  if (override) {
    for (const k of RISK_KEYS) {
      if (override[k] !== undefined) base[k] = override[k]!;
    }
  }
  return base;
}

function averageRiskScores(
  profiles: DogIntelligenceProfile[]
): Record<RiskFactor, number> {
  const result = {} as Record<RiskFactor, number>;
  for (const key of RISK_KEYS) {
    const avg = profiles.reduce((sum, p) => sum + p.riskScores[key], 0) / profiles.length;
    result[key] = roundScore(avg);
  }
  return result;
}

const NZD_PRICE_OVERRIDES: Record<string, { low: number; high: number; note: string }> = {
  'Show Golden Retriever': {
    low: 1200,
    high: 2500,
    note: 'Unpapered or inbred casual litters $1,200–$1,800; clean-lined, genetically cleared Dogs NZ papered show pups $2,200–$2,500+.',
  },
  'Field Golden Retriever': {
    low: 3000,
    high: 4000,
    note: 'Scarce working/field-trial Goldens in NZ typically ~$3,500 from health-cleared working parents.',
  },
  'Golden Retriever': {
    low: 1800,
    high: 3000,
    note: 'Pet-bred NZ pups ~$1,800–$2,200; Dogs NZ registered, hip/elbow/eye cleared lines $2,500–$3,000+.',
  },
  'English Labrador Retriever': {
    low: 1200,
    high: 2800,
    note: 'Wide NZ spread: farm/pet litters ~$1,200–$1,600; health-tested Dogs NZ show lines $2,400–$2,800+.',
  },
  'American Labrador Retriever': {
    low: 2200,
    high: 3500,
    note: 'Field-bred / working-retriever lines with joint & DNA clearances typically $2,200–$3,500.',
  },
  'French Brittany': {
    low: 2000,
    high: 3200,
    note: 'Uncommon European pointing lines in NZ; usually sourced from specialist Dogs NZ / gundog breeders.',
  },
  'American Brittany': {
    low: 1800,
    high: 3000,
    note: 'Specialist gundog breed in NZ rather than mass-market; consistent registered breeder pricing.',
  },
  'Show Cocker Spaniel': {
    low: 1500,
    high: 2800,
    note: 'Pet/companion Cockers $1,500–$2,200; registered show lines $2,400–$2,800.',
  },
  'Working Cocker Spaniel': {
    low: 2200,
    high: 3500,
    note: 'Imported UK/field-trial working Cocker lines command a premium among NZ gundog & agility buyers.',
  },
  'Show Springer Spaniel': {
    low: 1500,
    high: 2600,
    note: 'Bench/companion Springer litters typically $1,500–$2,600 across NZ breeders.',
  },
  'Working Springer Spaniel': {
    low: 1800,
    high: 3200,
    note: 'Proven field-working Springer stock usually ranges $1,800–$3,200.',
  },
  'Show English Setter': {
    low: 2200,
    high: 3500,
    note: 'Small annual NZ litter numbers keep Dogs NZ show Setter pups in the $2,200–$3,500 bracket.',
  },
  'Field English Setter (Llewellin)': {
    low: 2400,
    high: 3800,
    note: 'Specialist field-pointing Llewellin lines are scarce in NZ and typically waitlist-priced.',
  },
  'Show Border Collie': {
    low: 1800,
    high: 2900,
    note: 'Dogs NZ health-tested show/companion Border Collies usually $1,800–$2,900.',
  },
  'Working Border Collie': {
    low: 700,
    high: 2200,
    note: 'Casual/farm working pups $700–$1,400; trial/agility-proven lines $1,800–$2,200+.',
  },
  'NZ Heading Dog': {
    low: 500,
    high: 2500,
    note: 'Unstarted pups $500–$1,800; note proven trained adult station dogs fetch $6,500–$10,000+ at rural sales.',
  },
  'NZ Huntaway': {
    low: 800,
    high: 2500,
    note: 'Young station pups $800–$2,000; note trained working Huntaways average $6,500+ at livestock auctions.',
  },
  Kelpie: {
    low: 800,
    high: 2000,
    note: 'Station/working Kelpie pups $800–$1,500; registered trial or companion lines up to $2,000+.',
  },
  Koolie: {
    low: 900,
    high: 2200,
    note: 'Working farm stock $900–$1,600; imported/registered sport lines up to $2,200.',
  },
  'Show-Line German Shepherd': {
    low: 2000,
    high: 3500,
    note: 'Hip/elbow scored Dogs NZ show lines typically $2,200–$3,500.',
  },
  'Working-Line German Shepherd': {
    low: 2500,
    high: 4200,
    note: 'DDR/Czech/West German working imports & titled parents sit higher at $2,500–$4,200.',
  },
  'Belgian Malinois': {
    low: 2500,
    high: 4500,
    note: 'Managed closely by specialist working/sport kennels; price on enquiry usually $2,500–$4,500.',
  },
  'Show Australian Shepherd': {
    low: 2400,
    high: 3800,
    note: 'Health-cleared Dogs NZ Aussie litters commonly $2,400–$3,800.',
  },
  'Working Australian Shepherd': {
    low: 2000,
    high: 3500,
    note: 'Stock-working Australian Shepherd lines in NZ typically $2,000–$3,500.',
  },
  'French Bulldog': {
    low: 3500,
    high: 7500,
    note: 'Registered standard colours $3,500–$5,000; rare/fad coat colours often push $6,000–$8,000+.',
  },
  'Bernese Mountain Dog': {
    low: 5000,
    high: 6000,
    note: 'High demand with scarce imported NZ lines; ethical registered litters typically $5,500–$6,000.',
  },
  'Cavalier King Charles Spaniel': {
    low: 2500,
    high: 4500,
    note: 'Heart & MRI-cleared Dogs NZ Cavalier breeders typically charge $2,500–$4,500.',
  },
  Greyhound: {
    low: 0,
    high: 400,
    note: 'Rarely sold as pups in NZ; retired racers via GAP / rehoming agencies cost $0–$400 desexed & vaccinated.',
  },
  Whippet: {
    low: 1800,
    high: 3000,
    note: 'Popular urban sighthound; reputable Dogs NZ breeders typically list $2,000–$3,000.',
  },
  'Italian Greyhound': {
    low: 2500,
    high: 4500,
    note: 'Uncommon toy sighthound in NZ with sparse litters and waitlists.',
  },
  'Staghound (NZ hunting type)': {
    low: 400,
    high: 1000,
    note: 'Private NZ pig/deer hunting crosses; usually $400–$1,000.',
  },
  'Bull Arab': {
    low: 400,
    high: 1200,
    note: 'NZ hunting/station crosses typically $400–$1,200 privately or via rescues.',
  },
  Samoyed: {
    low: 3000,
    high: 5000,
    note: 'Limited ethical NZ litters with imported lines and hip/eye testing ($3,000–$5,000+).',
  },
  'Shiba Inu': {
    low: 3000,
    high: 5000,
    note: 'Very few active NZ breeders & small litters; waitlists usually $3,000–$5,000+.',
  },
  'Siberian Husky': {
    low: 1000,
    high: 3200,
    note: 'Casual litters ~$1,000–$1,500; registered show/sled lines $2,500–$3,200.',
  },
  Newfoundland: {
    low: 3000,
    high: 5000,
    note: 'Giant imported water-rescue lines and health screening drive prices to $3,000–$5,000.',
  },
  'Great Dane': {
    low: 2200,
    high: 4000,
    note: 'Established health-tested NZ Dane breeders typically $2,200–$4,000.',
  },
  Rottweiler: {
    low: 1800,
    high: 3500,
    note: 'Unpapered ~$1,500–$2,000; JLPP/hip/elbow-cleared Dogs NZ pedigrees $2,500–$3,500+.',
  },
  Doberman: {
    low: 1800,
    high: 3500,
    note: 'Fluctuating NZ litter supply; heart/vWD tested registered breeders $2,500–$3,500.',
  },
  Bullmastiff: {
    low: 2000,
    high: 4000,
    note: 'Well-established NZ guardian breed with Dogs NZ litters $2,000–$4,000.',
  },
  'Cane Corso': {
    low: 2500,
    high: 4500,
    note: 'Specialist NZ guardian breeders usually quote $2,500–$4,500 with deposits.',
  },
  Vizsla: {
    low: 2500,
    high: 4000,
    note: 'High hunter & active-family demand in NZ keeps registered Vizslas at $2,500–$4,000.',
  },
  'Hungarian Pointer': {
    low: 2500,
    high: 4000,
    note: 'High hunter & active-family demand in NZ keeps registered Vizslas at $2,500–$4,000.',
  },
  'English Pointer': {
    low: 1800,
    high: 3400,
    note: 'Working or show Pointer lines in NZ generally $1,800–$3,400.',
  },
  'German Shorthaired Pointer': {
    low: 1800,
    high: 3500,
    note: 'Field and show GSPs in NZ range $1,800–$3,500 depending on trial/health papers.',
  },
  'Pembroke Welsh Corgi': {
    low: 2800,
    high: 4500,
    note: 'Strong NZ demand keeps pedigree Pembroke Corgis around $3,000–$4,500.',
  },
  'Cardigan Welsh Corgi': {
    low: 2600,
    high: 4200,
    note: 'Less common than Pembroke in NZ; specialist registered litters $2,600–$4,200.',
  },
  'Miniature Schnauzer': {
    low: 1800,
    high: 3200,
    note: 'Popular low-shedding family dog in NZ; typically $1,800–$3,200.',
  },
  Dachshund: {
    low: 2400,
    high: 4000,
    note: 'Registered standard Dachshunds $2,400–$4,000 in NZ.',
  },
  'Miniature Dachshund': {
    low: 2500,
    high: 4500,
    note: 'Very popular in NZ; dapple/longhair coats regularly fetch $3,200–$4,500.',
  },
  'Jack Russell Terrier': {
    low: 1000,
    high: 2200,
    note: 'Widely available across rural/urban NZ ($1,000–$2,200).',
  },
  'Staffordshire Bull Terrier (Staffy)': {
    low: 1200,
    high: 3000,
    note: 'Casual litters $1,200–$1,800; DNA-cleared Dogs NZ champions $2,200–$3,000+.',
  },
  Beagle: {
    low: 1500,
    high: 3000,
    note: 'Pet Beagles $1,500–$2,200; Dogs NZ show lines up to $3,000.',
  },
  'Poodle (Standard)': {
    low: 2000,
    high: 3800,
    note: 'Health-tested Standard Poodles $2,000–$3,800 across NZ breeders.',
  },
  'Miniature Poodle': {
    low: 2200,
    high: 4000,
    note: 'High demand for low-shedding lines pushes registered Mini Poodles to $2,200–$4,000.',
  },
  'Toy Poodle': {
    low: 2500,
    high: 4500,
    note: 'Tiny companion demand & small litters place Toy Poodles at $2,500–$4,500.',
  },
  Chihuahua: {
    low: 2000,
    high: 3500,
    note: 'Registered smooth or long-coat Chihuahuas commonly $2,000–$3,500.',
  },
  Pug: {
    low: 2200,
    high: 3500,
    note: 'BOAS-screened Dogs NZ Pugs typically $2,200–$3,500.',
  },
  Dalmatian: {
    low: 1600,
    high: 3500,
    note: 'Hearing-tested (BAER) registered NZ litters $1,600–$3,500.',
  },
  'Portuguese Water Dog': {
    low: 3200,
    high: 4800,
    note: 'Scarce non-shedding water dogs in NZ; specialist registered waitlists.',
  },
  'Lagotto Romagnolo': {
    low: 3000,
    high: 4500,
    note: 'Uncommon curly-coated retriever/truffle breed in NZ ($3,000–$4,500).',
  },
  'Smithfield (Smithfield Collie)': {
    low: 400,
    high: 1200,
    note: 'Heritage NZ/Australian working farm drover (not Dogs NZ papered); typically $400–$1,200 from rural working stock.',
  },
  'Australian Stumpy Tail Cattle Dog': {
    low: 1200,
    high: 2400,
    note: 'Uncommon bobtail cattle line in NZ/Australia ($1,200–$2,400 depending on working/registered stock).',
  },
  'Irish Water Spaniel': {
    low: 2800,
    high: 4200,
    note: 'Rare curly-coated water spaniel in NZ with scarce registered litters.',
  },
  'Spanish Water Dog': {
    low: 3000,
    high: 4500,
    note: 'Scarce hypoallergenic water/herding dog in NZ; usually registered waitlists.',
  },
  'Welsh Springer Spaniel': {
    low: 1800,
    high: 3000,
    note: 'Registered Dogs NZ Welsh Springer litters typically $1,800–$3,000.',
  },
  Schipperke: {
    low: 2200,
    high: 3600,
    note: 'Small active Belgian spitz with limited NZ breeders ($2,200–$3,600).',
  },
  'Australian Terrier': {
    low: 1500,
    high: 2600,
    note: 'Established Dogs NZ terrier lines generally $1,500–$2,600.',
  },
  'Tenterfield Terrier': {
    low: 1200,
    high: 2200,
    note: 'Compact Australasian farm/companion terrier typically $1,200–$2,200.',
  },
  'Miniature Fox Terrier': {
    low: 800,
    high: 1800,
    note: 'Widely kept NZ/Australian Mini Foxie; rural/pet pups $800–$1,800.',
  },
};

function buildBreedNzdPrice(
  breedName: string,
  category: BreedCategory,
  sizeClass: SizeClass,
  hypoallergenic: boolean
): BreedNzdPrice {
  const exact = NZD_PRICE_OVERRIDES[breedName] ?? NZD_PRICE_OVERRIDES[BREED_TO_COREN[breedName] ?? ''];
  if (exact) {
    return {
      low: exact.low,
      high: exact.high,
      mid: Math.round((exact.low + exact.high) / 2),
      note: exact.note,
    };
  }

  let low = 1800;
  let high = 3200;
  let note = 'Prices largely reflect paper status (clean, low-inbreeding lines) and genetic health clearances in NZ\'s small gene pool; unpapered litters sit lower.';

  if (category === 'giant') {
    low = 2600;
    high = 4500;
    note = 'Giant NZ breeds carry higher import, whelping, and joint-screening costs from registered kennels.';
  } else if (category === 'guardian') {
    low = 2200;
    high = 4000;
    note = 'Specialist NZ guardian breeders generally require screening and charge $2,200–$4,000+.';
  } else if (category === 'sighthound') {
    low = 2400;
    high = 4200;
    note = 'Rare purebred sighthound litters in NZ are mostly waitlist-only from imported lines.';
  } else if (category === 'spitz') {
    low = 2400;
    high = 4200;
    note = 'Limited NZ spitz litters with joint/eye testing keep Dogs NZ prices in the upper range.';
  } else if (category === 'scenthound') {
    low = 2000;
    high = 3600;
    note = 'Moderate-to-scarce scenthound availability across NZ specialist breeders.';
  } else if (category === 'terrier') {
    low = 1600;
    high = 3000;
  } else if (category === 'small') {
    low = 1800;
    high = 3500;
  } else if (category === 'herding') {
    low = 1600;
    high = 3000;
  }

  if (hypoallergenic && low < 2200) {
    low += 400;
    high += 600;
    note = 'Low-shedding / hypoallergenic coat demand in NZ lifts registered puppy prices.';
  }
  if (sizeClass === 'toy' && high < 3500) {
    high += 300;
  }

  return {
    low,
    high,
    mid: Math.round((low + high) / 2),
    note,
  };
}

export function formatNzdCompact(price: BreedNzdPrice): string {
  const fmt = (v: number) =>
    v >= 1000 ? `$${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `$${v}`;
  if (price.low === price.high) return fmt(price.low);
  return `${fmt(price.low)}–${fmt(price.high)}`;
}

export function formatNzdFull(price: BreedNzdPrice): string {
  const fmt = (v: number) => `$${v.toLocaleString('en-NZ')}`;
  if (price.low === price.high) return `${fmt(price.low)} NZD`;
  return `${fmt(price.low)} – ${fmt(price.high)} NZD`;
}

function buildProfileForBreed(breedName: string, category: BreedCategory): DogIntelligenceProfile {
  const corenResolved = resolveCorenScores(breedName);
  const scores = corenResolved?.scores ?? estimateFromCategory(breedName, category);
  const source = corenResolved?.source ?? 'estimated';

  const titleParts = getBreedTitleParts(breedName);
  const aliasSet = new Set<string>(titleParts.allSearchTerms);
  const corenAlias = BREED_TO_COREN[breedName];
  if (corenAlias) aliasSet.add(corenAlias);
  if (breedName === 'Smithfield (Smithfield Collie)') {
    aliasSet.add('Smithfield');
    aliasSet.add('Smithie');
  }
  if (breedName === 'Miniature Fox Terrier') aliasSet.add('Mini Foxie');
  const aliasKeys = [...aliasSet];
  const colorInfo = getBreedCoatColorInfo(breedName, category);

  const sizeClass = BREED_SIZE_GRADES[breedName] ?? 'medium';
  const hypoallergenic = isBreedHypoallergenic(breedName) || aliasKeys.some(isBreedHypoallergenic);
  const priceNzd = buildBreedNzdPrice(breedName, category, sizeClass, hypoallergenic);
  const instinctScores = buildInstinctScores(breedName, category, scores);
  const socialScores = buildSocialScores(breedName, category, sizeClass, scores, instinctScores);
  const humanSocialScores = buildHumanSocialScores(
    breedName,
    category,
    sizeClass,
    scores,
    instinctScores
  );
  const agilityScores = buildAgilityScores(
    breedName,
    category,
    sizeClass,
    scores,
    instinctScores
  );
  const currencyScores = buildCurrencyScores(breedName, category, scores, instinctScores);
  const riskScores = buildRiskScores(breedName, category, sizeClass, scores, instinctScores);

  return {
    breed: breedName,
    displayBreed: titleParts.fullDisplayTitle,
    slug: toBreedSlug(breedName),
    breedKeys: aliasKeys,
    rank: 0,
    sizeClass,
    hypoallergenic,
    coatColors: colorInfo.colors,
    coatColorNote: colorInfo.note,
    priceNzd,
    scores,
    instinctScores,
    neuroScores: buildNeuroScores(breedName, category, sizeClass, scores, instinctScores),
    socialScores,
    humanSocialScores,
    agilityScores,
    currencyScores,
    riskScores,
    instinctSegments: buildInstinctSegments(breedName, category, scores.inst, instinctScores),
    neuroSegments: buildNeuroSegments(breedName, category, scores.neuro),
    socialSegments: buildSocialSegments(socialScores, scores.soc_dog),
    humanSocialSegments: buildHumanSocialSegments(humanSocialScores, scores.soc_human),
    agilitySegments: buildAgilitySegments(agilityScores, scores.agil),
    currencySegments: buildCurrencySegments(currencyScores),
    currencyTip: buildCurrencyMechanismTip(currencyScores, instinctScores),
    source,
    provenance: {
      iq: source === 'coren' ? 'coren-based' : 'estimate',
      behavioural: BEHAVIORAL_OVERRIDES[breedName] ? 'override' : 'derived',
    },
  };
}

/**
 * L2-optimal strict-hundredths projection (PAVA on t[i]*100 + i).
 * Leaves already-distinct hundredths completely untouched and splits remaining
 * ties symmetrically by 0.01 steps according to domain tie-break order.
 */
function delineateStrictHundredths<T>(
  items: T[],
  getScore: (item: T) => number,
  setScore: (item: T, next: number) => void,
  tieBreaker: (a: T, b: T) => number
): void {
  const n = items.length;
  if (n <= 1 || n > 901) return;

  const ordered = [...items].sort((a, b) => getScore(b) - getScore(a) || tieBreaker(a, b));
  const u = ordered.map((item, idx) => Math.round(getScore(item) * 100) + idx);

  // Non-increasing Pool Adjacent Violators (stack of blocks: { sum, count })
  const blocks: { sum: number; count: number }[] = [];
  for (let i = 0; i < n; i++) {
    blocks.push({ sum: u[i], count: 1 });
    while (blocks.length >= 2) {
      const last = blocks[blocks.length - 1];
      const prev = blocks[blocks.length - 2];
      if (prev.sum / prev.count < last.sum / last.count) {
        prev.sum += last.sum;
        prev.count += last.count;
        blocks.pop();
      } else {
        break;
      }
    }
  }

  const cents: number[] = new Array(n);
  let cursor = 0;
  for (const block of blocks) {
    const mean = Math.round(block.sum / block.count);
    for (let k = 0; k < block.count; k++) {
      const idx = cursor + k;
      cents[idx] = mean - idx;
    }
    cursor += block.count;
  }

  // Enforce [100, 1000] bounds while keeping strict descending separation
  cents[n - 1] = Math.max(100, cents[n - 1]);
  for (let i = n - 2; i >= 0; i--) {
    cents[i] = Math.max(cents[i], cents[i + 1] + 1);
  }
  if (cents[0] > 1000) {
    cents[0] = 1000;
    for (let i = 1; i < n; i++) {
      cents[i] = Math.min(cents[i], cents[i - 1] - 1);
    }
  }

  for (let i = 0; i < n; i++) {
    setScore(ordered[i], cents[i] / 100);
  }
}

function profileCompositeTieOrder(
  a: DogIntelligenceProfile,
  b: DogIntelligenceProfile,
  categoryByBreed: Map<string, BreedCategory>
): number {
  const sumA =
    a.scores.iq * 1.4 +
    a.scores.work * 1.2 +
    a.scores.adapt * 1.15 +
    a.scores.inst * 1.1 +
    a.scores.si * 1.05 +
    a.scores.ei;
  const sumB =
    b.scores.iq * 1.4 +
    b.scores.work * 1.2 +
    b.scores.adapt * 1.15 +
    b.scores.inst * 1.1 +
    b.scores.si * 1.05 +
    b.scores.ei;
  if (Math.abs(sumB - sumA) > 1e-6) return sumB - sumA;

  const sigA = getBreedDomainSignals(a.breed, categoryByBreed.get(a.breed) ?? 'clingy', a.sizeClass);
  const sigB = getBreedDomainSignals(b.breed, categoryByBreed.get(b.breed) ?? 'clingy', b.sizeClass);
  if (sigB.corenRankCentered !== sigA.corenRankCentered) {
    return sigB.corenRankCentered - sigA.corenRankCentered;
  }
  if (sigB.weightKg !== sigA.weightKg) {
    return sigB.weightKg - sigA.weightKg;
  }
  if (sigB.traitSignature !== sigA.traitSignature) {
    return sigB.traitSignature - sigA.traitSignature;
  }
  return a.breed.localeCompare(b.breed);
}

function buildAllProfiles(): DogIntelligenceProfile[] {
  const profiles: DogIntelligenceProfile[] = [];
  const categoryByBreed = new Map<string, BreedCategory>();

  for (const { name, category } of breeds) {
    if (NAMED_CROSS_BREEDS.has(name)) continue;
    categoryByBreed.set(name, category);
    profiles.push(buildProfileForBreed(name, category));
  }

  const tieOrder = (a: DogIntelligenceProfile, b: DogIntelligenceProfile) =>
    profileCompositeTieOrder(a, b, categoryByBreed);

  for (const dim of INTELLIGENCE_DIMENSION_KEYS) {
    delineateStrictHundredths(
      profiles,
      (p) => p.scores[dim],
      (p, val) => {
        p.scores[dim] = val;
      },
      tieOrder
    );
  }

  for (const instKey of INSTINCT_KEYS) {
    delineateStrictHundredths(
      profiles,
      (p) => p.instinctScores[instKey],
      (p, val) => {
        p.instinctScores[instKey] = val;
      },
      tieOrder
    );
  }

  for (const neuroKey of NEURO_KEYS) {
    delineateStrictHundredths(
      profiles,
      (p) => p.neuroScores[neuroKey],
      (p, val) => {
        p.neuroScores[neuroKey] = val;
      },
      tieOrder
    );
  }

  for (const socialKey of SOCIAL_KEYS) {
    delineateStrictHundredths(
      profiles,
      (p) => p.socialScores[socialKey],
      (p, val) => {
        p.socialScores[socialKey] = val;
      },
      tieOrder
    );
  }

  for (const humanSocialKey of HUMAN_SOCIAL_KEYS) {
    delineateStrictHundredths(
      profiles,
      (p) => p.humanSocialScores[humanSocialKey],
      (p, val) => {
        p.humanSocialScores[humanSocialKey] = val;
      },
      tieOrder
    );
  }

  // Refresh segment scores so they match delineated inst / neuro / soc totals to 0.01
  for (const profile of profiles) {
    const category = categoryByBreed.get(profile.breed) ?? 'clingy';
    profile.instinctSegments = buildInstinctSegments(
      profile.breed,
      category,
      profile.scores.inst,
      profile.instinctScores
    );
    profile.neuroSegments = buildNeuroSegments(profile.breed, category, profile.scores.neuro);
    profile.socialSegments = buildSocialSegments(profile.socialScores, profile.scores.soc_dog);
    profile.humanSocialSegments = buildHumanSocialSegments(
      profile.humanSocialScores,
      profile.scores.soc_human
    );
  }

  profiles.sort((a, b) => b.scores.iq - a.scores.iq || a.breed.localeCompare(b.breed));
  profiles.forEach((profile, index) => {
    profile.rank = index + 1;
  });

  return profiles;
}

export const dogIntelligenceProfiles: DogIntelligenceProfile[] = buildAllProfiles();

function averageScores(profiles: DogIntelligenceProfile[]): IntelligenceScores {
  const keys = INTELLIGENCE_DIMENSION_KEYS;
  const result = {} as IntelligenceScores;
  for (const key of keys) {
    result[key] = roundScore(
      profiles.reduce((sum, profile) => sum + profile.scores[key], 0) / profiles.length
    );
  }
  return result;
}

function averageInstinctSegments(
  profiles: DogIntelligenceProfile[],
  instScore: number
): TraitSegment[] {
  const byKey = new Map<string, { label: string; hue: string; weight: number }>();
  for (const profile of profiles) {
    for (const segment of profile.instinctSegments) {
      const existing = byKey.get(segment.key);
      if (existing) {
        existing.weight += segment.weight;
      } else {
        byKey.set(segment.key, {
          label: segment.label,
          hue: segment.hue,
          weight: segment.weight,
        });
      }
    }
  }

  const averaged = [...byKey.entries()].map(([key, value]) => ({
    key: key as InstinctSubtype,
    label: value.label,
    hue: value.hue,
    weight: value.weight / profiles.length,
    score: instScore * (value.weight / profiles.length),
  }));

  const weightSum = averaged.reduce((sum, segment) => sum + segment.weight, 0);
  if (weightSum <= 0) return averaged;
  return averaged.map((segment) => ({
    ...segment,
    weight: segment.weight / weightSum,
    score: instScore * (segment.weight / weightSum),
  }));
}

function buildNamedCrossProxyProfiles(
  purebredProfiles: DogIntelligenceProfile[]
): DogIntelligenceProfile[] {
  const byKey = new Map<string, DogIntelligenceProfile>();
  for (const profile of purebredProfiles) {
    byKey.set(profile.breed.toLowerCase(), profile);
    for (const key of profile.breedKeys) {
      byKey.set(key.toLowerCase(), profile);
    }
  }
  const proxies: DogIntelligenceProfile[] = [];

  for (const breed of breeds) {
    if (!NAMED_CROSS_BREEDS.has(breed.name)) continue;
    const parents = NAMED_CROSS_PARENTS[breed.name] ?? [];
    const parentProfiles = parents
      .map((name) => byKey.get(name.toLowerCase()))
      .filter((profile): profile is DogIntelligenceProfile => profile !== undefined);

    if (parentProfiles.length === 0) {
      proxies.push(buildProfileForBreed(breed.name, breed.category));
      continue;
    }

    const scores = averageScores(parentProfiles);
    const socialScores = averageSocialScores(parentProfiles);
    const humanSocialScores = averageHumanSocialScores(parentProfiles);
    const agilityScores = averageAgilityScores(parentProfiles);
    const currencyScores = averageCurrencyScores(parentProfiles);
    const riskScores = averageRiskScores(parentProfiles);
    const instinctScores = averageInstinctScores(parentProfiles);
    const avgLow = Math.round(parentProfiles.reduce((s, p) => s + p.priceNzd.low, 0) / parentProfiles.length / 100) * 100;
    const avgHigh = Math.round(parentProfiles.reduce((s, p) => s + p.priceNzd.high, 0) / parentProfiles.length / 100) * 100;
    const blendedNeuro = blendTraitSegments(
      parentProfiles.map((p) => ({
        segments: p.neuroSegments,
        fraction: 1 / parentProfiles.length,
      }))
    );
    const titleParts = getBreedTitleParts(breed.name);
    const colorInfo = getBreedCoatColorInfo(breed.name, breed.category);
    proxies.push({
      breed: breed.name,
      displayBreed: titleParts.fullDisplayTitle,
      slug: toBreedSlug(breed.name),
      breedKeys: titleParts.allSearchTerms,
      rank: 0,
      sizeClass: BREED_SIZE_GRADES[breed.name] ?? parentProfiles[0]!.sizeClass,
      hypoallergenic: isBreedHypoallergenic(breed.name),
      coatColors: colorInfo.colors,
      coatColorNote: colorInfo.note,
      priceNzd: {
        low: Math.max(400, Math.round(avgLow * 0.7)),
        high: Math.max(1200, Math.round(avgHigh * 0.85)),
        mid: Math.round((Math.max(400, avgLow * 0.7) + Math.max(1200, avgHigh * 0.85)) / 2),
        note: 'Crossbreed / designer mix NZ pricing varies by generation, coat, and health testing.',
      },
      scores,
      instinctScores,
      neuroScores: averageNeuroScores(parentProfiles),
      socialScores,
      humanSocialScores,
      agilityScores,
      currencyScores,
      riskScores,
      instinctSegments: averageInstinctSegments(parentProfiles, scores.inst),
      neuroSegments:
        blendedNeuro.length > 0
          ? blendedNeuro
          : buildNeuroSegments(breed.name, breed.category, scores.neuro),
      socialSegments: buildSocialSegments(socialScores, scores.soc_dog),
      humanSocialSegments: buildHumanSocialSegments(humanSocialScores, scores.soc_human),
      agilitySegments: buildAgilitySegments(agilityScores, scores.agil),
      currencySegments: buildCurrencySegments(currencyScores),
      currencyTip: buildCurrencyMechanismTip(currencyScores, instinctScores),
      source: 'estimated',
      provenance: { iq: 'estimate', behavioural: 'derived' },
    });
  }

  return proxies;
}

export const namedCrossProxyProfiles = buildNamedCrossProxyProfiles(dogIntelligenceProfiles);
export const INTELLIGENCE_SCORE_CEILING = 10;

function computeScoreFloors(
  profiles: DogIntelligenceProfile[]
): Record<IntelligenceDimension, number> {
  const floors = {} as Record<IntelligenceDimension, number>;
  for (const dim of INTELLIGENCE_DIMENSION_KEYS) {
    floors[dim] = Math.min(...profiles.map((p) => p.scores[dim]));
  }
  return floors;
}

export const INTELLIGENCE_SCORE_FLOORS: Record<IntelligenceDimension, number> =
  computeScoreFloors(dogIntelligenceProfiles);

export function scoreBoundsFor(dimension: IntelligenceDimension): {
  floor: number;
  ceiling: number;
} {
  return { floor: INTELLIGENCE_SCORE_FLOORS[dimension], ceiling: INTELLIGENCE_SCORE_CEILING };
}

const profileByName = new Map<string, DogIntelligenceProfile>();
for (const profile of dogIntelligenceProfiles) {
  profileByName.set(profile.breed.toLowerCase(), profile);
  for (const key of profile.breedKeys) {
    profileByName.set(key.toLowerCase(), profile);
  }
}
for (const profile of namedCrossProxyProfiles) {
  profileByName.set(profile.breed.toLowerCase(), profile);
  for (const key of profile.breedKeys) {
    profileByName.set(key.toLowerCase(), profile);
  }
}

export function findIntelligenceByBreedName(name: string): DogIntelligenceProfile | undefined {
  const trimmed = name.trim();
  if (!trimmed) return undefined;
  return profileByName.get(trimmed.toLowerCase());
}

const profileBySlug = new Map<string, DogIntelligenceProfile>();
for (const profile of dogIntelligenceProfiles) {
  profileBySlug.set(profile.slug, profile);
}

export function findIntelligenceBySlug(slug: string): DogIntelligenceProfile | undefined {
  const trimmed = slug.trim().toLowerCase();
  if (!trimmed) return undefined;
  return profileBySlug.get(trimmed);
}

/** Searchable purebred list for the mix explorer (includes Coren canonical names). */
export const PUREBRED_BREEDS_FOR_MIX: { name: string; profile: DogIntelligenceProfile }[] = (() => {
  const seen = new Set<string>();
  const list: { name: string; profile: DogIntelligenceProfile }[] = [];

  for (const profile of dogIntelligenceProfiles) {
    if (!seen.has(profile.breed)) {
      seen.add(profile.breed);
      list.push({ name: profile.breed, profile });
    }
  }

  for (const entry of COREN_TOP_50) {
    if (!seen.has(entry.breed)) {
      const category = COREN_BREED_CATEGORY[entry.breed] ?? 'clingy';
      const scores = corenToFullScores(entry, entry.breed, category);
      const sizeClass = BREED_SIZE_GRADES[entry.breed] ?? 'medium';
      const hypoallergenic = isBreedHypoallergenic(entry.breed);
      const priceNzd = buildBreedNzdPrice(entry.breed, category, sizeClass, hypoallergenic);
      const instinctScores = buildInstinctScores(entry.breed, category, scores);
      const socialScores = buildSocialScores(entry.breed, category, sizeClass, scores, instinctScores);
      const humanSocialScores = buildHumanSocialScores(
        entry.breed,
        category,
        sizeClass,
        scores,
        instinctScores
      );
      const agilityScores = buildAgilityScores(
        entry.breed,
        category,
        sizeClass,
        scores,
        instinctScores
      );
      const currencyScores = buildCurrencyScores(entry.breed, category, scores, instinctScores);
      const riskScores = buildRiskScores(entry.breed, category, sizeClass, scores, instinctScores);
      const titleParts = getBreedTitleParts(entry.breed);
      const colorInfo = getBreedCoatColorInfo(entry.breed, category);
      const profile: DogIntelligenceProfile = {
        breed: entry.breed,
        displayBreed: titleParts.fullDisplayTitle,
        slug: toBreedSlug(entry.breed),
        breedKeys: titleParts.allSearchTerms,
        rank: entry.rank,
        sizeClass,
        hypoallergenic,
        coatColors: colorInfo.colors,
        coatColorNote: colorInfo.note,
        priceNzd,
        scores,
        instinctScores,
        neuroScores: buildNeuroScores(entry.breed, category, sizeClass, scores, instinctScores),
        socialScores,
        humanSocialScores,
        agilityScores,
        currencyScores,
        riskScores,
        instinctSegments: buildInstinctSegments(entry.breed, category, scores.inst, instinctScores),
        neuroSegments: buildNeuroSegments(entry.breed, category, scores.neuro),
        socialSegments: buildSocialSegments(socialScores, scores.soc_dog),
        humanSocialSegments: buildHumanSocialSegments(humanSocialScores, scores.soc_human),
        agilitySegments: buildAgilitySegments(agilityScores, scores.agil),
        currencySegments: buildCurrencySegments(currencyScores),
        currencyTip: buildCurrencyMechanismTip(currencyScores, instinctScores),
        source: 'coren',
        provenance: { iq: 'coren-based', behavioural: 'derived' },
      };
      seen.add(entry.breed);
      list.push({ name: entry.breed, profile });
    }
  }

  list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
})();

export function filterMixBreeds(query: string): { name: string; profile: DogIntelligenceProfile }[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return PUREBRED_BREEDS_FOR_MIX.filter((entry) =>
    breedMatchesAnyQueryTerm(entry.name, q, entry.profile.breedKeys)
  ).slice(0, 10);
}

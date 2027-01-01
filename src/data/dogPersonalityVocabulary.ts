/* ============================================================
   Human-mirror vocabulary for /dog-personality ("Which Dog Are You?")
   1-to-1 mapping across all 14 dimensions and 41 sub-patterns from
   dogIntelligence.ts, plus archetypes & walkthrough step copy.
   ============================================================ */

import { breedCategories, type BreedCategory } from './breeds';
import type { SizeClass } from './breedSizeGrades';
import {
  AGILITY_PATTERN_META,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  NEURO_PATTERN_META,
  RISK_FACTOR_META,
  SOCIAL_PATTERN_META,
  TRAINING_CURRENCY_META,
  type AgilityPattern,
  type HumanSocialPattern,
  type InstinctSubtype,
  type IntelligenceDimension,
  type NeuroPattern,
  type RiskFactor,
  type SocialPattern,
  type TrainingCurrency,
} from './dogIntelligence';

export interface PersonalityArchetype {
  category: BreedCategory;
  headline: string;
  blurb: string;
  badgeIcon: string;
}

export const PERSONALITY_ARCHETYPES: Record<BreedCategory, PersonalityArchetype> = {
  clingy: {
    category: 'clingy',
    headline: 'The Velcro Cuddle Bug',
    badgeIcon: '💛',
    blurb:
      'You bond hard, forgive fast, and genuinely believe the best part of any room is whoever you came with. Loyalty is your superpower — you just need people who match your warmth without letting you steamroll every boundary.',
  },
  sighthound: {
    category: 'sighthound',
    headline: 'The Elegant Couch Potato Rocket',
    badgeIcon: '🚀',
    blurb:
      'Ninety percent decorative throw cushion, ten percent Olympic sprinter. You conserve energy like a professional, then launch when something interesting moves. Soft-hearted, independent, and allergic to pointless drama.',
  },
  herding: {
    category: 'herding',
    headline: 'The Motion Control Supervisor',
    badgeIcon: '👁️',
    blurb:
      'You notice everything that moves — and feel a mild personal obligation to organise it. Focused, quick-thinking, and happiest when there is a job, a pattern, or a flock (even if the flock is just your friends at brunch).',
  },
  spitz: {
    category: 'spitz',
    headline: 'The Opinionated Free Spirit',
    badgeIcon: '❄️',
    blurb:
      'You have thoughts, you share them, and you are not especially sorry. Independent, vocal, and built for endurance — you do not need constant approval, just a fair deal and room to be yourself.',
  },
  terrier: {
    category: 'terrier',
    headline: 'The Chaos Gremlin With a Plan',
    badgeIcon: '🔥',
    blurb:
      'High drive, sharp wit, and a low tolerance for boredom. You are at your best with a puzzle to solve, a problem to dig into, or a mission that earns you something worth having. Idle hands (or paws) are not your style.',
  },
  scenthound: {
    category: 'scenthound',
    headline: 'The Nose-First Detective',
    badgeIcon: '🕵️',
    blurb:
      'Once something catches your interest, the rest of the world can wait. Food-motivated, melodramatic, and stubborn in the most charming way — you follow the trail and trust your gut over anyone\'s schedule.',
  },
  guardian: {
    category: 'guardian',
    headline: 'The Quiet Sentinel',
    badgeIcon: '🛡️',
    blurb:
      'You read the room before you enter it and take your responsibilities seriously. Protective without being performative — you would rather prevent trouble than chase it, and calm leadership beats loud panic every time.',
  },
  giant: {
    category: 'giant',
    headline: 'The Gentle Mountain',
    badgeIcon: '🏔️',
    blurb:
      'Big presence, slow decisions, deep loyalty. You are not in a rush for anyone and you do not need micromanaging — but when you commit, you commit. Your size is part of the package; your steadiness is the point.',
  },
  small: {
    category: 'small',
    headline: 'The Pocket-Sized Executive',
    badgeIcon: '👑',
    blurb:
      'Compact frame, full-size personality. You have learned that charm opens doors — and you are not above using it. You want closeness, structure, and for everyone to remember that small does not mean negligible.',
  },
};

export function getArchetypeCategoryLabel(category: BreedCategory): string {
  return breedCategories[category].label;
}

export interface PersonalityDimensionMeta {
  key: IntelligenceDimension;
  humanLabel: string;
  humanShortLabel: string;
  canineLabel: string;
  color: string;
  icon: string;
  humanDescription: string;
  highReadout: string;
  lowReadout: string;
}

const DIM_COLOR_BY_KEY = new Map(INTELLIGENCE_DIMENSIONS.map((d) => [d.key, d.color]));
const DIM_LABEL_BY_KEY = new Map(INTELLIGENCE_DIMENSIONS.map((d) => [d.key, d.label]));

const RAW_PERSONALITY_DIMENSIONS: Omit<PersonalityDimensionMeta, 'color' | 'canineLabel'>[] = [
  {
    key: 'iq',
    humanLabel: 'Book smarts & quick study',
    humanShortLabel: 'Smarts',
    icon: '🧠',
    humanDescription: 'How fast you pick up new rules, frameworks, and instructions when someone shows you once.',
    highReadout: 'absorbs new playbooks on the first try',
    lowReadout: 'learns on your own vibe and timeline',
  },
  {
    key: 'work',
    humanLabel: 'Team player & rule-following',
    humanShortLabel: 'Team',
    icon: '⚡',
    humanDescription: 'How happily you follow a group plan, take direction, and keep showing up for structured work.',
    highReadout: 'thrives on clear roles and teamwork',
    lowReadout: 'independent contractor at heart',
  },
  {
    key: 'adapt',
    humanLabel: 'Street smarts & DIY solving',
    humanShortLabel: 'DIY',
    icon: '🧩',
    humanDescription: 'Figuring out puzzles, workarounds, and unfamiliar rooms without waiting for a manual.',
    highReadout: 'solves problems before anyone reads the instructions',
    lowReadout: 'prefers a clear, predictable groove',
  },
  {
    key: 'ei',
    humanLabel: 'Empathy & room-reading',
    humanShortLabel: 'Empathy',
    icon: '💛',
    humanDescription: 'How deeply you tune into the emotional weather of your favourite people.',
    highReadout: 'picks up a mood shift from across the house',
    lowReadout: 'cool-headed and unbothered by vibe swings',
  },
  {
    key: 'si',
    humanLabel: 'Spatial radar & navigation',
    humanShortLabel: 'Radar',
    icon: '🧭',
    humanDescription: 'Tracking exits, layouts, distances, and where everybody is standing in the room.',
    highReadout: 'built-in mental floor plan everywhere you go',
    lowReadout: 'lives happily in the moment',
  },
  {
    key: 'agil',
    humanLabel: 'Athleticism & reflexes',
    humanShortLabel: 'Agility',
    icon: '💨',
    humanDescription: 'Physical bounce, coordination, and how fast you go from horizontal to full sprint.',
    highReadout: 'all springs, fast reflexes, sharp turns',
    lowReadout: 'grounded, unhurried, sturdy presence',
  },
  {
    key: 'inst',
    humanLabel: 'Core obsession intensity',
    humanShortLabel: 'Obsession',
    icon: '🎯',
    humanDescription: 'How hard you lock onto your favourite mission once a spark lights up.',
    highReadout: 'zero chill when your favourite thing appears',
    lowReadout: 'easy to redirect onto whatever is next',
  },
  {
    key: 'workload',
    humanLabel: 'Daily hustle & restlessness',
    humanShortLabel: 'Hustle',
    icon: '🥾',
    humanDescription: 'How much movement, output, and stimulation you need before your brain can finally switch off.',
    highReadout: 'needs a real daily mission to stay sane',
    lowReadout: 'certified rest-and-recharge professional',
  },
  {
    key: 'dom',
    humanLabel: 'Main-character / boss energy',
    humanShortLabel: 'Boss',
    icon: '👑',
    humanDescription: 'Comfort taking the wheel, holding opinions, and negotiating the house rules.',
    highReadout: 'quietly (or loudly) runs the room',
    lowReadout: 'happy to share the spotlight',
  },
  {
    key: 'prot',
    humanLabel: 'Inner-circle gatekeeping',
    humanShortLabel: 'Guard',
    icon: '🛡️',
    humanDescription: 'How seriously you take vetting newcomers and protecting the people you claim.',
    highReadout: 'takes circle security very personally',
    lowReadout: 'welcomes everyone like an old friend',
  },
  {
    key: 'soc_dog',
    humanLabel: 'Peer-group chaos & banter',
    humanShortLabel: 'Peers',
    icon: '🐕',
    humanDescription: 'How intense, competitive, or selective your energy gets with your own kind.',
    highReadout: 'brings bold banter and clear boundaries to peers',
    lowReadout: 'effortlessly soft and easygoing with everyone',
  },
  {
    key: 'soc_human',
    humanLabel: 'Stranger & party boundaries',
    humanShortLabel: 'Party',
    icon: '🧑',
    humanDescription: 'From golden-retriever greeting rush to aloof corner-lurker when guests walk in.',
    highReadout: 'strong opinions about unexpected guests',
    lowReadout: 'open-door warmth for pretty much anyone',
  },
  {
    key: 'neuro',
    humanLabel: 'Overthinking & stress spiral',
    humanShortLabel: 'Overthink',
    icon: '🫧',
    humanDescription: 'How loudly your nervous system loops when plans shift, phones buzz, or vibes feel tense.',
    highReadout: 'deeply sensitive radar that spirals when overloaded',
    lowReadout: 'remarkably unbothered under pressure',
  },
  {
    key: 'vocal',
    humanLabel: 'Hot takes & volume',
    humanShortLabel: 'Volume',
    icon: '🗣️',
    humanDescription: 'From silent-mystery presence to running a live commentary podcast in the group chat.',
    highReadout: 'every thought comes with sound effects',
    lowReadout: 'strong silent type — actions over noise',
  },
];

export const PERSONALITY_DIMENSIONS: PersonalityDimensionMeta[] = RAW_PERSONALITY_DIMENSIONS.map(
  (dim) => ({
    ...dim,
    color: DIM_COLOR_BY_KEY.get(dim.key) ?? '#2d4a2d',
    canineLabel: DIM_LABEL_BY_KEY.get(dim.key) ?? dim.key,
  })
);

export const PERSONALITY_DIMENSION_MAP = new Map<IntelligenceDimension, PersonalityDimensionMeta>(
  PERSONALITY_DIMENSIONS.map((d) => [d.key, d])
);

export interface PersonalitySubMeta<K extends string> {
  key: K;
  humanLabel: string;
  canineLabel: string;
  hue: string;
  humanDescription: string;
}

function buildSubMeta<K extends string>(
  source: { key: K; label: string; hue: string; description: string }[],
  overrides: Record<K, { humanLabel: string; humanDescription: string }>
): PersonalitySubMeta<K>[] {
  return source.map((item) => ({
    key: item.key,
    canineLabel: item.label,
    hue: item.hue,
    humanLabel: overrides[item.key].humanLabel,
    humanDescription: overrides[item.key].humanDescription,
  }));
}

export const PERSONALITY_INSTINCT_META = buildSubMeta<InstinctSubtype>(INSTINCT_SUBTYPE_META, {
  herding_eye: {
    humanLabel: 'Group-chat organiser',
    humanDescription: 'Tracks everyone\'s moving parts and gently (or intensely) steers the plan into order.',
  },
  chase: {
    humanLabel: 'Shiny-object sprinter',
    humanDescription: 'Zero hesitation when something exciting flashes past — lock on and launch.',
  },
  scent: {
    humanLabel: 'Rabbit-hole detective',
    humanDescription: 'Follows one intriguing clue or niche obsession until the rest of the world fades out.',
  },
  guard: {
    humanLabel: 'Perimeter sentinel',
    humanDescription: 'Notices the unlocked door, the weird noise, and the friend who needs backup.',
  },
  retrieve: {
    humanLabel: 'Helpful gifter & fetcher',
    humanDescription: 'Shows love by bringing solutions, snacks, links, and good vibes straight to your hand.',
  },
  hunt_dig: {
    humanLabel: 'Relentless troubleshooter',
    humanDescription: 'Cannot rest until the mystery is dug up, debugged, or solved from the roots.',
  },
  sled_endurance: {
    humanLabel: 'Long-haul marathoner',
    humanDescription: 'Built for steady stamina, self-reliance, and going the distance on your own terms.',
  },
  companion: {
    humanLabel: 'Velcro bestie',
    humanDescription: 'People first, always — your favourite hobby is simply being in the room with your crew.',
  },
});

export const PERSONALITY_AGILITY_META = buildSubMeta<AgilityPattern>(AGILITY_PATTERN_META, {
  point_crouch: {
    humanLabel: 'Laser-focus freeze',
    humanDescription: 'Can go from full speed to dead-still stealth concentration in half a second.',
  },
  nimble_acrobatic: {
    humanLabel: 'Nimble improviser',
    humanDescription: 'Quick pivots, tight turns, and graceful last-second saves.',
  },
  burst_sprint: {
    humanLabel: 'All-out sprinter',
    humanDescription: 'Explosive short-burst energy — 100% effort right out of the gate.',
  },
  endurance_trot: {
    humanLabel: 'Steady cruiser',
    humanDescription: 'Economical all-day rhythm built for long trips and sustained focus.',
  },
  heavy_grounded: {
    humanLabel: 'Unshakable anchor',
    humanDescription: 'Slow to rush, hard to rattle — radiates grounded, sturdy calm.',
  },
});

export const PERSONALITY_NEURO_META = buildSubMeta<NeuroPattern>(NEURO_PATTERN_META, {
  separation: {
    humanLabel: 'FOMO when left out',
    humanDescription: 'Feels the sting sharply when separated from your favourite people.',
  },
  hyper_vigilant: {
    humanLabel: 'Always scanning ahead',
    humanDescription: 'Mental tabs constantly open checking for what could go sideways.',
  },
  handler_sensitive: {
    humanLabel: 'Micro-tone sponge',
    humanDescription: 'Reads a tiny sigh or delayed text like it\'s a full weather report.',
  },
  anxious_attachment: {
    humanLabel: 'Check-in reassurance loop',
    humanDescription: 'Loves being close and feels unsettled until everyone is clearly on good terms.',
  },
  fixation_loop: {
    humanLabel: 'Can\'t-drop-it rumination',
    humanDescription: 'Once your brain locks onto a detail or problem, letting go takes serious effort.',
  },
  frenetic_arousal: {
    humanLabel: 'Can\'t-stop-spinning buzz',
    humanDescription: 'Feeds off room excitement and struggles to find the brake pedal afterward.',
  },
  frustration_reactive: {
    humanLabel: 'Boredom blowups',
    humanDescription: 'Gets spicy, restless, or chaotic when you have zero outlets for your drive.',
  },
  barrier_frustration: {
    humanLabel: 'Red-tape impatience',
    humanDescription: 'Nothing spikes your pulse faster than being stuck behind a rule or slow line.',
  },
  territorial_vigilance: {
    humanLabel: 'Space-protector alert',
    humanDescription: 'On high alert whenever someone crosses uninvited into your sanctuary.',
  },
  noise_reactive: {
    humanLabel: 'Sudden-chaos startle',
    humanDescription: 'Loud surprises, unexpected bangs, or frantic energy hit your nerves directly.',
  },
  fear_reactive: {
    humanLabel: 'Cautious retreat mode',
    humanDescription: 'Pulls back, freezes, or gets defensive first when something feels unsafe.',
  },
});

export const PERSONALITY_PEER_SOCIAL_META = buildSubMeta<SocialPattern>(SOCIAL_PATTERN_META, {
  soft_tolerance: {
    humanLabel: 'Total pushover / peacemaker',
    humanDescription:
      'Absorbs awkward vibes and yields your space way too easily rather than calling out rude behaviour.',
  },
  clumsy_exuberance: {
    humanLabel: 'Over-eager hype friend',
    humanDescription: 'Shows up with massive enthusiasm and zero sense of personal bubble.',
  },
  rough_play: {
    humanLabel: 'Rowdy banter energy',
    humanDescription: 'Loves boisterous roasting, competitive games, and lively chaos.',
  },
  shoulder_barging: {
    humanLabel: 'Subtle power-move vibe',
    humanDescription: 'Confidently nudges into the centre of the conversation to claim space.',
  },
  mounting_humping: {
    humanLabel: 'Status-check challenger',
    humanDescription: 'Tests the pecking order when nobody else is stepping up to lead.',
  },
  eye_lock_stare: {
    humanLabel: 'Unblinking intensity',
    humanDescription: 'Holds laser eye contact that makes people wonder what you\'re plotting.',
  },
  herding_nip: {
    humanLabel: 'Micromanaging nudger',
    humanDescription: 'Corrects the group\'s pace when friends start drifting off-script.',
  },
  resource_space_guard: {
    humanLabel: 'Don\'t-touch-my-stuff',
    humanDescription: 'Generous in spirit, fiercely protective of favourite snacks, seats, and projects.',
  },
  same_sex_friction: {
    humanLabel: 'Selective peer chemistry',
    humanDescription: 'Chooses close rivals carefully — respects equals, intolerant of fakes.',
  },
});

export const PERSONALITY_GUEST_SOCIAL_META = buildSubMeta<HumanSocialPattern>(
  HUMAN_SOCIAL_PATTERN_META,
  {
    soft_handler_openness: {
      humanLabel: 'Overly trusting / people-pleaser',
      humanDescription:
        'Welcomes everyone instantly and tolerates way too much crowding before setting a boundary.',
    },
    jumping_barging: {
      humanLabel: 'Loud entrance energy',
      humanDescription: 'Greets arrivals at full enthusiasm before anyone sets their bag down.',
    },
    demanding_attention: {
      humanLabel: 'Subtle-as-a-brick nudge',
      humanDescription: 'Will happily hover until you finally look up and engage.',
    },
    stranger_aloofness: {
      humanLabel: 'Polite cool reserve',
      humanDescription: 'Observes new people from a comfortable distance before warming up.',
    },
    territorial_barrier: {
      humanLabel: 'Door-duty skeptic',
      humanDescription: 'Suspicious of unannounced drop-ins and surprise phone calls.',
    },
    handling_sensitivity: {
      humanLabel: 'Personal-space purist',
      humanDescription: 'Unasked-for hugs or crowding? Hard pass until trust is earned.',
    },
    herding_crowd_control: {
      humanLabel: 'Party-flow director',
      humanDescription: 'Quietly corrals stray guests, refills bowls, and keeps the room moving.',
    },
  }
);

export const PERSONALITY_CURRENCY_META = buildSubMeta<TrainingCurrency>(TRAINING_CURRENCY_META, {
  food: {
    humanLabel: 'Snacks & good treats',
    humanDescription: 'A great meal, coffee run, or pastry solves at least 80% of your problems.',
  },
  access: {
    humanLabel: 'Freedom & green lights',
    humanDescription: 'Autonomy, open doors, and spontaneous freedom beat fancy perks every time.',
  },
  affection: {
    humanLabel: 'Warm praise & closeness',
    humanDescription: 'Genuine appreciation and a sincere hug recharge your whole week.',
  },
  play_retrieve: {
    humanLabel: 'Games & friendly competition',
    humanDescription: 'Turn it into a fun challenge or volley and you are instantly locked in.',
  },
  job_task: {
    humanLabel: 'Worthy missions & craft',
    humanDescription: 'The satisfaction of doing meaningful work well is its own reward.',
  },
  space_relief: {
    humanLabel: 'Peace, quiet & solo time',
    humanDescription: 'Letting you decompress alone is the highest form of love.',
  },
});

export const PERSONALITY_RISK_META = buildSubMeta<RiskFactor>(RISK_FACTOR_META, {
  wandering: {
    humanLabel: 'Wanderlust / vanishing act',
    humanDescription: 'Tends to go off-grid on spontaneous detours the second a gate is left open.',
  },
  scavenging: {
    humanLabel: 'Impulse snack / thrift gremlin',
    humanDescription: 'Tries questionable street food, late-night snacks, or curious finds without hesitating.',
  },
  wildlife: {
    humanLabel: 'Side-quest distraction',
    humanDescription: 'Drops everything mid-walk to investigate a dramatic rumour or shiny tangent.',
  },
  chewing: {
    humanLabel: 'Fidget / chaos when bored',
    humanDescription: 'Restless hands rearranging, tinkering, or causing minor mayhem when under-stimulated.',
  },
  possession: {
    humanLabel: 'Hoarding favourite finds',
    humanDescription: 'Claims the best hoodie, mug, chair, or project and refuses to negotiate.',
  },
});

export const PERSONALITY_SIZE_META: Record<
  SizeClass,
  { humanLabel: string; presenceTag: string }
> = {
  toy: { humanLabel: 'Pocket Icon', presenceTag: 'Small & mighty' },
  small: { humanLabel: 'Compact Firecracker', presenceTag: 'Easy to bring' },
  medium: { humanLabel: 'Classic All-Rounder', presenceTag: 'Just right' },
  large: { humanLabel: 'Big Heart & Frame', presenceTag: 'Room presence' },
  giant: { humanLabel: 'Gentle Giant', presenceTag: 'Unmissable' },
};

export const PERSONALITY_STEPS = [
  {
    id: 'presence',
    title: 'Presence & aesthetic',
    icon: '✨',
    prompt: 'What physical vibe, coat aesthetic, and lineage fits your spirit?',
  },
  {
    id: 'colors',
    title: 'Coat colour',
    icon: '🎨',
    prompt: 'What coat colours match your vibe? Pick one or more — or skip for any colour.',
  },
  {
    id: 'battery',
    title: 'Daily battery & obsession',
    icon: '🥾',
    prompt: 'Set your daily hustle bracket and how intensely you lock onto passions.',
  },
  {
    id: 'obsessions',
    title: 'Core obsessions',
    icon: '🎯',
    prompt: 'Which natural obsessions drive your curiosity when nobody is watching?',
  },
  {
    id: 'mind',
    title: 'Smarts, empathy & radar',
    icon: '🧠',
    prompt: 'Dial in your book smarts, DIY solving, emotional radar, and spatial awareness.',
  },
  {
    id: 'energy',
    title: 'Boss, guard & volume',
    icon: '👑',
    prompt: 'How much main-character energy, inner-circle gatekeeping, and volume do you bring?',
  },
  {
    id: 'movement',
    title: 'Movement & athletic vibe',
    icon: '💨',
    prompt: 'Set your agility range, then tune the physical rhythm that feels most like you.',
  },
  {
    id: 'overthinking',
    title: 'Overthinking & stress quirks',
    icon: '🫧',
    prompt: 'Set your overall stress sensitivity, then pinpoint which quirks actually show up.',
  },
  {
    id: 'social',
    title: 'Peer & party dynamics',
    icon: '🤝',
    prompt: 'How do you handle close peer banter versus unexpected guests and strangers?',
  },
  {
    id: 'motivations',
    title: 'Motivations & guilty pleasures',
    icon: '🎉',
    prompt: 'Fine-tune teamwork, what genuinely bribes you, and your chaotic vices.',
  },
] as const;

export type PersonalityStepId = (typeof PERSONALITY_STEPS)[number]['id'];

export const HUSTLE_PRESETS = [
  { label: 'Couch philosopher', sublabel: '1.0–4.0', low: 1, high: 4 },
  { label: 'Steady 9-to-5er', sublabel: '4.0–5.5', low: 4, high: 5.5 },
  { label: 'Active adventurer', sublabel: '5.5–7.0', low: 5.5, high: 7 },
  { label: "Can't-sit-still", sublabel: '7.0–10', low: 7, high: 10 },
];

export const OBSESSION_PRESETS = [
  { label: 'Chill dabbler', sublabel: '1.0–5.0', low: 1, high: 5 },
  { label: 'Selectively hooked', sublabel: '5.0–7.5', low: 5, high: 7.5 },
  { label: 'Zero chill', sublabel: '7.5–10', low: 7.5, high: 10 },
];

export function getHumanDimLabel(key: IntelligenceDimension): string {
  return PERSONALITY_DIMENSION_MAP.get(key)?.humanLabel ?? key;
}

export function getHumanSegmentLabel(dim: IntelligenceDimension, key: string): string | undefined {
  switch (dim) {
    case 'inst':
      return PERSONALITY_INSTINCT_META.find((m) => m.key === key)?.humanLabel;
    case 'agil':
      return PERSONALITY_AGILITY_META.find((m) => m.key === key)?.humanLabel;
    case 'neuro':
      return PERSONALITY_NEURO_META.find((m) => m.key === key)?.humanLabel;
    case 'soc_dog':
      return PERSONALITY_PEER_SOCIAL_META.find((m) => m.key === key)?.humanLabel;
    case 'soc_human':
      return PERSONALITY_GUEST_SOCIAL_META.find((m) => m.key === key)?.humanLabel;
    default:
      return undefined;
  }
}

export function getHumanCurrencyLabel(key: TrainingCurrency): string {
  return PERSONALITY_CURRENCY_META.find((m) => m.key === key)?.humanLabel ?? key;
}

export function getHumanRiskLabel(key: RiskFactor): string {
  return PERSONALITY_RISK_META.find((m) => m.key === key)?.humanLabel ?? key;
}

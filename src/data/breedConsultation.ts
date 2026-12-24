import {
  getRiskLevel,
  HUMAN_SOCIAL_PATTERN_META,
  NEURO_PATTERN_META,
  RISK_FACTOR_META,
  SOCIAL_PATTERN_META,
  type DogIntelligenceProfile,
} from './dogIntelligence';

export type ExerciseBand = 'minimal' | 'one' | 'one-long' | 'two' | 'two-plus-job';

export interface ExercisePrescription {
  band: ExerciseBand;
  headline: string;
  detail: string;
  spaceNote?: string;
}

export interface LifestyleTag {
  key: string;
  label: string;
  reason: string;
}

export type PreventionTiming = 'puppy' | 'adolescence' | 'ongoing';

export interface PreventionItem {
  key: string;
  title: string;
  timing: PreventionTiming;
  action: string;
}

/**
 * Plain-language daily exercise prescription anchored to Warwick's workload rule:
 * < 4 = no set walk required · 4 = 1 walk/day · 8 = 2 walks/day.
 */
export function getExercisePrescription(
  workload: number,
  retrieveScore: number,
  chaseScore: number
): ExercisePrescription {
  let band: ExerciseBand;
  let headline: string;
  let detail: string;

  if (workload < 4.0) {
    band = 'minimal';
    headline = 'No set walk required';
    detail = 'Daily sniff/garden time and short light enrichment are enough for most days.';
  } else if (workload < 5.5) {
    band = 'one';
    headline = '1 walk a day';
    detail = 'Roughly 30–45 minutes of structured walking plus light household enrichment.';
  } else if (workload < 7.0) {
    band = 'one-long';
    headline = '1 long walk a day';
    detail = 'Around 60 minutes of purposeful outing, ideally paired with a short training or sniff session.';
  } else if (workload < 8.5) {
    band = 'two';
    headline = '2 walks a day';
    detail = 'Needs two reliable outings plus a daily structured job or mental tasking to stay settled.';
  } else {
    band = 'two-plus-job';
    headline = '2 walks + a real job';
    detail = 'High-engine worker: stock, sport, field work, or daily structured tasking plus an explicit off-switch.';
  }

  const spaceNote =
    retrieveScore >= 7.0 || chaseScore >= 7.0
      ? 'If you have open space (paddock or large yard), structured fetch/retrieve or chase outlets can replace one walk.'
      : undefined;

  return { band, headline, detail, spaceNote };
}

export function getCompanionScore(profile: DogIntelligenceProfile): number {
  return profile.instinctScores.companion ?? 0;
}

export function getAdvantages(profile: DogIntelligenceProfile): string[] {
  const s = profile.scores;
  const inst = profile.instinctScores;
  const items: string[] = [];

  if (s.work >= 8.0) items.push(`Highly biddable and responsive (Working ${s.work.toFixed(1)}/10)`);
  if (s.iq >= 8.0) items.push(`Fast command learner (Overall IQ ${s.iq.toFixed(1)}/10)`);
  if (s.ei >= 8.3) items.push(`Deeply people-attuned (Emotional ${s.ei.toFixed(1)}/10)`);
  if (inst.companion >= 8.2) items.push(`Strong companion focus (${inst.companion.toFixed(1)}/10)`);
  if (s.soc_human <= 3.0) items.push(`Warm, easygoing with visitors (Human friction ${s.soc_human.toFixed(1)}/10)`);
  if (s.soc_dog <= 3.0) items.push(`Soft, tolerant with other dogs (Dog friction ${s.soc_dog.toFixed(1)}/10)`);
  if (s.agil >= 8.6) items.push(`Athletic, fast & coordinated (Agility ${s.agil.toFixed(1)}/10)`);
  if (s.workload < 4.5) items.push(`Easy household off-switch (Workload ${s.workload.toFixed(1)}/10)`);
  if (s.vocal <= 4.0) items.push(`Quiet household baseline (Vocal ${s.vocal.toFixed(1)}/10)`);
  if (profile.hypoallergenic) items.push('Low-shedding / hypoallergenic-friendly coat');

  if (items.length === 0) {
    const topInst = profile.instinctSegments[0];
    if (topInst) items.push(`Strong natural ${topInst.label.toLowerCase()} capability`);
    items.push(`Balanced temperament profile (${profile.sizeClass} frame)`);
  }

  return items.slice(0, 4);
}

export function getLifestyleTags(profile: DogIntelligenceProfile): LifestyleTag[] {
  const s = profile.scores;
  const inst = profile.instinctScores;
  const agil = profile.agilityScores;
  const tags: LifestyleTag[] = [];

  if ((inst.herding_eye >= 7.5 || inst.sled_endurance >= 7.5) && s.workload >= 7.5) {
    tags.push({
      key: 'farm',
      label: 'Farm / station',
      reason: 'Built for sustained outdoor stock, endurance, or property work.',
    });
  }
  if (inst.scent >= 8.0 || inst.retrieve >= 8.0 || agil.point_crouch >= 8.0) {
    tags.push({
      key: 'hunting',
      label: 'Hunting / gundog',
      reason: 'Strong scent, retrieve, or pointing precision suited to NZ field work.',
    });
  }
  if (agil.endurance_trot >= 7.8 && s.agil >= 7.5) {
    tags.push({
      key: 'running',
      label: 'Running / hiking partner',
      reason: 'Economical ground-covering stride and strong physical coordination.',
    });
  }
  if (
    s.soc_human <= 3.5 &&
    s.soc_dog <= 4.0 &&
    (profile.humanSocialScores.herding_crowd_control ?? 0) < 6.5
  ) {
    tags.push({
      key: 'family',
      label: 'Family with kids',
      reason: 'Soft visitor/dog tolerance with lower herding-nip risk.',
    });
  }
  if (
    (profile.sizeClass === 'toy' ||
      profile.sizeClass === 'small' ||
      profile.sizeClass === 'medium') &&
    s.workload < 5.5 &&
    s.vocal < 6.0
  ) {
    tags.push({
      key: 'apartment',
      label: 'Apartment / unit friendly',
      reason: 'Manageable size, lower daily workload, and moderate noise baseline.',
    });
  }
  if (s.agil >= 8.5 && s.work >= 7.5) {
    tags.push({
      key: 'sport',
      label: 'Dog sport',
      reason: 'Combines high agility/coordination with strong handler responsiveness.',
    });
  }
  if (inst.companion >= 8.0 && s.workload <= 6.2) {
    tags.push({
      key: 'companion',
      label: 'Home companion',
      reason: 'High bonding focus without extreme working-dog task demand.',
    });
  }

  return tags;
}

export function getPreventionChecklist(profile: DogIntelligenceProfile): PreventionItem[] {
  const items: PreventionItem[] = [];

  // Risk watchouts >= Moderate
  const topRisks = [...RISK_FACTOR_META]
    .filter((m) => getRiskLevel(profile.riskScores[m.key]) !== 'low')
    .sort((a, b) => profile.riskScores[b.key] - profile.riskScores[a.key])
    .slice(0, 3);

  for (const risk of topRisks) {
    const score = profile.riskScores[risk.key];
    const isHigh = getRiskLevel(score) === 'high';
    if (risk.key === 'wandering') {
      items.push({
        key: `risk-${risk.key}`,
        title: `Gates, fencing & recall (${isHigh ? 'High' : 'Mod'} ${score.toFixed(1)})`,
        timing: 'puppy',
        action: 'Proof thresholds early and use long-line recall before any off-leash freedom.',
      });
    } else if (risk.key === 'scavenging') {
      items.push({
        key: `risk-${risk.key}`,
        title: `Leave-it & poison vigilance (${isHigh ? 'High' : 'Mod'} ${score.toFixed(1)})`,
        timing: 'puppy',
        action: 'Train rock-solid "leave it" / trade and keep beach/bait zones managed on lead.',
      });
    } else if (risk.key === 'wildlife') {
      items.push({
        key: `risk-${risk.key}`,
        title: `Wildlife / stock impulse control (${isHigh ? 'High' : 'Mod'} ${score.toFixed(1)})`,
        timing: 'adolescence',
        action: 'Maintain distance from birds, stock, and coastal wildlife; reinforce instant recall.',
      });
    } else if (risk.key === 'chewing') {
      items.push({
        key: `risk-${risk.key}`,
        title: `Legal chew outlets & crate rest (${isHigh ? 'High' : 'Mod'} ${score.toFixed(1)})`,
        timing: 'puppy',
        action: 'Prevent boredom chewing with structured mental work, Kongs, and scheduled downtime.',
      });
    } else if (risk.key === 'possession') {
      items.push({
        key: `risk-${risk.key}`,
        title: `Resource trade & handling rules (${isHigh ? 'High' : 'Mod'} ${score.toFixed(1)})`,
        timing: 'puppy',
        action: 'Teach clean drop/trade from day one; never snatch chews without a fair exchange.',
      });
    }
  }

  // Top neuro/stress pattern
  const topNeuro = [...NEURO_PATTERN_META].sort(
    (a, b) => (profile.neuroScores[b.key] ?? 0) - (profile.neuroScores[a.key] ?? 0)
  )[0];
  if (topNeuro && (profile.neuroScores[topNeuro.key] ?? 0) >= 6.5) {
    items.push({
      key: `neuro-${topNeuro.key}`,
      title: `Manage ${topNeuro.label.toLowerCase()} (${profile.neuroScores[topNeuro.key].toFixed(1)})`,
      timing: 'ongoing',
      action: topNeuro.description,
    });
  }

  // Dog / human friction watchouts
  const topDogSoc = [...SOCIAL_PATTERN_META]
    .filter((m) => m.key !== 'soft_tolerance')
    .sort((a, b) => (profile.socialScores[b.key] ?? 0) - (profile.socialScores[a.key] ?? 0))[0];
  if (topDogSoc && profile.scores.soc_dog >= 6.0 && (profile.socialScores[topDogSoc.key] ?? 0) >= 6.0) {
    items.push({
      key: `soc-dog-${topDogSoc.key}`,
      title: `Curb ${topDogSoc.label.toLowerCase()} with dogs`,
      timing: 'adolescence',
      action: 'Interrupt escalation early; favour calm parallel walks over chaotic dog-park play.',
    });
  }

  const topHumanSoc = [...HUMAN_SOCIAL_PATTERN_META]
    .filter((m) => m.key !== 'soft_handler_openness')
    .sort(
      (a, b) =>
        (profile.humanSocialScores[b.key] ?? 0) - (profile.humanSocialScores[a.key] ?? 0)
    )[0];
  if (
    topHumanSoc &&
    profile.scores.soc_human >= 5.5 &&
    (profile.humanSocialScores[topHumanSoc.key] ?? 0) >= 6.0
  ) {
    items.push({
      key: `soc-human-${topHumanSoc.key}`,
      title: `Manage ${topHumanSoc.label.toLowerCase()} with people`,
      timing: 'ongoing',
      action: 'Set clear door/visitor routines before guests enter.',
    });
  }

  return items.slice(0, 5);
}

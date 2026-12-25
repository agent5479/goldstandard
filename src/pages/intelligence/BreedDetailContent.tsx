import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { guideHref } from '@shared/guideHref';
import BreedPhoto from '../../components/BreedPhoto';
import { breedCategories } from '../../data/breeds';
import {
  getAdvantages,
  getCompanionScore,
  getExercisePrescription,
  getLifestyleTags,
  getPreventionChecklist,
} from '../../data/breedConsultation';
import {
  AGILITY_PATTERN_META,
  findIntelligenceByBreedName,
  formatNzdFull,
  getNeuroPatternSignals,
  getRiskLevel,
  HUMAN_SOCIAL_PATTERN_META,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  NEURO_PATTERN_META,
  RISK_FACTOR_META,
  scoreBoundsFor,
  SOCIAL_PATTERN_META,
  TRAINING_CURRENCY_META,
  type DogIntelligenceProfile,
  type HumanSocialPattern,
  type NeuroPattern,
  type SocialPattern,
  type TraitSegment,
  VOCAL_HUE,
} from '../../data/dogIntelligence';
import {
  getRehabilitationPlaybook,
  REHABILITATION_PATH_LABELS,
} from '../../data/rehabilitationPlaybooks';
import { getSymptomsForPattern } from '../../data/symptomExpressions';
import {
  findBreedByName,
  getBreedAxisProfile,
  getBreedClientMixTraitLabel,
  getBreedNeuroticismPropensityDetail,
  getBreedSizeClass,
  getBreedSuggestedProfileTags,
  NEUROTICISM_LABELS,
  NEUROTICISM_VARIANT,
  type TraitAxis,
} from '../../data/breedTraits';
import {
  getBreedLifePhaseNotes,
  getBreedSensitivityDetail,
  getBreedSensitivitySummary,
} from '../../data/breedSensitivityResolvers';
import { SIZE_CLASS_META } from '../../data/breedSizeGrades';
import { getTraitIntensityStyle } from '../../utils/scoreSpectrum';
import TrainingLeverageCard from './TrainingLeverageCard';

export function resolveBreedForDetail(breedName: string, breedKeys: string[] = []) {
  return (
    findBreedByName(breedName) ??
    breedKeys.map((key) => findBreedByName(key)).find(Boolean)
  );
}

export function resolveIntelligenceProfile(breedName: string, breedKeys: string[] = []) {
  return (
    findIntelligenceByBreedName(breedName) ??
    breedKeys.map((key) => findIntelligenceByBreedName(key)).find(Boolean)
  );
}

interface BreedDetailContentProps {
  breedName: string;
  breedKeys?: string[];
}

function DetailCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="intelligence-breed-detail-card">
      <h4 className="intelligence-breed-detail-card-title">{title}</h4>
      <div className="intelligence-breed-detail-card-body">{children}</div>
    </article>
  );
}

function AxisCard({ breed, axis, title }: { breed: NonNullable<ReturnType<typeof resolveBreedForDetail>>; axis: TraitAxis; title: string }) {
  return (
    <DetailCard title={title}>
      <p>{getBreedAxisProfile(breed, axis)}</p>
    </DetailCard>
  );
}

function SegmentCardContent({
  segments,
  totalScore,
  dimension,
  showOverall = true,
  minLegendWeight = 0,
}: {
  segments: TraitSegment[];
  totalScore: number;
  dimension: 'inst' | 'neuro' | 'soc_dog' | 'soc_human' | 'agil';
  showOverall?: boolean;
  /** Hide legend rows below this weight (e.g. 0.05 for stress card). */
  minLegendWeight?: number;
}) {
  if (segments.length === 0) {
    return <p className="intelligence-breed-detail-card-empty">No breakdown available.</p>;
  }

  const bounds = scoreBoundsFor(dimension);
  const barWidth = totalScore * 10;
  const legendSegments = [...segments]
    .filter((seg) => seg.weight >= minLegendWeight)
    .sort((a, b) => b.weight - a.weight);

  return (
    <>
      {showOverall && (
        <p className="intelligence-breed-detail-card-score">
          Overall: <strong>{totalScore.toFixed(2)}/10</strong>
        </p>
      )}
      <div
        className="intelligence-breed-detail-combo-bar"
        aria-label={segments
          .map((s) => `${s.label} ${(s.weight * 100).toFixed(0)}% at ${s.score.toFixed(2)}`)
          .join('; ')}
      >
        <div className="intelligence-bar-bg intelligence-breed-detail-combo-bar-bg">
          <div className="intelligence-bar-segments" style={{ width: `${barWidth}%` }}>
            {segments.map((seg) => (
              <div
                key={String(seg.key)}
                className="intelligence-bar-segment"
                style={{
                  flex: seg.weight,
                  background: getTraitIntensityStyle(seg.hue, seg.score, bounds).barFill,
                }}
                title={`${seg.label}: ${seg.score.toFixed(2)}`}
              />
            ))}
          </div>
        </div>
      </div>
      <ul className="intelligence-breed-detail-segment-legend">
        {legendSegments.map((seg) => (
          <li key={String(seg.key)} className="intelligence-breed-detail-segment-legend-item">
            <span
              className="intelligence-breed-detail-segment-dot"
              style={{ background: getTraitIntensityStyle(seg.hue, seg.score, bounds).barFill }}
            />
            <span className="intelligence-breed-detail-segment-legend-label">{seg.label}</span>
            <span className="intelligence-breed-detail-segment-weight">
              ({Math.round(seg.weight * 100)}%)
            </span>
            {Math.abs(seg.score - totalScore) > 0.05 && (
              <span className="intelligence-breed-detail-segment-legend-score">
                {seg.score.toFixed(2)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function StressCard({
  segments,
  totalScore,
  neuroScores,
  neuroDetail,
  neuroScore,
  isEstimated,
  breedName,
}: {
  segments: TraitSegment[];
  totalScore: number;
  neuroScores?: Record<NeuroPattern, number>;
  neuroDetail: ReturnType<typeof getBreedNeuroticismPropensityDetail>;
  neuroScore: number | undefined;
  isEstimated: boolean;
  breedName?: string;
}) {
  const dominantPatterns = segments
    .filter((seg) => seg.weight >= 0.08)
    .map((seg) => seg.key as NeuroPattern);

  const seenLabels = new Set<string>();
  const suggestedTags = breedName ? getBreedSuggestedProfileTags(breedName) : [];
  const showLivingModeCallout =
    suggestedTags.includes('clingy') || suggestedTags.includes('anxious');

  return (
    <DetailCard title="😵‍💫 Stress pattern composition and propensity">
      {neuroDetail && (
        <div className="intelligence-breed-detail-neuro-inline">
          <p className="intelligence-breed-detail-neuro-level">
            <span
              className={`intelligence-breed-detail-neuro-badge intelligence-breed-detail-neuro-badge--${NEUROTICISM_VARIANT[neuroDetail.level]}`}
            >
              {neuroDetail.label}
            </span>
          </p>
          <p className="intelligence-breed-detail-neuro-note">{neuroDetail.note}</p>
        </div>
      )}
      {neuroScore !== undefined && (
        <p className="intelligence-breed-detail-card-score">
          Table estimate: <strong>{neuroScore.toFixed(2)}/10</strong>
          {isEstimated ? ' (category-based)' : ''} — baseline propensity; handler-attuned breeds can spike
          higher when structure or warmth is inconsistent.
        </p>
      )}
      <SegmentCardContent
        segments={segments}
        totalScore={totalScore}
        dimension="neuro"
        showOverall={neuroScore === undefined}
        minLegendWeight={0.05}
      />
      {neuroScores && (
        <div className="intelligence-neuro-all-wrap">
          <p className="intelligence-breed-detail-neuro-baseline-hint">
            All 11 sub-categories (1–10) — working traits like sensitivity or vigilance stay constructive with clear structure:
          </p>
          <ul className="intelligence-instinct-all-list" aria-label="All neuroticism sub-category scores">
            {[...NEURO_PATTERN_META]
              .sort((a, b) => neuroScores[b.key] - neuroScores[a.key])
              .map((meta) => {
                const val = neuroScores[meta.key];
                return (
                  <li key={meta.key} className="intelligence-instinct-all-row" title={meta.description}>
                    <span className="intelligence-instinct-all-label">{meta.label}</span>
                    <span className="intelligence-instinct-all-track" aria-hidden="true">
                      <span
                        className="intelligence-instinct-all-fill"
                        style={{ width: `${val * 10}%`, background: meta.hue }}
                      />
                    </span>
                    <span className="intelligence-instinct-all-val">{val.toFixed(2)}</span>
                  </li>
                );
              })}
          </ul>
        </div>
      )}
      {dominantPatterns.length > 0 && (
        <div className="intelligence-breed-detail-expressions">
          <p className="intelligence-breed-detail-expressions-title">Patterns &amp; rehabilitation</p>
          <p className="intelligence-breed-detail-neuro-baseline-hint">
            Confirm <Link to={guideHref('behavior-driver-calibration')}>drivers</Link> first — propensity is not a confirmed loop.
          </p>
          <ul className="intelligence-breed-detail-expressions-list">
            {dominantPatterns.map((pattern) => {
              const playbook = getRehabilitationPlaybook(pattern);
              const patternSignals = getNeuroPatternSignals(pattern);
              const symptoms = getSymptomsForPattern(pattern);
              const mergedHints: { key: string; label: string; anchor: string }[] = [];

              for (const sig of patternSignals) {
                const norm = sig.label.toLowerCase();
                if (!seenLabels.has(norm)) {
                  seenLabels.add(norm);
                  mergedHints.push({
                    key: `sig-${sig.label}`,
                    label: sig.label,
                    anchor: sig.guideAnchor.replace(/^#/, ''),
                  });
                }
              }
              for (const sym of symptoms) {
                const norm = sym.label.toLowerCase();
                if (!seenLabels.has(norm) && mergedHints.length < 4) {
                  seenLabels.add(norm);
                  mergedHints.push({
                    key: `sym-${sym.id}`,
                    label: sym.label,
                    anchor: sym.guideAnchor,
                  });
                }
              }

              return (
                <li key={pattern}>
                  <strong>{playbook.label}</strong>{' '}
                  <span className="intelligence-breed-detail-rehab-path">
                    ({REHABILITATION_PATH_LABELS[playbook.path]})
                  </span>
                  — {playbook.substitution.slice(0, 120)}
                  {playbook.substitution.length > 120 ? '…' : ''}{' '}
                  <Link to={guideHref(playbook.primaryGuideAnchor)}>Playbook →</Link>
                  {mergedHints.length > 0 && (
                    <ul className="intelligence-breed-detail-symptom-hints">
                      {mergedHints.map((h) => (
                        <li key={h.key}>
                          <Link to={guideHref(h.anchor)}>{h.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {showLivingModeCallout && (
        <p className="intelligence-breed-detail-living-mode-hint">
          Velcro types: distinguish{' '}
          <Link to={guideHref('context-of-contact')}>training mode vs living mode</Link> contact — structure
          on outings, trust lean at rest.
        </p>
      )}
    </DetailCard>
  );
}

function SensitivitiesCard({ breedName }: { breedName: string }) {
  const summary = getBreedSensitivitySummary(breedName);
  const details = getBreedSensitivityDetail(breedName);

  return (
    <DetailCard title="🎚 Common sensitivities & triggers">
      <p className="intelligence-breed-detail-sensitivity-intro">{summary}</p>
      <ul className="intelligence-breed-detail-sensitivity-list">
        {details.map((item) => (
          <li key={item.id} className="intelligence-breed-detail-sensitivity-item">
            <div className="intelligence-breed-detail-sensitivity-row">
              <span className="intelligence-breed-detail-sensitivity-label">{item.label}</span>
              <span
                className={`intelligence-breed-detail-neuro-badge intelligence-breed-detail-neuro-badge--${NEUROTICISM_VARIANT[item.level]}`}
              >
                {item.levelLabel ?? NEUROTICISM_LABELS[item.level]}
              </span>
            </div>
            {item.note && <p className="intelligence-breed-detail-sensitivity-note">{item.note}</p>}
            <p className="intelligence-breed-detail-sensitivity-links">
              {item.guideAnchors.map((anchor, index) => (
                <span key={anchor}>
                  {index > 0 ? ' · ' : ''}
                  <Link to={guideHref(anchor)}>Guide</Link>
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </DetailCard>
  );
}

function LifePhaseCard({ breedName }: { breedName: string }) {
  const notes = getBreedLifePhaseNotes(breedName);

  return (
    <DetailCard title="🐶 Puppy & adolescent expectations">
      {notes.puppy && (
        <div className="intelligence-breed-detail-life-phase-block">
          <p className="intelligence-breed-detail-life-phase-label">Puppy (~8 weeks – 7 months)</p>
          <p>{notes.puppy}</p>
        </div>
      )}
      {notes.adolescent && (
        <div className="intelligence-breed-detail-life-phase-block">
          <p className="intelligence-breed-detail-life-phase-label">Adolescent (7 months – adult)</p>
          <p>{notes.adolescent}</p>
        </div>
      )}
      {notes.maturationNote && (
        <div className="intelligence-breed-detail-life-phase-block">
          <p className="intelligence-breed-detail-life-phase-label">Maturation</p>
          <p>{notes.maturationNote}</p>
        </div>
      )}
      <p className="intelligence-breed-detail-life-phase-guide">
        See also{' '}
        <Link to={guideHref('breed-age-intensity')}>age × temperament calibration</Link>,{' '}
        <Link to={guideHref('eight-week-separation')}>8-week separation</Link>, and{' '}
        <Link to={guideHref('i-dont-care')}>the adult standard from seven months</Link>.
      </p>
    </DetailCard>
  );
}

function buildDimensionJustification(
  dimKey: (typeof INTELLIGENCE_DIMENSIONS)[number]['key'],
  profile: DogIntelligenceProfile,
  categoryLabel: string
): string {
  const s = profile.scores;
  const topInstinct = profile.instinctSegments[0]?.label ?? 'category drive';
  switch (dimKey) {
    case 'iq':
      return profile.source === 'coren'
        ? 'Anchored to Coren obedience/working baseline.'
        : `Estimated from ${categoryLabel.toLowerCase()} kinship & line focus.`;
    case 'inst':
      return `Driven primarily by ${topInstinct.toLowerCase()} (${s.inst.toFixed(2)}/10).`;
    case 'adapt':
      return s.adapt >= 8
        ? 'Fast environmental problem-solver; self-tasks if under-worked.'
        : s.adapt >= 6
          ? 'Steady day-to-day adaptability with clear routine.'
          : 'Prefers predictable structure over novel problem-solving.';
    case 'work':
      return s.work >= 8
        ? 'High operational stamina; needs structured daily jobs.'
        : s.work >= 6
          ? 'Balanced working stamina for regular training.'
          : 'Moderate/lower endurance; shorter sessions land best.';
    case 'ei':
      return s.ei >= 8
        ? 'Strongly handler-attuned; reads tone and mood closely.'
        : 'More independent emotional baseline; less approval-driven.';
    case 'si':
      return s.si >= 8
        ? 'High social/environmental reading across dogs and people.'
        : 'Selective or straightforward social cue reading.';
    case 'dom':
      return s.dom >= 7
        ? 'Assertive boundary-tester; earned access matters early.'
        : s.dom <= 4
          ? 'Low hierarchy assertion; cooperative with calm leadership.'
          : 'Moderate assertiveness; responds to consistent thresholds.';
    case 'prot':
      return s.prot >= 7
        ? 'Strong territorial/guardian vigilance.'
        : 'Low guarding drive; greets or observes without patrol focus.';
    case 'neuro':
      return s.neuro >= 6.5
        ? 'Higher stress-loop/startle risk; avoid harsh frustration.'
        : 'Stable baseline; tolerates fair, matter-of-fact resets.';
    case 'vocal':
      return s.vocal >= 7
        ? 'Naturally vocal (alerting, baying, or commentary).'
        : 'Quieter baseline unless aroused or frustrated.';
    case 'soc_dog':
      return s.soc_dog <= 3.0
        ? 'Soft, high-tolerance dog-social baseline; absorbs clumsy greetings well.'
        : s.soc_dog >= 6.5
          ? 'Higher dog-to-dog friction risk (dominance, space guarding, or rough/intense play).'
          : 'Moderate dog-to-dog friction; manage rough play, barging, or herding control early.';
    case 'soc_human':
      return s.soc_human <= 3.0
        ? 'Warm, easygoing tolerance with visitors and handling.'
        : s.soc_human >= 6.5
          ? 'Higher human-social friction (stranger suspicion, door guarding, or handling snap risk).'
          : 'Moderate human-social friction; manage jumping, demanding space, or visitor threshold early.';
    case 'workload':
      return s.workload >= 7.0
        ? 'High maintenance — requires daily structured jobs, mental tasking, and committed handler leadership.'
        : s.workload >= 4.5
          ? 'Medium maintenance — steady daily walks, routine boundaries, and moderate enrichment.'
          : 'Low maintenance — lower daily tasking demand and easier household off-switch.';
    case 'agil': {
      const topStyle = profile.agilitySegments[0]?.label.toLowerCase() ?? 'movement control';
      return s.agil >= 8.0
        ? `High-speed, coordinated athlete led by ${topStyle} (${s.agil.toFixed(1)}/10).`
        : s.agil >= 5.5
          ? `Balanced physical coordination (${topStyle}) suited to steady terrain.`
          : `Heavy or grounded frame (${topStyle}) — built for steadiness rather than burst speed.`;
    }
  }
}

function TraitEvaluationCard({
  profile,
  categoryLabel,
}: {
  profile: DogIntelligenceProfile;
  categoryLabel: string;
}) {
  return (
    <DetailCard title="📊 Trait evaluations & justification">
      <p className="intelligence-trait-eval-basis">
        {profile.source === 'coren'
          ? 'Coren obedience/working baseline combined with expert-informed temperament estimates.'
          : 'Expert-informed estimate calibrated from category baselines, line selection, and kinship to Coren-ranked breeds.'}
      </p>
      <div className="intelligence-trait-eval-grid">
        {INTELLIGENCE_DIMENSIONS.map((dim) => {
          const val = profile.scores[dim.key];
          return (
            <div key={dim.key} className="intelligence-trait-eval-item">
              <div className="intelligence-trait-eval-head">
                <span className="intelligence-trait-eval-name">{dim.label}</span>
                <span className="intelligence-trait-eval-score">{val.toFixed(2)}/10</span>
              </div>
              <p className="intelligence-trait-eval-note">
                {buildDimensionJustification(dim.key, profile, categoryLabel)}
              </p>
            </div>
          );
        })}
      </div>
    </DetailCard>
  );
}

function SocialCard({
  socScore,
  socialScores,
  socialSegments,
}: {
  socScore: number;
  socialScores: Record<SocialPattern, number>;
  socialSegments: TraitSegment[];
}) {
  return (
    <DetailCard title="🐕 Social friction with other dogs">
      <p className="intelligence-breed-detail-card-score">
        Dog-to-dog friction: <strong>{socScore.toFixed(2)}/10</strong>{' '}
        <span className="intelligence-breed-detail-neuro-baseline-hint">
          (1 = soft tolerance like Show Golden; 10 = high antisocial/dominance friction)
        </span>
      </p>
      <SegmentCardContent
        segments={socialSegments}
        totalScore={socScore}
        dimension="soc_dog"
        showOverall={false}
      />
      <ul className="intelligence-instinct-all-list" aria-label="Dog-to-dog social pattern scores">
        {[...SOCIAL_PATTERN_META]
          .sort((a, b) => socialScores[b.key] - socialScores[a.key])
          .map((meta) => {
            const val = socialScores[meta.key];
            return (
              <li key={meta.key} className="intelligence-instinct-all-row" title={meta.description}>
                <span className="intelligence-instinct-all-label">{meta.label}</span>
                <span className="intelligence-instinct-all-track" aria-hidden="true">
                  <span
                    className="intelligence-instinct-all-fill"
                    style={{ width: `${val * 10}%`, background: meta.hue }}
                  />
                </span>
                <span className="intelligence-instinct-all-val">{val.toFixed(2)}</span>
              </li>
            );
          })}
      </ul>
    </DetailCard>
  );
}

function HumanSocialCard({
  socHumanScore,
  humanSocialScores,
  humanSocialSegments,
}: {
  socHumanScore: number;
  humanSocialScores: Record<HumanSocialPattern, number>;
  humanSocialSegments: TraitSegment[];
}) {
  return (
    <DetailCard title="🧑 Social friction with humans">
      <p className="intelligence-breed-detail-card-score">
        Human-social friction: <strong>{socHumanScore.toFixed(2)}/10</strong>{' '}
        <span className="intelligence-breed-detail-neuro-baseline-hint">
          (1 = warm, open tolerance; 10 = stranger suspicion, door guarding, or handling snap risk)
        </span>
      </p>
      <SegmentCardContent
        segments={humanSocialSegments}
        totalScore={socHumanScore}
        dimension="soc_human"
        showOverall={false}
      />
      <ul className="intelligence-instinct-all-list" aria-label="Human-social pattern scores">
        {[...HUMAN_SOCIAL_PATTERN_META]
          .sort((a, b) => humanSocialScores[b.key] - humanSocialScores[a.key])
          .map((meta) => {
            const val = humanSocialScores[meta.key];
            return (
              <li key={meta.key} className="intelligence-instinct-all-row" title={meta.description}>
                <span className="intelligence-instinct-all-label">{meta.label}</span>
                <span className="intelligence-instinct-all-track" aria-hidden="true">
                  <span
                    className="intelligence-instinct-all-fill"
                    style={{ width: `${val * 10}%`, background: meta.hue }}
                  />
                </span>
                <span className="intelligence-instinct-all-val">{val.toFixed(2)}</span>
              </li>
            );
          })}
      </ul>
    </DetailCard>
  );
}

function VocalCard({ vocalScore }: { vocalScore: number }) {
  const bounds = scoreBoundsFor('vocal');
  const barFill = getTraitIntensityStyle(VOCAL_HUE, vocalScore, bounds).barFill;

  return (
    <DetailCard title="🗣 Vocal tendency">
      <p className="intelligence-breed-detail-card-score">
        Typical output: <strong>{vocalScore.toFixed(2)}/10</strong>
      </p>
      <span className="intelligence-breed-detail-vocal-bar-wrap">
        <span
          className="intelligence-breed-detail-segment-bar intelligence-breed-detail-vocal-bar"
          style={{ width: `${vocalScore * 10}%`, background: barFill }}
        />
        <span
          className="intelligence-breed-detail-segment-dot"
          style={{ background: barFill }}
        />
      </span>
      <p className="intelligence-breed-detail-vocal-hint">
        Alert barking, baying, yapping, or habitual noise for this type.
      </p>
    </DetailCard>
  );
}

function TrainingCurrencyCard({ profile }: { profile: DogIntelligenceProfile }) {
  const sortedCurrencies = [...TRAINING_CURRENCY_META].sort(
    (a, b) => profile.currencyScores[b.key] - profile.currencyScores[a.key]
  );

  return (
    <DetailCard title="🎁 Reward &amp; training mechanism">
      <div className="intelligence-currency-bar" role="img" aria-label="Top training currencies">
        {profile.currencySegments.map((seg) => (
          <div
            key={String(seg.key)}
            className="intelligence-currency-seg"
            style={{ flex: seg.weight, backgroundColor: seg.hue }}
            title={`${seg.label}: ${Math.round(seg.weight * 100)}%`}
          />
        ))}
      </div>
      <ul className="intelligence-segment-breakdown">
        {profile.currencySegments.map((seg) => (
          <li key={String(seg.key)} className="intelligence-segment-breakdown-item">
            <span
              className="intelligence-trait-legend-swatch"
              style={{ backgroundColor: seg.hue }}
              aria-hidden="true"
            />
            <span>
              {seg.label} <strong>{Math.round(seg.weight * 100)}%</strong>
            </span>
          </li>
        ))}
      </ul>
      <p className="intelligence-currency-tip">{profile.currencyTip}</p>
      <ul className="intelligence-instinct-all-list" aria-label="All training currencies">
        {sortedCurrencies.map((meta) => {
          const val = profile.currencyScores[meta.key];
          return (
            <li key={meta.key} className="intelligence-instinct-all-row">
              <span className="intelligence-instinct-all-label">{meta.label}</span>
              <span className="intelligence-instinct-all-track" aria-hidden="true">
                <span
                  className="intelligence-instinct-all-fill"
                  style={{ width: `${val * 10}%`, background: meta.hue }}
                />
              </span>
              <span className="intelligence-instinct-all-val">{val.toFixed(1)}</span>
            </li>
          );
        })}
      </ul>
    </DetailCard>
  );
}

function RiskWatchlistCard({ profile }: { profile: DogIntelligenceProfile }) {
  const sortedRisks = [...RISK_FACTOR_META].sort(
    (a, b) => profile.riskScores[b.key] - profile.riskScores[a.key]
  );

  return (
    <DetailCard title="⚠️ Household &amp; field risk factors">
      <ul className="intelligence-risk-list" aria-label="Risk factors">
        {sortedRisks.map((meta) => {
          const score = profile.riskScores[meta.key];
          const level = getRiskLevel(score);
          return (
            <li key={meta.key} className="intelligence-risk-row" title={meta.description}>
              <span className="intelligence-risk-label">{meta.label}</span>
              <span className={`intelligence-risk-pill is-${level}`}>
                {level === 'high' ? 'High' : level === 'moderate' ? 'Moderate' : 'Low'} ({score.toFixed(1)})
              </span>
            </li>
          );
        })}
      </ul>
    </DetailCard>
  );
}

function AgilityCard({ profile }: { profile: DogIntelligenceProfile }) {
  const sortedAgility = [...AGILITY_PATTERN_META].sort(
    (a, b) => profile.agilityScores[b.key] - profile.agilityScores[a.key]
  );

  return (
    <DetailCard title="💨 Agility &amp; movement style">
      <SegmentCardContent
        segments={profile.agilitySegments}
        totalScore={profile.scores.agil}
        dimension="agil"
      />
      <ul className="intelligence-instinct-all-list" aria-label="All agility and movement styles">
        {sortedAgility.map((meta) => {
          const val = profile.agilityScores[meta.key];
          return (
            <li key={meta.key} className="intelligence-instinct-all-row" title={meta.description}>
              <span className="intelligence-instinct-all-label">{meta.label}</span>
              <span className="intelligence-instinct-all-track" aria-hidden="true">
                <span
                  className="intelligence-instinct-all-fill"
                  style={{ width: `${val * 10}%`, background: meta.hue }}
                />
              </span>
              <span className="intelligence-instinct-all-val">{val.toFixed(1)}</span>
            </li>
          );
        })}
      </ul>
    </DetailCard>
  );
}

function ExercisePrescriptionCard({ profile }: { profile: DogIntelligenceProfile }) {
  const rx = getExercisePrescription(
    profile.scores.workload,
    profile.instinctScores.retrieve,
    profile.instinctScores.chase
  );
  return (
    <DetailCard title="🚶 Daily exercise prescription">
      <p className="intelligence-breed-detail-card-score">
        <strong>{rx.headline}</strong>{' '}
        <span style={{ color: 'var(--light-text)', fontWeight: 500 }}>
          (Workload {profile.scores.workload.toFixed(1)}/10)
        </span>
      </p>
      <p className="intelligence-currency-tip">{rx.detail}</p>
      {rx.spaceNote && (
        <p className="intelligence-currency-tip" style={{ marginBottom: 0 }}>
          <strong>Space option:</strong> {rx.spaceNote}
        </p>
      )}
    </DetailCard>
  );
}

function AdvantagesLifestyleCard({ profile }: { profile: DogIntelligenceProfile }) {
  const advantages = getAdvantages(profile);
  const tags = getLifestyleTags(profile);
  const companion = getCompanionScore(profile);
  return (
    <DetailCard title="✨ Advantages &amp; lifestyle fit">
      <p className="intelligence-breed-detail-card-score">
        Companion focus: <strong>{companion.toFixed(1)}/10</strong>
      </p>
      <ul className="intelligence-mongrel-signal-list" style={{ marginTop: '0.35rem' }}>
        {advantages.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
      {tags.length > 0 && (
        <div className="intelligence-mobile-segment-chips" style={{ marginTop: '0.5rem' }}>
          {tags.map((tag) => (
            <span
              key={tag.key}
              className="intelligence-mobile-segment-chip"
              title={tag.reason}
            >
              {tag.label}
            </span>
          ))}
        </div>
      )}
    </DetailCard>
  );
}

function PreventionChecklistCard({ profile }: { profile: DogIntelligenceProfile }) {
  const items = getPreventionChecklist(profile);
  if (items.length === 0) return null;
  return (
    <DetailCard title="🛡️ Get on top of early">
      <ul className="intelligence-mongrel-signal-list">
        {items.map((item) => (
          <li key={item.key}>
            <strong>{item.title}</strong>{' '}
            <span style={{ color: 'var(--light-text)', fontSize: '0.72rem' }}>
              [{item.timing}]
            </span>
            : {item.action}
          </li>
        ))}
      </ul>
    </DetailCard>
  );
}

function NzdPriceCard({ profile }: { profile: DogIntelligenceProfile }) {
  return (
    <DetailCard title="💰 Expected NZ purchase cost">
      <p className="intelligence-breed-detail-card-score">
        Typical range: <strong>{formatNzdFull(profile.priceNzd)}</strong>
      </p>
      <p className="intelligence-currency-tip">
        {profile.priceNzd.note}
      </p>
      <p className="intelligence-currency-tip" style={{ marginBottom: 0 }}>
        In New Zealand&apos;s small gene pool, distant family inbreeding is common — pricing largely tracks
        Dogs NZ paper status (clean, outcrossed lines) and genetic health clearances.
      </p>
    </DetailCard>
  );
}

export function BreedDetailCardGrid({
  breedName,
  breedKeys,
}: {
  breedName: string;
  breedKeys: string[];
}) {
  const breed = resolveBreedForDetail(breedName, breedKeys);
  const intelligenceProfile = resolveIntelligenceProfile(breedName, breedKeys);
  const neuroDetail = breed ? getBreedNeuroticismPropensityDetail(breed.name) : undefined;
  const neuroScore = intelligenceProfile?.scores.neuro;
  const vocalScore = intelligenceProfile?.scores.vocal;
  const isEstimated = intelligenceProfile?.source === 'estimated';

  if (!breed) {
    return (
      <div className="intelligence-breed-detail-card-grid">
        {neuroScore !== undefined && (
          <DetailCard title="😵‍💫 Stress pattern composition and propensity">
            <p>
              Estimated score <strong>{neuroScore.toFixed(2)}/10</strong> on the breed analysis
              table — type-level temperament notes are not available for this name.
            </p>
          </DetailCard>
        )}
        {!neuroScore && (
          <p className="intelligence-breed-detail-note">No temperament profile available for this breed.</p>
        )}
      </div>
    );
  }

  const category = breedCategories[breed.category];
  const sizeLabel = SIZE_CLASS_META.find((m) => m.key === getBreedSizeClass(breed))?.label ?? '';

  return (
    <div className="intelligence-breed-detail-card-grid">
      <p className="intelligence-breed-detail-grid-meta">
        {getBreedClientMixTraitLabel(breed.name)} · <strong>{category.label}</strong>
        {sizeLabel ? ` · ${sizeLabel}` : ''}
        {intelligenceProfile?.hypoallergenic ? ' · ✨ Low-shedding / hypoallergenic-friendly coat' : ''} — {category.note}
      </p>

      <AxisCard breed={breed} axis="personality" title="🧠 Personality & drive" />
      <AxisCard breed={breed} axis="working" title="⚡ Working style & energy" />
      <AxisCard breed={breed} axis="physical" title="💪 Physical build & size" />

      {intelligenceProfile && (
        <TraitEvaluationCard
          profile={intelligenceProfile}
          categoryLabel={category.label}
        />
      )}

      {intelligenceProfile ? (
        <DetailCard title="🎯 Instinct composition">
          <SegmentCardContent
            segments={intelligenceProfile.instinctSegments}
            totalScore={intelligenceProfile.scores.inst}
            dimension="inst"
          />
          <ul className="intelligence-instinct-all-list" aria-label="All instinct scores">
            {[...INSTINCT_SUBTYPE_META]
              .sort(
                (a, b) =>
                  intelligenceProfile.instinctScores[b.key] -
                  intelligenceProfile.instinctScores[a.key]
              )
              .map((meta) => {
                const val = intelligenceProfile.instinctScores[meta.key];
                return (
                  <li key={meta.key} className="intelligence-instinct-all-row">
                    <span className="intelligence-instinct-all-label">{meta.label}</span>
                    <span className="intelligence-instinct-all-track" aria-hidden="true">
                      <span
                        className="intelligence-instinct-all-fill"
                        style={{ width: `${val * 10}%`, background: meta.hue }}
                      />
                    </span>
                    <span className="intelligence-instinct-all-val">{val.toFixed(2)}</span>
                  </li>
                );
              })}
          </ul>
        </DetailCard>
      ) : (
        <DetailCard title="🎯 Instinct composition">
          <p className="intelligence-breed-detail-card-empty">No instinct breakdown available.</p>
        </DetailCard>
      )}

      {intelligenceProfile && (
        <TrainingLeverageCard
          variant="purebred"
          segments={intelligenceProfile.instinctSegments}
          breedName={breed.name}
        />
      )}

      {intelligenceProfile && <AgilityCard profile={intelligenceProfile} />}

      {intelligenceProfile && <TrainingCurrencyCard profile={intelligenceProfile} />}

      {intelligenceProfile && <RiskWatchlistCard profile={intelligenceProfile} />}

      {intelligenceProfile && <ExercisePrescriptionCard profile={intelligenceProfile} />}

      {intelligenceProfile && <AdvantagesLifestyleCard profile={intelligenceProfile} />}

      {intelligenceProfile && <PreventionChecklistCard profile={intelligenceProfile} />}

      {intelligenceProfile && <NzdPriceCard profile={intelligenceProfile} />}

      <StressCard
        segments={intelligenceProfile?.neuroSegments ?? []}
        totalScore={neuroScore ?? 0}
        neuroScores={intelligenceProfile?.neuroScores}
        neuroDetail={neuroDetail}
        neuroScore={neuroScore}
        isEstimated={isEstimated}
        breedName={breed.name}
      />

      <SensitivitiesCard breedName={breed.name} />
      {intelligenceProfile && (
        <>
          <SocialCard
            socScore={intelligenceProfile.scores.soc_dog}
            socialScores={intelligenceProfile.socialScores}
            socialSegments={intelligenceProfile.socialSegments}
          />
          <HumanSocialCard
            socHumanScore={intelligenceProfile.scores.soc_human}
            humanSocialScores={intelligenceProfile.humanSocialScores}
            humanSocialSegments={intelligenceProfile.humanSocialSegments}
          />
        </>
      )}
      <LifePhaseCard breedName={breed.name} />

      {vocalScore !== undefined ? (
        <VocalCard vocalScore={vocalScore} />
      ) : (
        <DetailCard title="🗣 Vocal tendency">
          <p className="intelligence-breed-detail-card-empty">No vocal estimate available.</p>
        </DetailCard>
      )}
    </div>
  );
}

export default function BreedDetailContent({
  breedName,
  breedKeys = [],
}: BreedDetailContentProps) {
  const profile = resolveIntelligenceProfile(breedName, breedKeys);
  return (
    <div className="intelligence-breed-detail-wrap">
      {profile && (
        <div className="intelligence-breed-detail-photo-row">
          <BreedPhoto
            slug={profile.slug}
            breed={profile.breed}
            sizeClass={profile.sizeClass}
            className="intelligence-breed-detail-photo"
            showCredit
          />
          <div className="intelligence-breed-detail-photo-meta">
            <span className="intelligence-breed-detail-photo-kicker">
              #{profile.rank} · {profile.sizeClass} breed
              {profile.hypoallergenic ? ' · ✨ Hypoallergenic coat' : ''}
            </span>
            <Link to={`/breeds/${profile.slug}`} className="btn btn-secondary intelligence-detail-page-btn">
              Open full {profile.breed} guide →
            </Link>
          </div>
        </div>
      )}
      <BreedDetailCardGrid breedName={breedName} breedKeys={breedKeys} />
    </div>
  );
}

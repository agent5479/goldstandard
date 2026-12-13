import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  dogIntelligenceProfiles,
  getRiskLevel,
  RISK_FACTOR_META,
  type DogIntelligenceProfile,
} from '../../data/dogIntelligence';

type HomeSize = 'apartment' | 'suburban' | 'rural';
type DailyTime = 'low' | 'moderate' | 'high';
type ExperienceLevel = 'first' | 'experienced';
type NoiseTolerance = 'quiet' | 'moderate' | 'any';

interface FitAnswers {
  home: HomeSize;
  time: DailyTime;
  exp: ExperienceLevel;
  noise: NoiseTolerance;
  kids: boolean;
  otherDogs: boolean;
}

interface ScoredFit {
  profile: DogIntelligenceProfile;
  matchPct: number;
  whyFits: string;
  watchOut: string;
}

function scoreBreedFit(profile: DogIntelligenceProfile, a: FitAnswers): ScoredFit {
  const s = profile.scores;
  let score = 78;
  const fits: string[] = [];
  const watchouts: string[] = [];

  // Home size
  if (a.home === 'apartment') {
    if (profile.sizeClass === 'giant') score -= 24;
    else if (profile.sizeClass === 'large' && s.workload >= 7.0) score -= 18;
    else if (profile.sizeClass === 'toy' || profile.sizeClass === 'small') {
      score += 8;
      fits.push('compact indoor footprint');
    }
    if (s.workload <= 4.8) {
      score += 6;
      fits.push('easy indoor off-switch');
    }
  } else if (a.home === 'rural') {
    if (profile.sizeClass === 'medium' || profile.sizeClass === 'large') score += 5;
    if (profile.riskScores.wildlife >= 7.2) {
      score -= 10;
      watchouts.push('high wildlife/stock chase risk');
    }
    if (profile.riskScores.wandering >= 7.2) {
      score -= 8;
      watchouts.push('strong wandering/escape drive');
    }
  }

  // Daily time & workload match
  if (a.time === 'low') {
    if (s.workload <= 4.6) {
      score += 12;
      fits.push('low daily maintenance');
    } else if (s.workload >= 7.0) {
      score -= 26;
      watchouts.push(`high daily workload (${s.workload.toFixed(1)}/10)`);
    } else {
      score -= 6;
    }
  } else if (a.time === 'moderate') {
    if (s.workload >= 4.5 && s.workload <= 7.2) {
      score += 10;
      fits.push('balanced daily energy');
    } else if (s.workload >= 8.5) {
      score -= 12;
      watchouts.push('demands heavy daily mental & physical work');
    }
  } else {
    if (s.workload >= 6.8) {
      score += 12;
      fits.push('thrives on active daily work');
    }
  }

  // Experience level
  if (a.exp === 'first') {
    if (s.dom >= 7.0) {
      score -= 18;
      watchouts.push('assertive rank-testing');
    }
    if (s.neuro >= 7.2) {
      score -= 8;
      watchouts.push('stress/sensitivity loops');
    }
    if (s.work >= 7.2 && s.dom <= 5.0 && s.soc_human <= 3.5) {
      score += 10;
      fits.push('biddable & forgiving for first-time handlers');
    }
  } else if (s.work >= 7.5 || s.inst >= 8.5) {
    score += 5;
  }

  // Noise tolerance
  if (a.noise === 'quiet') {
    if (s.vocal >= 7.0) {
      score -= 18;
      watchouts.push('naturally vocal / alert barking');
    } else if (s.vocal <= 4.8) {
      score += 8;
      fits.push('quiet household baseline');
    }
  }

  // Kids
  if (a.kids) {
    if (s.soc_human <= 3.0) {
      score += 8;
      fits.push('warm human tolerance');
    } else if (s.soc_human >= 6.5) {
      score -= 18;
      watchouts.push('higher human-social friction');
    }
    if (profile.humanSocialScores.herding_crowd_control >= 6.8) {
      score -= 6;
      watchouts.push('may nip/herd running children');
    }
  }

  // Other dogs
  if (a.otherDogs) {
    if (s.soc_dog <= 3.2) {
      score += 8;
      fits.push('soft dog-social tolerance');
    } else if (s.soc_dog >= 6.5) {
      score -= 18;
      watchouts.push('higher dog-to-dog friction');
    }
  }

  // Add top currency and highest risk if lists are sparse
  if (fits.length === 0) {
    const topCurr = profile.currencySegments[0]?.label.toLowerCase() ?? 'food';
    fits.push(`responds well to ${topCurr}`);
  }
  if (watchouts.length === 0) {
    const topRisk = [...RISK_FACTOR_META].sort(
      (r1, r2) => profile.riskScores[r2.key] - profile.riskScores[r1.key]
    )[0];
    if (topRisk && getRiskLevel(profile.riskScores[topRisk.key]) !== 'low') {
      watchouts.push(`${topRisk.label.toLowerCase()} (${profile.riskScores[topRisk.key].toFixed(1)}/10)`);
    } else {
      watchouts.push('consistent boundaries still required');
    }
  }

  const matchPct = Math.max(25, Math.min(98, Math.round(score)));
  return {
    profile,
    matchPct,
    whyFits: fits.slice(0, 2).join(' · '),
    watchOut: watchouts.slice(0, 2).join(' · '),
  };
}

export default function FitFinderPanel({
  onJumpToTable,
}: {
  onJumpToTable?: () => void;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [open, setOpen] = useState(true);

  const [answers, setAnswers] = useState<FitAnswers>(() => ({
    home: (searchParams.get('home') as HomeSize) || 'suburban',
    time: (searchParams.get('time') as DailyTime) || 'moderate',
    exp: (searchParams.get('exp') as ExperienceLevel) || 'first',
    noise: (searchParams.get('noise') as NoiseTolerance) || 'moderate',
    kids: searchParams.get('kids') === '1',
    otherDogs: searchParams.get('dogs') === '1',
  }));

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    next.set('home', answers.home);
    next.set('time', answers.time);
    next.set('exp', answers.exp);
    next.set('noise', answers.noise);
    if (answers.kids) next.set('kids', '1');
    else next.delete('kids');
    if (answers.otherDogs) next.set('dogs', '1');
    else next.delete('dogs');
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [answers, searchParams, setSearchParams]);

  const topMatches = useMemo(() => {
    return dogIntelligenceProfiles
      .map((p) => scoreBreedFit(p, answers))
      .sort((a, b) => b.matchPct - a.matchPct || a.profile.rank - b.profile.rank)
      .slice(0, 5);
  }, [answers]);

  return (
    <section className="intelligence-fit-finder" aria-label="Which dog suits me?">
      <div className="intelligence-fit-finder-head">
        <div>
          <p className="section-label">Quick fit-finder</p>
          <h2>Which dog suits your household?</h2>
        </div>
        <div className="intelligence-fit-finder-head-actions">
          {onJumpToTable && (
            <button type="button" className="btn btn-secondary" onClick={onJumpToTable}>
              Explore full table ↓
            </button>
          )}
          <button
            type="button"
            className="intelligence-clear-btn"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Hide fit-finder ▴' : 'Show fit-finder ▾'}
          </button>
        </div>
      </div>

      {open && (
        <>
          <div className="intelligence-fit-controls">
            <div className="intelligence-fit-group">
              <span className="intelligence-filter-group-label">Home &amp; space</span>
              <div className="intelligence-fit-pills">
                {(
                  [
                    ['apartment', 'Apartment / unit'],
                    ['suburban', 'Suburban yard'],
                    ['rural', 'Rural / lifestyle'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`intelligence-fit-pill${answers.home === val ? ' is-active' : ''}`}
                    onClick={() => setAnswers((prev) => ({ ...prev, home: val }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="intelligence-fit-group">
              <span className="intelligence-filter-group-label">Daily time &amp; energy</span>
              <div className="intelligence-fit-pills">
                {(
                  [
                    ['low', 'Light (30–45m)'],
                    ['moderate', 'Moderate (1–1.5h)'],
                    ['high', 'Active (2h+)'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`intelligence-fit-pill${answers.time === val ? ' is-active' : ''}`}
                    onClick={() => setAnswers((prev) => ({ ...prev, time: val }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="intelligence-fit-group">
              <span className="intelligence-filter-group-label">Handler experience</span>
              <div className="intelligence-fit-pills">
                {(
                  [
                    ['first', 'First-time owner'],
                    ['experienced', 'Experienced'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`intelligence-fit-pill${answers.exp === val ? ' is-active' : ''}`}
                    onClick={() => setAnswers((prev) => ({ ...prev, exp: val }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="intelligence-fit-group">
              <span className="intelligence-filter-group-label">Noise &amp; household</span>
              <div className="intelligence-fit-pills">
                {(
                  [
                    ['quiet', 'Quiet needed'],
                    ['moderate', 'Some barking ok'],
                    ['any', 'Any noise level'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`intelligence-fit-pill${answers.noise === val ? ' is-active' : ''}`}
                    onClick={() => setAnswers((prev) => ({ ...prev, noise: val }))}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`intelligence-fit-pill${answers.kids ? ' is-active' : ''}`}
                  aria-pressed={answers.kids}
                  onClick={() => setAnswers((prev) => ({ ...prev, kids: !prev.kids }))}
                >
                  {answers.kids ? '✓ ' : ''}Kids at home
                </button>
                <button
                  type="button"
                  className={`intelligence-fit-pill${answers.otherDogs ? ' is-active' : ''}`}
                  aria-pressed={answers.otherDogs}
                  onClick={() => setAnswers((prev) => ({ ...prev, otherDogs: !prev.otherDogs }))}
                >
                  {answers.otherDogs ? '✓ ' : ''}Other dogs
                </button>
              </div>
            </div>
          </div>

          <div className="intelligence-fit-results" aria-live="polite">
            {topMatches.map(({ profile, matchPct, whyFits, watchOut }) => (
              <article key={profile.breed} className="intelligence-fit-card">
                <div className="intelligence-fit-card-top">
                  <Link to={`/breeds/${profile.slug}`} className="intelligence-fit-card-title">
                    {profile.breed}
                  </Link>
                  <span className="intelligence-fit-score">{matchPct}% fit</span>
                </div>
                <p className="intelligence-fit-card-meta">
                  {profile.sizeClass} · Workload {profile.scores.workload.toFixed(1)} · IQ{' '}
                  {profile.scores.iq.toFixed(1)}
                </p>
                <p className="intelligence-fit-card-line">
                  <strong>Why it fits:</strong> {whyFits}
                </p>
                <p className="intelligence-fit-card-line intelligence-fit-card-line--warn">
                  <strong>Watch-outs:</strong> {watchOut}
                </p>
                <div className="intelligence-fit-card-links">
                  <Link to={`/breeds/${profile.slug}`}>Full breed guide →</Link>
                  <Link to={`/book?breed=${encodeURIComponent(profile.breed)}`}>Book prep / training</Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

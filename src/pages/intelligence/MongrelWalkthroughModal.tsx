import { useEffect } from 'react';
import { getExercisePrescription } from '../../data/breedConsultation';
import { resolveTrainingLeverage } from '../../data/instinctTrainingLeverage';
import {
  AGILITY_PATTERN_META,
  findIntelligenceByBreedName,
  getRiskLevel,
  HUMAN_SOCIAL_PATTERN_META,
  INTELLIGENCE_DIMENSIONS,
  NEURO_PATTERN_META,
  RISK_FACTOR_META,
  SOCIAL_PATTERN_META,
  TRAINING_CURRENCY_META,
} from '../../data/dogIntelligence';
import {
  classifyMixGambit,
  computeMixIntelligence,
  computeMixTemperamentNotes,
  type MixParentInput,
} from '../../utils/intelligenceMix';

interface MongrelWalkthroughModalProps {
  open: boolean;
  parents: MixParentInput[];
  onClose: () => void;
}

const GAMBIT_LABELS = {
  aligned: 'Aligned blend (predictable)',
  moderate: 'Moderate variation',
  wide: 'Wide genetic lottery',
} as const;

export default function MongrelWalkthroughModal({
  open,
  parents,
  onClose,
}: MongrelWalkthroughModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || parents.length < 2) return null;

  const mixResult = computeMixIntelligence(parents);
  const temperament = computeMixTemperamentNotes(parents);
  const gambit = classifyMixGambit(parents);
  const leverageBlocks = resolveTrainingLeverage(mixResult.instinctSegments);
  const resolvedParents = parents.map((p) => ({
    ...p,
    profile: findIntelligenceByBreedName(p.breed),
  }));

  const topRanges = [...mixResult.ranges]
    .sort((a, b) => b.expected - a.expected)
    .slice(0, 4);

  const keyOperationalDims = (['agil', 'workload', 'soc_dog', 'soc_human', 'neuro'] as const)
    .map((key) => mixResult.ranges.find((r) => r.dimension === key))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const projectedWorkload =
    mixResult.ranges.find((r) => r.dimension === 'workload')?.expected ?? 5.5;
  const projectedRetrieve = resolvedParents.reduce(
    (s, p) => s + (p.profile?.instinctScores.retrieve ?? 4) * p.fraction,
    0
  );
  const projectedChase = resolvedParents.reduce(
    (s, p) => s + (p.profile?.instinctScores.chase ?? 4) * p.fraction,
    0
  );
  const exerciseRx = getExercisePrescription(projectedWorkload, projectedRetrieve, projectedChase);

  const projectedNeuroRows = NEURO_PATTERN_META.map((meta) => {
    const weighted = resolvedParents.reduce(
      (sum, p) => sum + (p.profile?.neuroScores[meta.key] ?? 4) * p.fraction,
      0
    );
    return { meta, score: Math.round(weighted * 10) / 10 };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const projectedAgilityRows = AGILITY_PATTERN_META.map((meta) => {
    const weighted = resolvedParents.reduce(
      (sum, p) => sum + (p.profile?.agilityScores[meta.key] ?? 5) * p.fraction,
      0
    );
    return { meta, score: Math.round(weighted * 10) / 10 };
  }).sort((a, b) => b.score - a.score);

  const topAgilityRows = projectedAgilityRows.slice(0, 4);
  const agilityWeightSum = topAgilityRows.reduce((s, r) => s + Math.max(0.1, r.score), 0) || 1;

  const projectedDogSocialRows = SOCIAL_PATTERN_META.map((meta) => {
    const weighted = resolvedParents.reduce(
      (sum, p) => sum + (p.profile?.socialScores[meta.key] ?? 3.5) * p.fraction,
      0
    );
    return { meta, score: Math.round(weighted * 10) / 10 };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const projectedHumanSocialRows = HUMAN_SOCIAL_PATTERN_META.map((meta) => {
    const weighted = resolvedParents.reduce(
      (sum, p) => sum + (p.profile?.humanSocialScores[meta.key] ?? 3.5) * p.fraction,
      0
    );
    return { meta, score: Math.round(weighted * 10) / 10 };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const projectedCurrencyRows = TRAINING_CURRENCY_META.map((meta) => {
    const weighted = resolvedParents.reduce(
      (sum, p) => sum + (p.profile?.currencyScores[meta.key] ?? 5) * p.fraction,
      0
    );
    return { meta, score: Math.round(weighted * 10) / 10 };
  }).sort((a, b) => b.score - a.score);
  const topCurrencies = projectedCurrencyRows.slice(0, 3);
  const currencyWeightSum = topCurrencies.reduce((s, r) => s + Math.max(0.1, r.score), 0) || 1;

  const projectedRiskRows = RISK_FACTOR_META.map((meta) => {
    const weighted = resolvedParents.reduce(
      (sum, p) => sum + (p.profile?.riskScores[meta.key] ?? 4) * p.fraction,
      0
    );
    return { meta, score: Math.round(weighted * 10) / 10 };
  }).sort((a, b) => b.score - a.score);

  const estLow =
    Math.round(
      resolvedParents.reduce((s, p) => s + (p.profile?.priceNzd.low ?? 1200) * p.fraction, 0) *
        0.55 /
        100
    ) * 100;
  const estHigh =
    Math.round(
      resolvedParents.reduce((s, p) => s + (p.profile?.priceNzd.high ?? 2500) * p.fraction, 0) *
        0.85 /
        100
    ) * 100;

  return (
    <div className="intelligence-breed-detail-drawer-wrap">
      <div className="intelligence-breed-detail-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        className="intelligence-breed-detail-panel intelligence-mongrel-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Mongrel integration walkthrough"
      >
        <div className="intelligence-breed-detail-panel-header">
          <div>
            <h3 className="intelligence-breed-detail-panel-title">Your mongrel walkthrough</h3>
            <p className="intelligence-mongrel-modal-subtitle">{mixResult.mixTitle}</p>
          </div>
          <button
            type="button"
            className="intelligence-breed-detail-panel-close"
            onClick={onClose}
            aria-label="Close mongrel walkthrough"
          >
            ×
          </button>
        </div>

        <div className="intelligence-breed-detail-panel-body">
          <div className="intelligence-breed-detail-card-grid">
            <section className="intelligence-breed-detail-card">
              <h4 className="intelligence-breed-detail-card-title">
                🎲 Predictability &amp; genetic integration
              </h4>
              <p className="intelligence-mongrel-gambit-badge" data-level={gambit.level}>
                {GAMBIT_LABELS[gambit.level]}
              </p>
              <p className="intelligence-mongrel-walk-text">{gambit.summary}</p>
              {gambit.signals.length > 0 && (
                <ul className="intelligence-mongrel-signal-list">
                  {gambit.signals.map((sig, i) => (
                    <li key={i}>
                      <strong>{sig.title}:</strong> {sig.detail}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="intelligence-breed-detail-card">
              <h4 className="intelligence-breed-detail-card-title">
                📈 Highest projected traits
              </h4>
              <div className="intelligence-trait-eval-grid">
                {topRanges.map((range) => {
                  const dim = INTELLIGENCE_DIMENSIONS.find((d) => d.key === range.dimension)!;
                  return (
                    <div key={range.dimension} className="intelligence-trait-eval-item">
                      <div className="intelligence-trait-eval-head">
                        <span className="intelligence-trait-eval-name">{dim.label}</span>
                        <span className="intelligence-trait-eval-score">
                          {range.expected.toFixed(1)}/10
                        </span>
                      </div>
                      <p className="intelligence-trait-eval-note">
                        Likely range {range.likelyLow.toFixed(1)}–{range.likelyHigh.toFixed(1)} (spread{' '}
                        {range.spread.toFixed(1)})
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="intelligence-breed-detail-card">
              <h4 className="intelligence-breed-detail-card-title">
                💨 Agility, workload &amp; social ranges
              </h4>
              <p className="intelligence-currency-tip" style={{ marginTop: 0 }}>
                <strong>Daily exercise:</strong> {exerciseRx.headline} — {exerciseRx.detail}
                {exerciseRx.spaceNote ? ` ${exerciseRx.spaceNote}` : ''}
              </p>
              <div className="intelligence-trait-eval-grid">
                {keyOperationalDims.map((range) => {
                  const dim = INTELLIGENCE_DIMENSIONS.find((d) => d.key === range.dimension)!;
                  return (
                    <div key={range.dimension} className="intelligence-trait-eval-item">
                      <div className="intelligence-trait-eval-head">
                        <span className="intelligence-trait-eval-name">{dim.label}</span>
                        <span className="intelligence-trait-eval-score">
                          {range.expected.toFixed(1)}/10
                        </span>
                      </div>
                      <p className="intelligence-trait-eval-note">
                        Likely {range.likelyLow.toFixed(1)}–{range.likelyHigh.toFixed(1)}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="intelligence-mongrel-seg-group" style={{ marginTop: '0.65rem' }}>
                <span className="intelligence-mongrel-seg-heading">Agility &amp; movement style blend</span>
                <div className="intelligence-currency-bar" role="img" aria-label="Projected agility style blend">
                  {topAgilityRows.slice(0, 3).map(({ meta, score }) => (
                    <div
                      key={meta.key}
                      className="intelligence-currency-seg"
                      style={{ flex: Math.max(0.1, score) / agilityWeightSum, backgroundColor: meta.hue }}
                      title={`${meta.label}: ${score.toFixed(1)}/10`}
                    />
                  ))}
                </div>
                <ul className="intelligence-instinct-all-list">
                  {topAgilityRows.map(({ meta, score }) => (
                    <li key={meta.key} className="intelligence-instinct-all-row" title={meta.description}>
                      <span className="intelligence-instinct-all-label">{meta.label}</span>
                      <span className="intelligence-instinct-all-track" aria-hidden="true">
                        <span
                          className="intelligence-instinct-all-fill"
                          style={{ width: `${score * 10}%`, background: meta.hue }}
                        />
                      </span>
                      <span className="intelligence-instinct-all-val">{score.toFixed(1)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="intelligence-breed-detail-card">
              <h4 className="intelligence-breed-detail-card-title">
                🎁 Projected reward currency
              </h4>
              <div className="intelligence-currency-bar" role="img" aria-label="Projected mix training currencies">
                {topCurrencies.map(({ meta, score }) => (
                  <div
                    key={meta.key}
                    className="intelligence-currency-seg"
                    style={{ flex: Math.max(0.1, score) / currencyWeightSum, backgroundColor: meta.hue }}
                    title={`${meta.label}: ${Math.round((Math.max(0.1, score) / currencyWeightSum) * 100)}%`}
                  />
                ))}
              </div>
              <ul className="intelligence-segment-breakdown">
                {topCurrencies.map(({ meta, score }) => (
                  <li key={meta.key} className="intelligence-segment-breakdown-item">
                    <span
                      className="intelligence-trait-legend-swatch"
                      style={{ backgroundColor: meta.hue }}
                      aria-hidden="true"
                    />
                    <span>
                      {meta.label}{' '}
                      <strong>{Math.round((Math.max(0.1, score) / currencyWeightSum) * 100)}%</strong>
                    </span>
                  </li>
                ))}
              </ul>
              <ul className="intelligence-instinct-all-list" style={{ marginTop: '0.5rem' }}>
                {projectedCurrencyRows.map(({ meta, score }) => (
                  <li key={meta.key} className="intelligence-instinct-all-row">
                    <span className="intelligence-instinct-all-label">{meta.label}</span>
                    <span className="intelligence-instinct-all-track" aria-hidden="true">
                      <span
                        className="intelligence-instinct-all-fill"
                        style={{ width: `${score * 10}%`, background: meta.hue }}
                      />
                    </span>
                    <span className="intelligence-instinct-all-val">{score.toFixed(1)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="intelligence-breed-detail-card">
              <h4 className="intelligence-breed-detail-card-title">
                ⚠️ Household &amp; field risk watchouts
              </h4>
              <ul className="intelligence-risk-list">
                {projectedRiskRows.map(({ meta, score }) => {
                  const level = getRiskLevel(score);
                  return (
                    <li key={meta.key} className="intelligence-risk-row" title={meta.description}>
                      <span className="intelligence-risk-label">{meta.label}</span>
                      <span className={`intelligence-risk-pill is-${level}`}>
                        {level === 'high' ? 'High' : level === 'moderate' ? 'Moderate' : 'Low'} (
                        {score.toFixed(1)})
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="intelligence-currency-tip" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
                <strong>Typical NZ mix cost:</strong> ${Math.max(300, estLow).toLocaleString('en-NZ')} – $
                {Math.max(800, estHigh).toLocaleString('en-NZ')} NZD (varies widely between farm/rescue mixes
                and purpose-bred designer crosses).
              </p>
            </section>

            <section className="intelligence-breed-detail-card">
              <h4 className="intelligence-breed-detail-card-title">
                🎯 Combined instinct, social &amp; stress profile
              </h4>
              <div className="intelligence-mongrel-seg-group">
                <span className="intelligence-mongrel-seg-heading">Instinct blend</span>
                <ul className="intelligence-instinct-all-list">
                  {mixResult.instinctSegments.map((seg) => (
                    <li key={String(seg.key)} className="intelligence-instinct-all-row">
                      <span className="intelligence-instinct-all-label">{seg.label}</span>
                      <span className="intelligence-instinct-all-track" aria-hidden="true">
                        <span
                          className="intelligence-instinct-all-fill"
                          style={{ width: `${seg.weight * 100}%`, background: seg.hue }}
                        />
                      </span>
                      <span className="intelligence-instinct-all-val">
                        {Math.round(seg.weight * 100)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              {projectedNeuroRows.length > 0 && (
                <div className="intelligence-mongrel-seg-group">
                  <span className="intelligence-mongrel-seg-heading">
                    Top stress potentials (1–10)
                  </span>
                  <ul className="intelligence-instinct-all-list">
                    {projectedNeuroRows.map(({ meta, score }) => (
                      <li key={meta.key} className="intelligence-instinct-all-row" title={meta.description}>
                        <span className="intelligence-instinct-all-label">{meta.label}</span>
                        <span className="intelligence-instinct-all-track" aria-hidden="true">
                          <span
                            className="intelligence-instinct-all-fill"
                            style={{ width: `${score * 10}%`, background: meta.hue }}
                          />
                        </span>
                        <span className="intelligence-instinct-all-val">{score.toFixed(1)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="intelligence-mongrel-seg-group">
                <span className="intelligence-mongrel-seg-heading">
                  Top dog &amp; human friction signals
                </span>
                <p className="intelligence-currency-tip" style={{ margin: '0.2rem 0 0' }}>
                  <strong>Dogs:</strong>{' '}
                  {projectedDogSocialRows.map((r) => `${r.meta.label} (${r.score.toFixed(1)})`).join(' · ')}
                  <br />
                  <strong>Humans:</strong>{' '}
                  {projectedHumanSocialRows.map((r) => `${r.meta.label} (${r.score.toFixed(1)})`).join(' · ')}
                </p>
              </div>
            </section>

            {temperament.notes.length > 0 && (
              <section className="intelligence-breed-detail-card">
                <h4 className="intelligence-breed-detail-card-title">
                  🧩 How the parent temperaments blend
                </h4>
                <div className="intelligence-mongrel-notes">
                  {temperament.notes.map((note) => (
                    <div key={note.axis} className="intelligence-mongrel-note-block">
                      <div className="intelligence-trait-eval-head">
                        <span className="intelligence-trait-eval-name">{note.axisLabel}</span>
                        {note.wideLottery && (
                          <span className="intelligence-mongrel-wide-pill">Wide variation</span>
                        )}
                      </div>
                      <p className="intelligence-mongrel-walk-text">{note.summary}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {leverageBlocks.length > 0 && (
              <section className="intelligence-breed-detail-card">
                <h4 className="intelligence-breed-detail-card-title">
                  🛠️ Training leverage for this mix
                </h4>
                <div className="intelligence-mongrel-notes">
                  {leverageBlocks.slice(0, 2).map((block) => (
                    <div key={block.instinct} className="intelligence-mongrel-note-block">
                      <div className="intelligence-trait-eval-head">
                        <span className="intelligence-trait-eval-name">
                          {block.label} ({Math.round(block.weight * 100)}%)
                        </span>
                      </div>
                      <p className="intelligence-mongrel-walk-text">{block.headline}</p>
                      <ul className="intelligence-mongrel-signal-list">
                        {block.methods.slice(0, 2).map((m) => (
                          <li key={m.id}>
                            <strong>{m.title}:</strong> {m.summary}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

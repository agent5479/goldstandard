import { useEffect } from 'react';
import { resolveTrainingLeverage } from '../../data/instinctTrainingLeverage';
import {
  findIntelligenceByBreedName,
  INTELLIGENCE_DIMENSIONS,
  NEURO_PATTERN_META,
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
  const topRanges = [...mixResult.ranges]
    .sort((a, b) => b.expected - a.expected)
    .slice(0, 4);

  const projectedNeuroRows = NEURO_PATTERN_META.map((meta) => {
    const weighted = parents.reduce((sum, parent) => {
      const profile = findIntelligenceByBreedName(parent.breed);
      return sum + (profile?.neuroScores[meta.key] ?? 4) * parent.fraction;
    }, 0);
    return { meta, score: Math.round(weighted * 10) / 10 };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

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
                🎯 Combined instinct &amp; stress profile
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
                    Top neuroticism &amp; stress potentials (1–10)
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

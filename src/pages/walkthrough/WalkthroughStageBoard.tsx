import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  formatNzdCompact,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
} from '../../data/dogIntelligence';
import { getAdvantages, getExercisePrescription } from '../../data/breedConsultation';
import { getSizeFilterIcon } from '../intelligence/IntelligenceFilterIcons';
import { SIZE_CLASS_META } from '../../data/breedSizeGrades';
import BreedPhoto from '../../components/BreedPhoto';
import IntelligenceBar, { getSegmentCellStyleForDimension } from '../intelligence/IntelligenceBar';

const INSTINCT_HUE: Record<string, string> = Object.fromEntries(
  INSTINCT_SUBTYPE_META.map((m) => [m.key, m.hue])
);

const SIZE_HUE: Record<string, string> = Object.fromEntries(
  SIZE_CLASS_META.map((m) => [m.key, m.hue])
);

function primaryInstinctHue(p: DogIntelligenceProfile): string {
  const top = p.instinctSegments[0]?.key;
  return (top && INSTINCT_HUE[top]) || '#2d4a2d';
}

function primaryInstinctLabel(p: DogIntelligenceProfile): string {
  return p.instinctSegments[0]?.label || 'Balanced';
}

export interface RescueSuggestion {
  stepId: string;
  stepTitle: string;
  restoredCount: number;
  onRelax: () => void;
}

interface WalkthroughStageBoardProps {
  allProfiles: DogIntelligenceProfile[];
  filtered: DogIntelligenceProfile[];
  pinnedSlugs: string[];
  onTogglePin: (slug: string) => void;
  onResetAll: () => void;
  rescueSuggestion: RescueSuggestion | null;
}

const PODIUM_BAR_DIMS = [
  'iq',
  'work',
  'adapt',
  'agil',
  'workload',
  'soc_dog',
  'soc_human',
  'vocal',
  'neuro',
] as const;

export default function WalkthroughStageBoard({
  allProfiles,
  filtered,
  pinnedSlugs,
  onTogglePin,
  onResetAll,
  rescueSuggestion,
}: WalkthroughStageBoardProps) {
  const [hideEliminated, setHideEliminated] = useState(false);
  const [selectedBreed, setSelectedBreed] = useState<DogIntelligenceProfile | null>(null);
  const [expandedInstinctSlugs, setExpandedInstinctSlugs] = useState<Set<string>>(() => new Set());
  const toggleInstinctSplit = (slug: string) => {
    setExpandedInstinctSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  useEffect(() => {
    if (!selectedBreed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBreed(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedBreed]);

  const survivingIds = useMemo(() => new Set(filtered.map((p) => p.slug)), [filtered]);

  const sortedAll = useMemo(
    () => [...allProfiles].sort((a, b) => a.rank - b.rank),
    [allProfiles]
  );

  const stage: 'crowd' | 'contenders' | 'podium' =
    filtered.length <= 12 ? 'podium' : filtered.length <= 45 ? 'contenders' : 'crowd';

  return (
    <section
      id="wt-stage"
      className="wt-stage-board"
      aria-label={`Live breed field: ${filtered.length} matching breeds`}
    >
      {filtered.length === 0 ? (
        <div className="wt-rescue-card">
          <h3>No breeds match every constraint</h3>
          <p>
            Your current combination ruled out all {allProfiles.length} breeds. Loosen one limit or
            start fresh.
          </p>
          <div className="wt-rescue-actions">
            {rescueSuggestion && (
              <button type="button" className="btn btn-primary" onClick={rescueSuggestion.onRelax}>
                Relax {rescueSuggestion.stepTitle} (+{rescueSuggestion.restoredCount} breeds)
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onResetAll}>
              Reset all filters
            </button>
          </div>
        </div>
      ) : stage === 'crowd' ? (
        <div className="wt-crowd-wrap">
          <div className="wt-crowd-toolbar">
            <label className="wt-crowd-toggle">
              <input
                type="checkbox"
                checked={hideEliminated}
                onChange={(e) => setHideEliminated(e.target.checked)}
              />
              Hide eliminated
            </label>
          </div>
          <div className="wt-stage-scroll">
            <div className="wt-crowd-mosaic">
            {(hideEliminated ? filtered : sortedAll).map((p) => {
              const alive = survivingIds.has(p.slug);
              const hue = primaryInstinctHue(p);
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedBreed(p)}
                  className={`wt-crowd-tile${alive ? ' is-alive' : ' is-ghost'}`}
                  style={
                    {
                      '--tile-hue': hue,
                    } as React.CSSProperties
                  }
                  title={`#${p.rank} ${p.breed} · ${primaryInstinctLabel(p)} · Load ${p.scores.workload.toFixed(1)} · ${formatNzdCompact(p.priceNzd)}`}
                >
                  <span className="wt-crowd-dot" aria-hidden="true" />
                  <span className="wt-crowd-name">{p.breed}</span>
                </button>
              );
            })}
            </div>
          </div>
        </div>
      ) : stage === 'contenders' ? (
        <div className="wt-stage-scroll">
          <div className="wt-contender-list">
          {filtered.map((p) => {
            const hue = primaryInstinctHue(p);
            const rx = getExercisePrescription(
              p.scores.workload,
              p.instinctScores.retrieve,
              p.instinctScores.chase
            );
            const pinned = pinnedSlugs.includes(p.slug);
            return (
              <div key={p.slug} className={`wt-contender-row wt-contender-row--photo${pinned ? ' is-pinned' : ''}`}>
                <span className="wt-contender-rank">#{p.rank}</span>
                <BreedPhoto
                  slug={p.slug}
                  breed={p.breed}
                  sizeClass={p.sizeClass}
                  className="wt-contender-thumb"
                />
                <div className="wt-contender-main">
                  <button
                    type="button"
                    onClick={() => setSelectedBreed(p)}
                    className="wt-contender-name wt-link-reset"
                  >
                    <span
                      className="wt-contender-dot-inline"
                      style={{ background: hue }}
                      title={`Primary instinct: ${primaryInstinctLabel(p)}`}
                      aria-hidden="true"
                    />
                    {p.breed}
                  </button>
                  <div className="wt-contender-sub">
                    <span>{rx.headline}</span>
                    <span>·</span>
                    <span>{formatNzdCompact(p.priceNzd)}</span>
                  </div>
                </div>
                <div className="wt-mini-bars wt-mini-bars--labeled">
                  <div className="wt-mini-bar-row">
                    <span className="wt-mini-lbl">Work</span>
                    <span className="wt-mini-bar">
                      <i style={{ width: `${p.scores.work * 10}%`, background: '#2d4a2d' }} />
                    </span>
                    <span className="wt-mini-val">{p.scores.work.toFixed(1)}</span>
                  </div>
                  <div className="wt-mini-bar-row">
                    <span className="wt-mini-lbl">Load</span>
                    <span className="wt-mini-bar">
                      <i style={{ width: `${p.scores.workload * 10}%`, background: '#b8862d' }} />
                    </span>
                    <span className="wt-mini-val">{p.scores.workload.toFixed(1)}</span>
                  </div>
                  <div className="wt-mini-bar-row">
                    <span className="wt-mini-lbl">Comp</span>
                    <span className="wt-mini-bar">
                      <i
                        style={{
                          width: `${p.instinctScores.companion * 10}%`,
                          background: '#c26d8a',
                        }}
                      />
                    </span>
                    <span className="wt-mini-val">{p.instinctScores.companion.toFixed(1)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className={`wt-pin-btn${pinned ? ' is-pinned' : ''}`}
                  onClick={() => onTogglePin(p.slug)}
                  disabled={!pinned && pinnedSlugs.length >= 4}
                  title={pinned ? 'Remove pin' : 'Pin for comparison (max 4)'}
                >
                  {pinned ? '★ Pinned' : '☆ Pin'}
                </button>
              </div>
            );
          })}
          </div>
        </div>
      ) : (
        <div className="wt-stage-scroll">
          <div className="wt-podium-grid">
          {filtered.map((p) => {
            const rx = getExercisePrescription(
              p.scores.workload,
              p.instinctScores.retrieve,
              p.instinctScores.chase
            );
            const adv = getAdvantages(p).slice(0, 2);
            const pinned = pinnedSlugs.includes(p.slug);
            return (
              <article key={p.slug} className={`wt-podium-card${pinned ? ' is-pinned' : ''}`}>
                <button
                  type="button"
                  onClick={() => setSelectedBreed(p)}
                  className="wt-podium-photo-link wt-link-reset"
                  aria-label={`Open ${p.breed} report overlay`}
                >
                  <BreedPhoto
                    slug={p.slug}
                    breed={p.breed}
                    sizeClass={p.sizeClass}
                    className="wt-podium-photo"
                  />
                </button>
                <div className="wt-podium-top">
                  <span className="wt-podium-rank">#{p.rank}</span>
                  <div className="wt-podium-sil">
                    {getSizeFilterIcon(p.sizeClass, SIZE_HUE[p.sizeClass] ?? '#2d4a2d')}
                    <span>{p.sizeClass}</span>
                    {p.hypoallergenic && <span className="wt-hypo-chip">✨ Low-shed</span>}
                  </div>
                  <button
                    type="button"
                    className={`wt-pin-btn${pinned ? ' is-pinned' : ''}`}
                    onClick={() => onTogglePin(p.slug)}
                    disabled={!pinned && pinnedSlugs.length >= 4}
                    title={pinned ? 'Remove pin' : 'Pin for comparison (max 4)'}
                  >
                    {pinned ? '★ Pinned' : '☆ Pin'}
                  </button>
                </div>

                <h3 className="wt-podium-name">
                  <button
                    type="button"
                    onClick={() => setSelectedBreed(p)}
                    className="wt-link-reset wt-podium-name-btn"
                  >
                    {p.breed}
                  </button>
                </h3>

                <div className="wt-podium-meta">
                  <span className="wt-podium-pill">{rx.headline}</span>
                  <span className="wt-podium-pill">{formatNzdCompact(p.priceNzd)}</span>
                  <span className="wt-podium-pill">IQ {p.scores.iq.toFixed(1)}</span>
                </div>

                <div className="intelligence-mobile-segment-wrap">
                  <button
                    type="button"
                    className="intelligence-mobile-card-primary intelligence-mobile-card-primary--tappable"
                    style={
                      getSegmentCellStyleForDimension(p.instinctSegments, 'inst')
                        .backgroundColor
                        ? {
                            backgroundColor: getSegmentCellStyleForDimension(
                              p.instinctSegments,
                              'inst'
                            ).backgroundColor as string,
                          }
                        : undefined
                    }
                    aria-expanded={expandedInstinctSlugs.has(p.slug)}
                    onClick={() => toggleInstinctSplit(p.slug)}
                  >
                    <IntelligenceBar
                      mode="segments"
                      segments={p.instinctSegments}
                      value={p.scores.inst}
                      dimension="inst"
                    />
                    <span className="intelligence-mobile-segment-hint">
                      {expandedInstinctSlugs.has(p.slug)
                        ? 'Hide instinct split ▴'
                        : 'Instinct diversity · tap for % ▾'}
                    </span>
                  </button>
                  {expandedInstinctSlugs.has(p.slug) && (
                    <ul
                      className="intelligence-mobile-segment-chips"
                      aria-label="Instinct diversity breakdown"
                    >
                      {p.instinctSegments.map((seg) => (
                        <li key={String(seg.key)} className="intelligence-mobile-segment-chip">
                          <span
                            className="intelligence-trait-legend-swatch"
                            style={{ backgroundColor: seg.hue }}
                            aria-hidden="true"
                          />
                          <span>{seg.label}</span>
                          <strong>{Math.round(seg.weight * 100)}%</strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="wt-podium-bars" aria-label="Full trait profile">
                  {PODIUM_BAR_DIMS.map((key) => {
                    const meta = INTELLIGENCE_DIMENSIONS.find((d) => d.key === key)!;
                    const val = p.scores[key];
                    return (
                      <div key={key} className="wt-podium-bar-row">
                        <span className="wt-podium-bar-label">{meta.label}</span>
                        <span className="wt-podium-bar-track" aria-hidden="true">
                          <i style={{ width: `${val * 10}%`, background: meta.color }} />
                        </span>
                        <span className="wt-podium-bar-val">{val.toFixed(1)}</span>
                      </div>
                    );
                  })}
                  <div className="wt-podium-bar-row">
                    <span className="wt-podium-bar-label">Companion focus</span>
                    <span className="wt-podium-bar-track" aria-hidden="true">
                      <i
                        style={{
                          width: `${p.instinctScores.companion * 10}%`,
                          background: '#c26d8a',
                        }}
                      />
                    </span>
                    <span className="wt-podium-bar-val">
                      {p.instinctScores.companion.toFixed(1)}
                    </span>
                  </div>
                </div>

                <ul className="wt-podium-adv">
                  {adv.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </article>
            );
          })}
          </div>
        </div>
      )}

      {selectedBreed && (() => {
        const p = selectedBreed;
        const rx = getExercisePrescription(
          p.scores.workload,
          p.instinctScores.retrieve,
          p.instinctScores.chase
        );
        const adv = getAdvantages(p);
        const pinned = pinnedSlugs.includes(p.slug);
        const instBg = getSegmentCellStyleForDimension(p.instinctSegments, 'inst')
          .backgroundColor as string | undefined;

        return (
          <div className="wt-modal-root" role="dialog" aria-modal="true" aria-labelledby="wt-modal-title">
            <button
              type="button"
              className="wt-modal-backdrop"
              aria-label="Close breed report"
              onClick={() => setSelectedBreed(null)}
            />
            <div className="wt-modal-card">
              <div className="wt-modal-top">
                <span className="wt-podium-rank">#{p.rank}</span>
                <span className="wt-modal-kicker">
                  {p.sizeClass} breed{p.hypoallergenic ? ' · ✨ Hypoallergenic' : ''} ·{' '}
                  {formatNzdCompact(p.priceNzd)}
                </span>
                <button
                  type="button"
                  className="wt-modal-close"
                  onClick={() => setSelectedBreed(null)}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <div className="wt-modal-scroll">
                <div className="wt-modal-hero">
                  <BreedPhoto
                    slug={p.slug}
                    breed={p.breed}
                    sizeClass={p.sizeClass}
                    className="wt-modal-photo"
                    showCredit
                    priority
                  />
                  <div className="wt-modal-hero-copy">
                    <h2 id="wt-modal-title">{p.breed}</h2>
                    <div className="wt-podium-meta">
                      <span className="wt-podium-pill">{rx.headline}</span>
                      <span className="wt-podium-pill">IQ {p.scores.iq.toFixed(1)}</span>
                      <span className="wt-podium-pill">Load {p.scores.workload.toFixed(1)}</span>
                    </div>
                    <p className="wt-modal-rx-detail">{rx.detail}</p>
                    <button
                      type="button"
                      className={`wt-pin-btn${pinned ? ' is-pinned' : ''}`}
                      onClick={() => onTogglePin(p.slug)}
                      disabled={!pinned && pinnedSlugs.length >= 4}
                    >
                      {pinned ? '★ Pinned for comparison' : '☆ Pin for comparison'}
                    </button>
                  </div>
                </div>

                <div className="wt-modal-instinct">
                  <div
                    className="intelligence-mobile-card-primary"
                    style={instBg ? { backgroundColor: instBg } : undefined}
                  >
                    <IntelligenceBar
                      mode="segments"
                      segments={p.instinctSegments}
                      value={p.scores.inst}
                      dimension="inst"
                    />
                  </div>
                  <ul className="intelligence-mobile-segment-chips" aria-label="Instinct diversity breakdown">
                    {p.instinctSegments.map((seg) => (
                      <li key={String(seg.key)} className="intelligence-mobile-segment-chip">
                        <span
                          className="intelligence-trait-legend-swatch"
                          style={{ backgroundColor: seg.hue }}
                          aria-hidden="true"
                        />
                        <span>{seg.label}</span>
                        <strong>{Math.round(seg.weight * 100)}%</strong>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="wt-podium-bars wt-modal-bars" aria-label="All trait bars">
                  {INTELLIGENCE_DIMENSIONS.map((dim) => {
                    const val = p.scores[dim.key];
                    return (
                      <div key={dim.key} className="wt-podium-bar-row">
                        <span className="wt-podium-bar-label">{dim.label}</span>
                        <span className="wt-podium-bar-track" aria-hidden="true">
                          <i style={{ width: `${val * 10}%`, background: dim.color }} />
                        </span>
                        <span className="wt-podium-bar-val">{val.toFixed(1)}</span>
                      </div>
                    );
                  })}
                  <div className="wt-podium-bar-row">
                    <span className="wt-podium-bar-label">Companion focus</span>
                    <span className="wt-podium-bar-track" aria-hidden="true">
                      <i
                        style={{
                          width: `${p.instinctScores.companion * 10}%`,
                          background: '#c26d8a',
                        }}
                      />
                    </span>
                    <span className="wt-podium-bar-val">
                      {p.instinctScores.companion.toFixed(1)}
                    </span>
                  </div>
                </div>

                <ul className="wt-podium-adv wt-modal-adv">
                  {adv.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="wt-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedBreed(null)}
                >
                  Back to walkthrough
                </button>
                <Link to={`/breeds/${p.slug}`} className="btn btn-primary">
                  Open full breed guide →
                </Link>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}

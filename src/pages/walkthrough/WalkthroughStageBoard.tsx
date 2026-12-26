import { useEffect, useMemo, useState } from 'react';
import {
  formatNzdCompact,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
  type TraitSegment,
} from '../../data/dogIntelligence';
import { getAdvantages, getExercisePrescription } from '../../data/breedConsultation';
import { getSizeFilterIcon } from '../intelligence/IntelligenceFilterIcons';
import { SIZE_CLASS_META } from '../../data/breedSizeGrades';
import BreedPhoto from '../../components/BreedPhoto';

const INSTINCT_HUE: Record<string, string> = Object.fromEntries(
  INSTINCT_SUBTYPE_META.map((m) => [m.key, m.hue])
);

const DIM_COLOR: Record<string, string> = Object.fromEntries(
  INTELLIGENCE_DIMENSIONS.map((d) => [d.key, d.color])
);

const COMPANION_HUE = INSTINCT_HUE.companion ?? '#E88AA8';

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
  'inst',
  'iq',
  'work',
  'adapt',
  'agil',
  'workload',
  'dom',
  'prot',
  'soc_dog',
  'soc_human',
  'vocal',
  'neuro',
] as const;

function getSegmentsForDimension(
  p: DogIntelligenceProfile,
  key: IntelligenceDimension
): TraitSegment[] | null {
  switch (key) {
    case 'inst':
      return p.instinctSegments.length > 0 ? p.instinctSegments : null;
    case 'agil':
      return p.agilitySegments.length > 0 ? p.agilitySegments : null;
    case 'soc_dog':
      return p.socialSegments.length > 0 ? p.socialSegments : null;
    case 'soc_human':
      return p.humanSocialSegments.length > 0 ? p.humanSocialSegments : null;
    case 'neuro':
      return p.neuroSegments.length > 0 ? p.neuroSegments : null;
    default:
      return null;
  }
}

function TraitBarList({
  profile,
  dims,
  className = 'wt-podium-bars',
  defaultExpandedAll = false,
}: {
  profile: DogIntelligenceProfile;
  dims: readonly IntelligenceDimension[];
  className?: string;
  defaultExpandedAll?: boolean;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(() =>
    defaultExpandedAll ? new Set(['inst']) : new Set()
  );
  const toggleKey = (key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className={className} aria-label="Trait profile">
      {dims.map((key) => {
        const meta = INTELLIGENCE_DIMENSIONS.find((d) => d.key === key)!;
        const val = profile.scores[key];
        const segs = getSegmentsForDimension(profile, key);
        const isOpen = expanded.has(key);

        if (!segs) {
          return (
            <div key={key} className="wt-podium-bar-row">
              <span className="wt-podium-bar-label">{meta.label}</span>
              <span className="wt-podium-bar-track" aria-hidden="true">
                <i style={{ width: `${val * 10}%`, background: meta.color }} />
              </span>
              <span className="wt-podium-bar-val">{val.toFixed(1)}</span>
            </div>
          );
        }

        const totalWeight = segs.reduce((sum, s) => sum + s.weight, 0) || 1;
        return (
          <div key={key} className="wt-seg-row-group">
            <button
              type="button"
              className="wt-podium-bar-row wt-podium-bar-row--btn"
              onClick={() => toggleKey(key)}
              aria-expanded={isOpen}
              title={`Tap to ${isOpen ? 'hide' : 'show'} ${meta.label.toLowerCase()} split`}
            >
              <span className="wt-podium-bar-label">
                {meta.label} <span className="wt-seg-caret">{isOpen ? '▴' : '▾'}</span>
              </span>
              <span className="wt-podium-bar-track wt-podium-bar-track--seg" aria-hidden="true">
                <span className="wt-podium-bar-segfill" style={{ width: `${val * 10}%` }}>
                  {segs.map((seg) => (
                    <i
                      key={String(seg.key)}
                      style={{
                        width: `${(seg.weight / totalWeight) * 100}%`,
                        background: seg.hue,
                      }}
                    />
                  ))}
                </span>
              </span>
              <span className="wt-podium-bar-val">{val.toFixed(1)}</span>
            </button>
            {isOpen && (
              <ul className="wt-seg-chips" aria-label={`${meta.label} breakdown`}>
                {segs.map((seg) => (
                  <li key={String(seg.key)} className="wt-seg-chip">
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
        );
      })}
      <div className="wt-podium-bar-row">
        <span className="wt-podium-bar-label">Companion focus</span>
        <span className="wt-podium-bar-track" aria-hidden="true">
          <i
            style={{
              width: `${profile.instinctScores.companion * 10}%`,
              background: COMPANION_HUE,
            }}
          />
        </span>
        <span className="wt-podium-bar-val">{profile.instinctScores.companion.toFixed(1)}</span>
      </div>
    </div>
  );
}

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
                      <i
                        style={{
                          width: `${p.scores.work * 10}%`,
                          background: DIM_COLOR.work ?? '#D99A45',
                        }}
                      />
                    </span>
                    <span className="wt-mini-val">{p.scores.work.toFixed(1)}</span>
                  </div>
                  <div className="wt-mini-bar-row">
                    <span className="wt-mini-lbl">Workload</span>
                    <span className="wt-mini-bar">
                      <i
                        style={{
                          width: `${p.scores.workload * 10}%`,
                          background: DIM_COLOR.workload ?? '#4D8B8B',
                        }}
                      />
                    </span>
                    <span className="wt-mini-val">{p.scores.workload.toFixed(1)}</span>
                  </div>
                  <div className="wt-mini-bar-row">
                    <span className="wt-mini-lbl">Comp</span>
                    <span className="wt-mini-bar">
                      <i
                        style={{
                          width: `${p.instinctScores.companion * 10}%`,
                          background: COMPANION_HUE,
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

                <TraitBarList profile={p} dims={PODIUM_BAR_DIMS} />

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
                      <span className="wt-podium-pill">Workload {p.scores.workload.toFixed(1)}</span>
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

                <TraitBarList
                  profile={p}
                  dims={INTELLIGENCE_DIMENSIONS.map((d) => d.key)}
                  className="wt-podium-bars wt-modal-bars"
                  defaultExpandedAll
                />

                <ul className="wt-podium-adv wt-modal-adv">
                  {adv.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}

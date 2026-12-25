import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  formatNzdCompact,
  INSTINCT_SUBTYPE_META,
  type DogIntelligenceProfile,
} from '../../data/dogIntelligence';
import { getAdvantages, getExercisePrescription } from '../../data/breedConsultation';
import { getSizeFilterIcon } from '../intelligence/IntelligenceFilterIcons';
import { SIZE_CLASS_META } from '../../data/breedSizeGrades';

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

function computeFontSizePx(count: number, total: number): number {
  if (count <= 0) return 14;
  if (count <= 5) return 15.5;
  if (count <= 12) return 13.5;
  if (count <= 25) return 11;
  if (count <= 45) return 8.2;
  if (count <= 80) return 5.5;
  if (count <= 125) return 3.6;
  const ratio = Math.min(1, count / Math.max(1, total));
  return +(1.5 + (1 - ratio) * 1.4).toFixed(2);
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

export default function WalkthroughStageBoard({
  allProfiles,
  filtered,
  pinnedSlugs,
  onTogglePin,
  onResetAll,
  rescueSuggestion,
}: WalkthroughStageBoardProps) {
  const [viewMode, setViewMode] = useState<'auto' | 'table'>('auto');
  const [hideEliminated, setHideEliminated] = useState(false);

  const survivingIds = useMemo(() => new Set(filtered.map((p) => p.slug)), [filtered]);
  const prevSurvivingRef = useRef<Set<string> | null>(null);
  const [ticker, setTicker] = useState<{
    delta: number;
    sampleNames: string[];
    tickId: number;
  } | null>(null);

  useEffect(() => {
    const prev = prevSurvivingRef.current;
    prevSurvivingRef.current = survivingIds;
    if (!prev) return;

    const removed: DogIntelligenceProfile[] = [];
    const added: DogIntelligenceProfile[] = [];
    for (const p of allProfiles) {
      const wasIn = prev.has(p.slug);
      const isIn = survivingIds.has(p.slug);
      if (wasIn && !isIn) removed.push(p);
      else if (!wasIn && isIn) added.push(p);
    }
    const delta = added.length - removed.length;
    if (delta === 0) return;
    const sampleSource = delta < 0 ? removed : added;
    setTicker((old) => ({
      delta,
      sampleNames: sampleSource.slice(0, 3).map((p) => p.breed),
      tickId: (old?.tickId ?? 0) + 1,
    }));
  }, [survivingIds, allProfiles]);

  const sortedAll = useMemo(
    () => [...allProfiles].sort((a, b) => a.rank - b.rank),
    [allProfiles]
  );

  const stage: 'crowd' | 'contenders' | 'podium' =
    filtered.length <= 12 ? 'podium' : filtered.length <= 45 ? 'contenders' : 'crowd';
  const stageLabel =
    stage === 'podium'
      ? 'Shortlist Podium'
      : stage === 'contenders'
        ? 'Emerging Contenders'
        : 'Field Mosaic';

  const fontSizePx = computeFontSizePx(filtered.length, allProfiles.length);
  const isDetailedTable = filtered.length <= 20;
  const isReadableTable = filtered.length <= 45;

  return (
    <section
      id="wt-stage"
      className="wt-stage-board"
      aria-label={`Live breed field: ${filtered.length} matching breeds`}
    >
      <div className="wt-stage-head">
        <div className="wt-stage-title-group">
          <span className="wt-stage-eyebrow">
            {viewMode === 'table' ? 'Zooming Table' : stageLabel}
          </span>
          <div className="wt-stage-counter">
            <strong key={filtered.length} className="wt-count-num">
              {filtered.length}
            </strong>
            <span> / {allProfiles.length} breeds matching</span>
          </div>
        </div>

        <div className="wt-stage-mode-toggle" role="group" aria-label="Results view mode">
          <button
            type="button"
            className={`wt-mode-btn${viewMode === 'auto' ? ' is-active' : ''}`}
            onClick={() => setViewMode('auto')}
          >
            Auto Morph
          </button>
          <button
            type="button"
            className={`wt-mode-btn${viewMode === 'table' ? ' is-active' : ''}`}
            onClick={() => setViewMode('table')}
          >
            Zooming Table
          </button>
        </div>
      </div>

      {ticker && (
        <div
          key={ticker.tickId}
          className={`wt-ticker${ticker.delta < 0 ? ' is-narrowed' : ' is-widened'}`}
          role="status"
        >
          <strong>
            {ticker.delta < 0 ? `${ticker.delta}` : `+${ticker.delta}`} breed
            {Math.abs(ticker.delta) === 1 ? '' : 's'}
          </strong>
          <span>
            {ticker.delta < 0 ? 'stepped back' : 'rejoined'}
            {ticker.sampleNames.length > 0 ? ` — ${ticker.sampleNames.join(', ')}` : ''}
            {Math.abs(ticker.delta) > ticker.sampleNames.length ? '…' : ''}
          </span>
        </div>
      )}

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
      ) : viewMode === 'table' ? (
        <div className="wt-live-wrap">
          <table
            className={`wt-live-table${isDetailedTable ? ' is-detailed' : ''}${isReadableTable ? ' is-readable' : ''}`}
            style={{ fontSize: `${fontSizePx}px` }}
          >
            <thead>
              <tr>
                <th>#</th>
                <th>Breed</th>
                <th>IQ</th>
                <th>Work</th>
                <th>Agil</th>
                <th>Load</th>
                {isDetailedTable && <th>Exercise</th>}
                <th>NZD</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const rx = getExercisePrescription(
                  p.scores.workload,
                  p.instinctScores.retrieve,
                  p.instinctScores.chase
                );
                return (
                  <tr key={p.breed}>
                    <td className="wt-num">{p.rank}</td>
                    <td className="wt-breed">
                      <Link to={`/breeds/${p.slug}`}>{p.breed}</Link>
                    </td>
                    <td className="wt-num">{p.scores.iq.toFixed(1)}</td>
                    <td className="wt-num">{p.scores.work.toFixed(1)}</td>
                    <td className="wt-num">{p.scores.agil.toFixed(1)}</td>
                    <td className="wt-num">{p.scores.workload.toFixed(1)}</td>
                    {isDetailedTable && <td className="wt-exercise">{rx.headline}</td>}
                    <td className="wt-num">{formatNzdCompact(p.priceNzd)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : stage === 'crowd' ? (
        <div className="wt-crowd-wrap">
          <div className="wt-crowd-toolbar">
            <span className="wt-crowd-legend">
              Coloured by primary instinct · dimmed tiles stepped back
            </span>
            <label className="wt-crowd-toggle">
              <input
                type="checkbox"
                checked={hideEliminated}
                onChange={(e) => setHideEliminated(e.target.checked)}
              />
              Hide eliminated
            </label>
          </div>
          <div className="wt-crowd-mosaic">
            {(hideEliminated ? filtered : sortedAll).map((p) => {
              const alive = survivingIds.has(p.slug);
              const hue = primaryInstinctHue(p);
              return (
                <Link
                  key={p.slug}
                  to={`/breeds/${p.slug}`}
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
                </Link>
              );
            })}
          </div>
        </div>
      ) : stage === 'contenders' ? (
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
              <div key={p.slug} className={`wt-contender-row${pinned ? ' is-pinned' : ''}`}>
                <span className="wt-contender-rank">#{p.rank}</span>
                <span
                  className="wt-contender-dot"
                  style={{ background: hue }}
                  title={`Primary instinct: ${primaryInstinctLabel(p)}`}
                  aria-hidden="true"
                />
                <div className="wt-contender-main">
                  <Link to={`/breeds/${p.slug}`} className="wt-contender-name">
                    {p.breed}
                  </Link>
                  <div className="wt-contender-sub">
                    <span>{rx.headline}</span>
                    <span>·</span>
                    <span>{formatNzdCompact(p.priceNzd)}</span>
                  </div>
                </div>
                <div className="wt-mini-bars" aria-label={`Work ${p.scores.work.toFixed(1)}, Load ${p.scores.workload.toFixed(1)}, Companion ${p.instinctScores.companion.toFixed(1)}`}>
                  <span className="wt-mini-bar" title={`Work ${p.scores.work.toFixed(1)}/10`}>
                    <i style={{ width: `${p.scores.work * 10}%`, background: '#2d4a2d' }} />
                  </span>
                  <span className="wt-mini-bar" title={`Load ${p.scores.workload.toFixed(1)}/10`}>
                    <i style={{ width: `${p.scores.workload * 10}%`, background: '#b8862d' }} />
                  </span>
                  <span
                    className="wt-mini-bar"
                    title={`Companion ${p.instinctScores.companion.toFixed(1)}/10`}
                  >
                    <i
                      style={{
                        width: `${p.instinctScores.companion * 10}%`,
                        background: '#c26d8a',
                      }}
                    />
                  </span>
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
      ) : (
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
                  <Link to={`/breeds/${p.slug}`}>{p.breed}</Link>
                </h3>

                <div className="wt-podium-meta">
                  <span className="wt-podium-pill">{rx.headline}</span>
                  <span className="wt-podium-pill">{formatNzdCompact(p.priceNzd)}</span>
                  <span className="wt-podium-pill">IQ {p.scores.iq.toFixed(1)}</span>
                </div>

                <div className="wt-instinct-strip" title={p.instinctSegments.map((s) => `${s.label} ${Math.round(s.weight * 100)}%`).join(' · ')}>
                  {p.instinctSegments.slice(0, 4).map((seg) => (
                    <span
                      key={seg.key}
                      style={{
                        width: `${Math.max(4, seg.weight * 100)}%`,
                        background: INSTINCT_HUE[seg.key] ?? '#2d4a2d',
                      }}
                    />
                  ))}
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
      )}
    </section>
  );
}

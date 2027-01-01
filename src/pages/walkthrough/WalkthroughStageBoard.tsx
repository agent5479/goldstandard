import { useMemo, useState } from 'react';
import {
  formatNzdCompact,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
} from '../../data/dogIntelligence';
import { getAdvantages, getExercisePrescription } from '../../data/breedConsultation';
import { getSizeFilterIcon } from '../intelligence/IntelligenceFilterIcons';
import { SIZE_CLASS_META } from '../../data/breedSizeGrades';
import { breedMatchesAnyQueryTerm } from '../../data/breedIdentity';
import { compareFinalists } from '../../utils/compareFinalists';
import BreedPhoto from '../../components/BreedPhoto';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import FinalistsCompareModal from '../../components/FinalistsCompareModal';
import TraitBarList from '../../components/TraitBarList';
import BreedReportModal from '../../components/BreedReportModal';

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

export default function WalkthroughStageBoard({
  allProfiles,
  filtered,
  pinnedSlugs,
  onTogglePin,
  onResetAll,
  rescueSuggestion,
}: WalkthroughStageBoardProps) {
  const [hideEliminated, setHideEliminated] = useState(false);
  const [stageQuery, setStageQuery] = useState('');
  const [selectedBreed, setSelectedBreed] = useState<DogIntelligenceProfile | null>(null);
  const [finalistsOpen, setFinalistsOpen] = useState(false);

  const visibleFiltered = useMemo(() => {
    const q = stageQuery.trim();
    if (!q) return filtered;
    return filtered.filter((p) => breedMatchesAnyQueryTerm(p.breed, q, p.breedKeys));
  }, [filtered, stageQuery]);

  const finalistPreview = useMemo(() => {
    if (visibleFiltered.length !== 2) return null;
    return compareFinalists(visibleFiltered[0]!, visibleFiltered[1]!, 'canine', 3);
  }, [visibleFiltered]);

  const survivingIds = useMemo(() => new Set(visibleFiltered.map((p) => p.slug)), [visibleFiltered]);

  const sortedAll = useMemo(
    () => [...allProfiles].sort((a, b) => a.rank - b.rank),
    [allProfiles]
  );

  const stage: 'crowd' | 'contenders' | 'podium' =
    visibleFiltered.length <= 12 ? 'podium' : visibleFiltered.length <= 45 ? 'contenders' : 'crowd';

  return (
    <section
      id="wt-stage"
      className="wt-stage-board"
      aria-label={`Live breed field: ${visibleFiltered.length} matching breeds`}
    >
      <div className="wt-stage-search-bar">
        <input
          type="search"
          className="intelligence-search wt-stage-search-input"
          placeholder="Find breed, alias, or colour (e.g. Red Setter)…"
          value={stageQuery}
          onChange={(e) => setStageQuery(e.target.value)}
          aria-label="Search breeds by name, alternative name, or colour"
        />
        {stageQuery && (
          <button
            type="button"
            className="intelligence-clear-btn"
            onClick={() => setStageQuery('')}
          >
            Clear search
          </button>
        )}
      </div>

      {visibleFiltered.length === 0 ? (
        <div className="wt-rescue-card">
          <h3>{stageQuery ? `No matching breeds for "${stageQuery}"` : 'No breeds match every constraint'}</h3>
          <p>
            {stageQuery
              ? 'Try clearing your search term or loosening an active slider filter.'
              : `Your current combination ruled out all ${allProfiles.length} breeds. Loosen one limit or start fresh.`}
          </p>
          <div className="wt-rescue-actions">
            {stageQuery && (
              <button type="button" className="btn btn-primary" onClick={() => setStageQuery('')}>
                Clear search
              </button>
            )}
            {!stageQuery && rescueSuggestion && (
              <button type="button" className="btn btn-primary" onClick={rescueSuggestion.onRelax}>
                Relax {rescueSuggestion.stepTitle} (+{rescueSuggestion.restoredCount} breeds)
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={() => { setStageQuery(''); onResetAll(); }}>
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
              {(hideEliminated ? visibleFiltered : sortedAll).map((p) => {
                const alive = survivingIds.has(p.slug);
                const hue = primaryInstinctHue(p);
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setSelectedBreed(p)}
                    className={`wt-crowd-tile${alive ? ' is-alive' : ' is-ghost'}`}
                    style={{ '--tile-hue': hue } as React.CSSProperties}
                    title={`#${p.rank} ${p.displayBreed} · ${p.coatColorNote} · ${primaryInstinctLabel(p)} · Workload ${p.scores.workload.toFixed(1)} · ${formatNzdCompact(p.priceNzd)}`}
                  >
                    <span className="wt-crowd-dot" aria-hidden="true" />
                    <span className="wt-crowd-name">{p.displayBreed}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : stage === 'contenders' ? (
        <div className="wt-stage-scroll">
          <div className="wt-contender-list">
            {visibleFiltered.map((p) => {
              const hue = primaryInstinctHue(p);
              const rx = getExercisePrescription(
                p.scores.workload,
                p.instinctScores.retrieve,
                p.instinctScores.chase
              );
              const pinned = pinnedSlugs.includes(p.slug);
              return (
                <div
                  key={p.slug}
                  className={`wt-contender-row wt-contender-row--photo${pinned ? ' is-pinned' : ''}`}
                >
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
                      <BreedTitleWithAliases breedName={p.breed} />
                    </button>
                    <div className="wt-contender-sub">
                      <span className="wt-contender-meta-item">
                        <CoatColorSwatches colors={p.coatColors} note={p.coatColorNote} maxSwatches={4} />
                      </span>
                      <span className="wt-contender-meta-item">{rx.headline}</span>
                      <span className="wt-contender-meta-item">{formatNzdCompact(p.priceNzd)}</span>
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
          {finalistPreview && (
            <div className="finalists-banner" role="region" aria-label="Two finalists ready to compare">
              <div className="finalists-banner-copy">
                <strong>⚔️ 2 Finalists: {finalistPreview.a.breed} vs {finalistPreview.b.breed}</strong>
                <span>{finalistPreview.headline}</span>
              </div>
              <button
                type="button"
                className="btn btn-primary finalists-banner-btn"
                onClick={() => setFinalistsOpen(true)}
              >
                Compare head-to-head
              </button>
            </div>
          )}
          <div className="wt-podium-grid">
            {visibleFiltered.map((p) => {
              const rx = getExercisePrescription(
                p.scores.workload,
                p.instinctScores.retrieve,
                p.instinctScores.chase
              );
              const adv = getAdvantages(p).slice(0, 2);
              const pinned = pinnedSlugs.includes(p.slug);
              return (
                <article key={p.slug} className={`wt-podium-card${pinned ? ' is-pinned' : ''}`}>
                  <div className="wt-podium-lead">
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
                    <div className="wt-podium-lead-copy">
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
                          <BreedTitleWithAliases breedName={p.breed} />
                        </button>
                      </h3>

                      <div className="wt-podium-meta">
                        <span className="wt-podium-pill">
                          <CoatColorSwatches colors={p.coatColors} note={p.coatColorNote} maxSwatches={4} />
                        </span>
                        <span className="wt-podium-pill">{rx.headline}</span>
                        <span className="wt-podium-pill">{formatNzdCompact(p.priceNzd)}</span>
                        <span className="wt-podium-pill">IQ {p.scores.iq.toFixed(1)}</span>
                      </div>
                    </div>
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

      {selectedBreed && (
        <BreedReportModal
          profile={selectedBreed}
          onClose={() => setSelectedBreed(null)}
          isPinned={pinnedSlugs.includes(selectedBreed.slug)}
          onTogglePin={onTogglePin}
          pinDisabled={!pinnedSlugs.includes(selectedBreed.slug) && pinnedSlugs.length >= 4}
        />
      )}

      {finalistsOpen && finalistPreview && (
        <FinalistsCompareModal
          finalistA={finalistPreview.a}
          finalistB={finalistPreview.b}
          mode="canine"
          onClose={() => setFinalistsOpen(false)}
          onPickWinner={(winner) => {
            setFinalistsOpen(false);
            setSelectedBreed(winner);
          }}
        />
      )}
    </section>
  );
}

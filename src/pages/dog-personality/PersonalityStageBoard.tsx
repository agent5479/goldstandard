import { useMemo, useState } from 'react';
import {
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
} from '../../data/dogIntelligence';
import { getBreedSpiritReading } from '../../data/breedSpiritReadings';
import { SIZE_CLASS_META } from '../../data/breedSizeGrades';
import type { PersonalityBreedProfile } from '../../data/dogPersonalityCatalog';
import {
  type PersonalityRescueSuggestion,
  type ScoredPersonalityProfile,
} from '../../data/dogPersonalityFilterEngine';
import {
  PERSONALITY_ARCHETYPES,
  PERSONALITY_SIZE_META,
} from '../../data/dogPersonalityVocabulary';
import { getSizeFilterIcon } from '../intelligence/IntelligenceFilterIcons';
import { breedMatchesAnyQueryTerm } from '../../data/breedIdentity';
import { compareFinalists } from '../../utils/compareFinalists';
import BreedPhoto from '../../components/BreedPhoto';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import FinalistsCompareModal from '../../components/FinalistsCompareModal';
import TraitBarList from '../../components/TraitBarList';

const INSTINCT_HUE: Record<string, string> = Object.fromEntries(
  INSTINCT_SUBTYPE_META.map((m) => [m.key, m.hue])
);

const DIM_COLOR: Record<string, string> = Object.fromEntries(
  INTELLIGENCE_DIMENSIONS.map((d) => [d.key, d.color])
);

const SIZE_HUE: Record<string, string> = Object.fromEntries(
  SIZE_CLASS_META.map((m) => [m.key, m.hue])
);

function primaryInstinctHue(p: PersonalityBreedProfile): string {
  const top = p.instinctSegments[0]?.key;
  return (top && INSTINCT_HUE[top]) || '#2d4a2d';
}

function primaryInstinctLabel(p: PersonalityBreedProfile): string {
  return p.instinctSegments[0]?.label || 'Balanced';
}

const PODIUM_BAR_DIMS = [
  'inst',
  'iq',
  'work',
  'adapt',
  'ei',
  'agil',
  'workload',
  'dom',
  'prot',
  'soc_dog',
  'soc_human',
  'vocal',
  'neuro',
] as const;

interface PersonalityStageBoardProps {
  allProfiles: PersonalityBreedProfile[];
  filtered: ScoredPersonalityProfile[];
  hasActiveFilters: boolean;
  pinnedSlugs: string[];
  onTogglePin: (slug: string) => void;
  onSelectBreed: (entry: ScoredPersonalityProfile) => void;
  onResetAll: () => void;
  rescueSuggestion: (PersonalityRescueSuggestion & { onRelax: () => void }) | null;
}

export default function PersonalityStageBoard({
  allProfiles,
  filtered,
  hasActiveFilters,
  pinnedSlugs,
  onTogglePin,
  onSelectBreed,
  onResetAll,
  rescueSuggestion,
}: PersonalityStageBoardProps) {
  const [hideEliminated, setHideEliminated] = useState(false);
  const [stageQuery, setStageQuery] = useState('');
  const [finalistsOpen, setFinalistsOpen] = useState(false);

  const visibleFiltered = useMemo(() => {
    const q = stageQuery.trim();
    if (!q) return filtered;
    return filtered.filter((entry) =>
      breedMatchesAnyQueryTerm(entry.profile.breed, q, entry.profile.breedKeys)
    );
  }, [filtered, stageQuery]);

  const finalistPreview = useMemo(() => {
    if (visibleFiltered.length !== 2) return null;
    return compareFinalists(
      visibleFiltered[0]!.profile,
      visibleFiltered[1]!.profile,
      'human',
      3
    );
  }, [visibleFiltered]);

  const scoredBySlug = useMemo(
    () => new Map(visibleFiltered.map((entry) => [entry.profile.slug, entry])),
    [visibleFiltered]
  );

  const sortedAll = useMemo(
    () => [...allProfiles].sort((a, b) => a.personalityRank - b.personalityRank),
    [allProfiles]
  );

  const stage: 'crowd' | 'contenders' | 'podium' =
    visibleFiltered.length <= 12 ? 'podium' : visibleFiltered.length <= 45 ? 'contenders' : 'crowd';

  return (
    <section
      id="wt-stage"
      className="wt-stage-board"
      aria-label={`Live spirit breed field: ${visibleFiltered.length} matching breeds`}
    >
      <div className="wt-stage-search-bar">
        <input
          type="search"
          className="intelligence-search wt-stage-search-input"
          placeholder="Find breed, alias, or colour (e.g. Red Setter)…"
          value={stageQuery}
          onChange={(e) => setStageQuery(e.target.value)}
          aria-label="Search spirit breeds by name, alternative name, or colour"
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
          <h3>
            {stageQuery
              ? `No spirit breeds match "${stageQuery}"`
              : 'No spirit breeds match every slider'}
          </h3>
          <p>
            {stageQuery
              ? 'Try clearing your search term or loosening an active slider.'
              : `Your current combination ruled out all ${allProfiles.length} breeds. Loosen one step or start fresh.`}
          </p>
          <div className="wt-rescue-actions">
            {stageQuery && (
              <button type="button" className="btn btn-primary" onClick={() => setStageQuery('')}>
                Clear search
              </button>
            )}
            {!stageQuery && rescueSuggestion && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={rescueSuggestion.onRelax}
              >
                Relax {rescueSuggestion.stepTitle} (+{rescueSuggestion.restoredCount} breeds)
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setStageQuery('');
                onResetAll();
              }}
            >
              Reset all sliders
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
              {(hideEliminated ? visibleFiltered.map((e) => e.profile) : sortedAll).map((p) => {
                const scored = scoredBySlug.get(p.slug);
                const alive = Boolean(scored);
                const hue = primaryInstinctHue(p);
                const epithet = getBreedSpiritReading(p.breed)?.epithet ?? '';
                const matchTxt =
                  alive && hasActiveFilters && scored ? ` · ${scored.matchPercent}% match` : '';
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() =>
                      onSelectBreed(
                        scored ?? {
                          profile: p,
                          matchPercent: 100,
                          highlights: [],
                          matchedDimensions: 0,
                        }
                      )
                    }
                    className={`wt-crowd-tile${alive ? ' is-alive' : ' is-ghost'}${
                      p.isCrossbreed ? ' is-cross' : ''
                    }`}
                    style={{ '--tile-hue': hue } as React.CSSProperties}
                    title={`${p.displayBreed}${p.isCrossbreed ? ' (mix)' : ''} · ${p.coatColorNote} · ${epithet} · ${primaryInstinctLabel(p)}${matchTxt}`}
                  >
                    <span className="wt-crowd-dot" aria-hidden="true" />
                    <span className="wt-crowd-name">
                      {p.displayBreed}
                      {p.isCrossbreed ? ' ×' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : stage === 'contenders' ? (
        <div className="wt-stage-scroll">
          <div className="wt-contender-list">
            {visibleFiltered.map((entry, idx) => {
              const p = entry.profile;
              const hue = primaryInstinctHue(p);
              const pinned = pinnedSlugs.includes(p.slug);
              const epithet = getBreedSpiritReading(p.breed)?.epithet ?? '';
              const arch = PERSONALITY_ARCHETYPES[p.category];
              return (
                <div
                  key={p.slug}
                  className={`wt-contender-row wt-contender-row--photo${pinned ? ' is-pinned' : ''}`}
                >
                  <span className="wt-contender-rank">#{idx + 1}</span>
                  <BreedPhoto
                    slug={p.slug}
                    breed={p.breed}
                    sizeClass={p.sizeClass}
                    className="wt-contender-thumb"
                  />
                  <div className="wt-contender-main">
                    <button
                      type="button"
                      onClick={() => onSelectBreed(entry)}
                      className="wt-contender-name wt-link-reset"
                    >
                      <span
                        className="wt-contender-dot-inline"
                        style={{ background: hue }}
                        title={`Primary obsession: ${primaryInstinctLabel(p)}`}
                        aria-hidden="true"
                      />
                      <BreedTitleWithAliases breedName={p.breed} />
                      {hasActiveFilters && (
                        <span className="spirit-match-pill spirit-match-pill--sm">
                          {entry.matchPercent}%
                        </span>
                      )}
                    </button>
                    <div className="wt-contender-sub">
                      <span className="wt-contender-meta-item">
                        <CoatColorSwatches colors={p.coatColors} note={p.coatColorNote} maxSwatches={4} />
                      </span>
                      <span className="wt-contender-meta-item">
                        {arch.badgeIcon} {epithet}
                      </span>
                      {p.isCrossbreed && (
                        <span className="wt-contender-meta-item wt-hypo-chip">Mix</span>
                      )}
                    </div>
                  </div>
                  <div className="wt-mini-bars wt-mini-bars--labeled">
                    <div className="wt-mini-bar-row">
                      <span className="wt-mini-lbl">Hustle</span>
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
                      <span className="wt-mini-lbl">Empathy</span>
                      <span className="wt-mini-bar">
                        <i
                          style={{
                            width: `${p.scores.ei * 10}%`,
                            background: DIM_COLOR.ei ?? '#E88AA8',
                          }}
                        />
                      </span>
                      <span className="wt-mini-val">{p.scores.ei.toFixed(1)}</span>
                    </div>
                    <div className="wt-mini-bar-row">
                      <span className="wt-mini-lbl">DIY</span>
                      <span className="wt-mini-bar">
                        <i
                          style={{
                            width: `${p.scores.adapt * 10}%`,
                            background: DIM_COLOR.adapt ?? '#4DB892',
                          }}
                        />
                      </span>
                      <span className="wt-mini-val">{p.scores.adapt.toFixed(1)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`wt-pin-btn${pinned ? ' is-pinned' : ''}`}
                    onClick={() => onTogglePin(p.slug)}
                    disabled={!pinned && pinnedSlugs.length >= 4}
                    title={pinned ? 'Remove from Spirit Mix' : 'Pin for Spirit Mix (max 4)'}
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
            <div className="finalists-banner" role="region" aria-label="Two spirit finalists ready to compare">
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
            {visibleFiltered.map((entry, idx) => {
              const p = entry.profile;
              const pinned = pinnedSlugs.includes(p.slug);
              const arch = PERSONALITY_ARCHETYPES[p.category];
              const epithet = getBreedSpiritReading(p.breed)?.epithet ?? '';
              const sizeHuman = PERSONALITY_SIZE_META[p.sizeClass];
              return (
                <article
                  key={p.slug}
                  className={`wt-podium-card${pinned ? ' is-pinned' : ''}${
                    idx === 0 && hasActiveFilters ? ' is-top-spirit' : ''
                  }`}
                >
                  <div className="wt-podium-lead">
                    <button
                      type="button"
                      onClick={() => onSelectBreed(entry)}
                      className="wt-podium-photo-link wt-link-reset"
                      aria-label={`Open Spirit Chart for ${p.breed}`}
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
                        <span className="wt-podium-rank">
                          {idx === 0 && hasActiveFilters ? '✨ #1 Match' : `#${idx + 1}`}
                        </span>
                        <div className="wt-podium-sil">
                          {getSizeFilterIcon(p.sizeClass, SIZE_HUE[p.sizeClass] ?? '#2d4a2d')}
                          <span>{sizeHuman.humanLabel}</span>
                          {p.isCrossbreed && <span className="wt-hypo-chip">Mix</span>}
                        </div>
                        <button
                          type="button"
                          className={`wt-pin-btn${pinned ? ' is-pinned' : ''}`}
                          onClick={() => onTogglePin(p.slug)}
                          disabled={!pinned && pinnedSlugs.length >= 4}
                          title={pinned ? 'Remove from Spirit Mix' : 'Pin for Spirit Mix (max 4)'}
                        >
                          {pinned ? '★ Pinned' : '☆ Pin'}
                        </button>
                      </div>

                      <h3 className="wt-podium-name">
                        <button
                          type="button"
                          onClick={() => onSelectBreed(entry)}
                          className="wt-link-reset wt-podium-name-btn"
                        >
                          <BreedTitleWithAliases breedName={p.breed} />
                        </button>
                      </h3>

                      <div className="wt-podium-meta">
                        {hasActiveFilters && (
                          <span className="spirit-match-pill">{entry.matchPercent}% match</span>
                        )}
                        <span className="wt-podium-pill">
                          <CoatColorSwatches colors={p.coatColors} note={p.coatColorNote} maxSwatches={4} />
                        </span>
                        <span className="wt-podium-pill">{arch.badgeIcon} {epithet}</span>
                      </div>
                    </div>
                  </div>

                  <TraitBarList profile={p} dims={PODIUM_BAR_DIMS} labelMode="human" />

                  {entry.highlights.length > 0 && (
                    <ul className="wt-podium-adv">
                      {entry.highlights.slice(0, 2).map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}

                  <button
                    type="button"
                    className="btn btn-secondary spirit-open-chart-btn"
                    onClick={() => onSelectBreed(entry)}
                  >
                    Read Spirit Chart ✨
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {finalistsOpen && finalistPreview && visibleFiltered.length === 2 && (
        <FinalistsCompareModal
          finalistA={finalistPreview.a}
          finalistB={finalistPreview.b}
          mode="human"
          onClose={() => setFinalistsOpen(false)}
          onPickWinner={(winner) => {
            setFinalistsOpen(false);
            const matched = visibleFiltered.find((e) => e.profile.slug === winner.slug);
            if (matched) onSelectBreed(matched);
          }}
        />
      )}
    </section>
  );
}

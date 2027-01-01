import { useMemo, useState } from 'react';
import type { IntelligenceDimension } from '../../data/dogIntelligence';
import { getBreedSpiritReading } from '../../data/breedSpiritReadings';
import type { PersonalityBreedProfile } from '../../data/dogPersonalityCatalog';
import {
  getHumanDimLabel,
  getHumanSegmentLabel,
  PERSONALITY_ARCHETYPES,
  PERSONALITY_DIMENSIONS,
} from '../../data/dogPersonalityVocabulary';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import { getSegmentsForDimension } from '../../components/TraitBarList';
import IntelligenceBar, {
  getDimensionCellStyle,
  getSegmentCellStyleForDimension,
} from '../intelligence/IntelligenceBar';

interface PersonalityExploreTableNarrowProps {
  pinnedList: PersonalityBreedProfile[];
  unpinnedList: PersonalityBreedProfile[];
  pinnedSlugs: string[];
  hasActiveStudio: boolean;
  getMatchPercent: (slug: string) => number | undefined;
  sortKey: IntelligenceDimension | 'rank' | 'match' | 'color' | null;
  sortDir: 1 | -1;
  onToggleRankSort: () => void;
  onToggleMatchSort: () => void;
  onToggleColorSort: () => void;
  onToggleDimSort: (dim: IntelligenceDimension) => void;
  onTogglePin: (slug: string) => void;
  onOpenChart: (profile: PersonalityBreedProfile) => void;
}

const MOBILE_CARD_LIMIT = 30;

export default function PersonalityExploreTableNarrow({
  pinnedList,
  unpinnedList,
  pinnedSlugs,
  hasActiveStudio,
  getMatchPercent,
  sortKey,
  sortDir,
  onToggleRankSort,
  onToggleMatchSort,
  onToggleColorSort,
  onToggleDimSort,
  onTogglePin,
  onOpenChart,
}: PersonalityExploreTableNarrowProps) {
  const [focusDim, setFocusDim] = useState<IntelligenceDimension>('iq');
  const [expandedSegs, setExpandedSegs] = useState<Set<string>>(() => new Set());
  const [showAll, setShowAll] = useState(false);

  const activeDimMeta =
    PERSONALITY_DIMENSIONS.find((d) => d.key === focusDim) ?? PERSONALITY_DIMENSIONS[0]!;
  const allMatches = useMemo(() => [...pinnedList, ...unpinnedList], [pinnedList, unpinnedList]);
  const isGated = unpinnedList.length > MOBILE_CARD_LIMIT && !showAll;

  const diffDims = useMemo(() => {
    const candidates = PERSONALITY_DIMENSIONS.filter((d) => d.key !== focusDim);
    if (allMatches.length <= 1) return candidates.slice(0, 6);
    return candidates
      .map((dim) => {
        const vals = allMatches.map((p) => p.scores[dim.key]);
        return { dim, spread: Math.max(...vals) - Math.min(...vals) };
      })
      .sort((a, b) => b.spread - a.spread)
      .slice(0, 6)
      .map((entry) => entry.dim);
  }, [allMatches, focusDim]);

  const toggleSeg = (slug: string) => {
    setExpandedSegs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const renderCard = (p: PersonalityBreedProfile, isPinned: boolean, divider: boolean) => {
    const arch = PERSONALITY_ARCHETYPES[p.category];
    const epithet = getBreedSpiritReading(p.breed)?.epithet ?? '';
    const matchPct = hasActiveStudio ? getMatchPercent(p.slug) : undefined;
    const pinDisabled = !isPinned && pinnedSlugs.length >= 4;
    const segs = getSegmentsForDimension(p, focusDim);
    const val = p.scores[focusDim];
    const isSegOpen = expandedSegs.has(p.slug);
    const barBg = segs
      ? (getSegmentCellStyleForDimension(segs, focusDim).backgroundColor as string | undefined)
      : getDimensionCellStyle(focusDim, val).backgroundColor;

    return (
      <article
        key={p.slug}
        className={`intelligence-mobile-card${isPinned ? ' is-pinned' : ''}${
          divider ? ' pin-divider' : ''
        }`}
      >
        <div className="intelligence-mobile-card-head">
          <button
            type="button"
            className={`intelligence-pin-btn${isPinned ? ' is-pinned' : ''}`}
            disabled={pinDisabled}
            onClick={() => onTogglePin(p.slug)}
            aria-pressed={isPinned}
            aria-label={isPinned ? `Unpin ${p.breed}` : `Pin ${p.breed} for Spirit Mix`}
          >
            {isPinned ? '●' : '○'}
          </button>
          <span className="intelligence-mobile-card-rank">#{p.personalityRank}</span>
          <button
            type="button"
            className="intelligence-breed-open-btn intelligence-mobile-card-name"
            onClick={() => onOpenChart(p)}
          >
            <BreedTitleWithAliases breedName={p.breed} />
            {p.isCrossbreed ? ' ×' : ''}
          </button>
          {matchPct !== undefined && (
            <span className="spirit-match-pill spirit-match-pill--sm">{matchPct}%</span>
          )}
        </div>

        <div className="intelligence-mobile-card-stats">
          <span className="spirit-arch-badge">
            {arch.badgeIcon} {epithet}
          </span>
          <CoatColorSwatches colors={p.coatColors} note={p.coatColorNote} maxSwatches={4} />
        </div>

        {segs && segs.length > 0 ? (
          <div className="intelligence-mobile-segment-wrap">
            <button
              type="button"
              className="intelligence-mobile-card-primary intelligence-mobile-card-primary--tappable"
              style={barBg ? { backgroundColor: barBg } : undefined}
              aria-expanded={isSegOpen}
              onClick={() => toggleSeg(p.slug)}
            >
              <IntelligenceBar mode="segments" segments={segs} value={val} dimension={focusDim} />
              <span className="intelligence-mobile-segment-hint">
                {isSegOpen ? 'Hide split ▴' : 'Tap for % split ▾'}
              </span>
            </button>
            {isSegOpen && (
              <ul className="intelligence-mobile-segment-chips">
                {segs.map((seg) => (
                  <li key={String(seg.key)} className="intelligence-mobile-segment-chip">
                    <span
                      className="intelligence-trait-legend-swatch"
                      style={{ backgroundColor: seg.hue }}
                      aria-hidden="true"
                    />
                    <span>{getHumanSegmentLabel(focusDim, String(seg.key)) ?? seg.label}</span>
                    <strong>{Math.round(seg.weight * 100)}%</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div
            className="intelligence-mobile-card-primary"
            style={barBg ? { backgroundColor: barBg } : undefined}
          >
            <IntelligenceBar value={val} dimension={focusDim} />
          </div>
        )}

        <div className="intelligence-mobile-mini-bars" aria-label="Key differentiating traits">
          {diffDims.map((dim) => {
            const score = p.scores[dim.key];
            return (
              <div key={dim.key} className="intelligence-mobile-mini-row">
                <span className="intelligence-mobile-mini-label">{getHumanDimLabel(dim.key)}</span>
                <span className="intelligence-mobile-mini-track" aria-hidden="true">
                  <span
                    className="intelligence-mobile-mini-fill"
                    style={{ width: `${score * 10}%`, backgroundColor: dim.color }}
                  />
                </span>
                <span className="intelligence-mobile-mini-val">{score.toFixed(1)}</span>
              </div>
            );
          })}
        </div>

        <div className="intelligence-mobile-card-stats">
          <span>{p.isCrossbreed ? 'Mix / Cross' : `${p.sizeClass} purebred`}</span>
          <span className="intelligence-mobile-card-actions">
            <button
              type="button"
              className="intelligence-mobile-detail-btn"
              onClick={() => onOpenChart(p)}
            >
              Spirit Chart ✨
            </button>
          </span>
        </div>
      </article>
    );
  };

  return (
    <div className="intelligence-table-anchor intelligence-table-anchor--narrow">
      <div className="intelligence-dimension-chips spirit-mobile-dim-chips" role="group" aria-label="Focus human trait">
        {PERSONALITY_DIMENSIONS.map((dim) => (
          <button
            key={dim.key}
            type="button"
            className={`intelligence-dimension-chip${focusDim === dim.key ? ' is-active' : ''}`}
            style={{ '--chip-color': dim.color } as React.CSSProperties}
            onClick={() => setFocusDim(dim.key)}
          >
            <span className="intelligence-dimension-chip-icon" aria-hidden="true">
              {dim.icon}
            </span>
            <span>{dim.humanShortLabel}</span>
          </button>
        ))}
      </div>

      <div className="intelligence-dimension-explainer">
        <div className="intelligence-mobile-sort-bar">
          <span className="intelligence-dimension-explainer-label">{activeDimMeta.humanLabel}</span>
          <div className="intelligence-mobile-sort-actions">
            <button type="button" className="intelligence-clear-btn" onClick={onToggleRankSort}>
              Rank {sortKey === 'rank' ? (sortDir === 1 ? '▲' : '▼') : '↕'}
            </button>
            <button
              type="button"
              className="intelligence-clear-btn"
              onClick={() => onToggleDimSort(focusDim)}
            >
              Score {sortKey === focusDim ? (sortDir === 1 ? '▲' : '▼') : '↕'}
            </button>
            {hasActiveStudio && (
              <button type="button" className="intelligence-clear-btn" onClick={onToggleMatchSort}>
                Match {sortKey === 'match' ? (sortDir === 1 ? '▲' : '▼') : '↕'}
              </button>
            )}
            <button type="button" className="intelligence-clear-btn" onClick={onToggleColorSort}>
              Colour {sortKey === 'color' ? (sortDir === 1 ? '▲' : '▼') : '↕'}
            </button>
          </div>
        </div>
        <p className="intelligence-dimension-explainer-text">{activeDimMeta.humanDescription}</p>
      </div>

      <div className="intelligence-mobile-card-list" aria-label="Personality breed cards">
        {pinnedList.map((p, i) =>
          renderCard(p, true, i === pinnedList.length - 1 && unpinnedList.length > 0)
        )}
        {(isGated ? unpinnedList.slice(0, MOBILE_CARD_LIMIT) : unpinnedList).map((p) =>
          renderCard(p, false, false)
        )}
      </div>

      {isGated && (
        <div style={{ marginTop: '0.65rem', textAlign: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary intelligence-clear-btn"
            onClick={() => setShowAll(true)}
          >
            Show all {unpinnedList.length} breeds ({unpinnedList.length - MOBILE_CARD_LIMIT} more)
          </button>
        </div>
      )}
    </div>
  );
}

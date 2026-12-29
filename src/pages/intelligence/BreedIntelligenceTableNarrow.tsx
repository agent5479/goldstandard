import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  formatNzdCompact,
  formatNzdFull,
  INTELLIGENCE_DIMENSIONS,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
  type TraitSegment,
} from '../../data/dogIntelligence';
import { getTraitIntensityStyle } from '../../utils/scoreSpectrum';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import IntelligenceBar, { getDimensionCellStyle, getSegmentCellStyleForDimension } from './IntelligenceBar';
import {
  buildSelectedAgilitySplit,
  getTraitFilterScore,
  type TraitFilterKey,
} from './IntelligenceTableFilters';
import BreedDetailSheet from './BreedDetailSheet';

type SortKey = IntelligenceDimension | 'rank' | 'nzd' | 'color' | null;

export interface ActiveSubTraitDisplay {
  trait: TraitFilterKey;
  label: string;
  shortLabel: string;
  hue: string;
  description: string;
  agilityKeys?: readonly AgilityPattern[];
}

interface BreedIntelligenceTableNarrowProps {
  sortKey: SortKey;
  sortDir: 1 | -1;
  activeDimension: IntelligenceDimension;
  activeSubTrait?: ActiveSubTraitDisplay | null;
  onActiveDimensionChange?: (key: IntelligenceDimension) => void;
  toggleRankSort: () => void;
  toggleSort: (key: IntelligenceDimension) => void;
  toggleNzdSort?: () => void;
  toggleColorSort?: () => void;
  togglePin: (breed: string) => void;
  pinLimitReached?: boolean;
  pinnedList: DogIntelligenceProfile[];
  unpinnedList: DogIntelligenceProfile[];
  getRank: (breed: string) => number;
  detailBreed: { name: string; breedKeys: string[] } | null;
  onOpenDetail: (name: string, breedKeys: string[]) => void;
  onCloseDetail: () => void;
}

const MOBILE_CARD_GATE_LIMIT = 25;

function renderPrimaryBar(
  profile: DogIntelligenceProfile,
  activeDimension: IntelligenceDimension,
  activeSubTrait: ActiveSubTraitDisplay | null | undefined
): { barContent: ReactNode; barBg?: string; segments?: TraitSegment[] } {
  const subTraitVal = activeSubTrait
    ? getTraitFilterScore(profile, activeSubTrait.trait)
    : undefined;

  if (activeSubTrait && activeSubTrait.agilityKeys && activeSubTrait.agilityKeys.length >= 2) {
    const split = buildSelectedAgilitySplit(profile, activeSubTrait.agilityKeys);
    return {
      barBg: getSegmentCellStyleForDimension(split.segments, 'agil').backgroundColor as string | undefined,
      segments: split.segments,
      barContent: (
        <IntelligenceBar
          mode="segments"
          segments={split.segments}
          value={split.score}
          dimension="agil"
        />
      ),
    };
  }

  if (activeSubTrait && subTraitVal !== undefined) {
    return {
      barBg: getTraitIntensityStyle(activeSubTrait.hue, subTraitVal, { floor: 1, ceiling: 10 })
        .cellBackground,
      barContent: <IntelligenceBar value={subTraitVal} hue={activeSubTrait.hue} />,
    };
  }

  if (
    activeDimension === 'inst' ||
    activeDimension === 'neuro' ||
    activeDimension === 'soc_dog' ||
    activeDimension === 'soc_human' ||
    activeDimension === 'agil'
  ) {
    const segs =
      activeDimension === 'inst'
        ? profile.instinctSegments
        : activeDimension === 'neuro'
          ? profile.neuroSegments
          : activeDimension === 'soc_dog'
            ? profile.socialSegments
            : activeDimension === 'soc_human'
              ? profile.humanSocialSegments
              : profile.agilitySegments;
    return {
      barBg: getSegmentCellStyleForDimension(segs, activeDimension).backgroundColor as string | undefined,
      segments: segs,
      barContent: (
        <IntelligenceBar
          mode="segments"
          segments={segs}
          value={profile.scores[activeDimension]}
          dimension={activeDimension}
        />
      ),
    };
  }

  return {
    barBg: getDimensionCellStyle(activeDimension, profile.scores[activeDimension]).backgroundColor,
    barContent: <IntelligenceBar value={profile.scores[activeDimension]} dimension={activeDimension} />,
  };
}

function renderNarrowCard(
  profile: DogIntelligenceProfile,
  rank: number,
  isPinned: boolean,
  showDivider: boolean,
  activeDimension: IntelligenceDimension,
  activeSubTrait: ActiveSubTraitDisplay | null | undefined,
  diffDimensions: (typeof INTELLIGENCE_DIMENSIONS)[number][],
  pinLimitReached: boolean,
  segmentsExpanded: boolean,
  onToggleSegments: (breed: string) => void,
  togglePin: (breed: string) => void,
  onOpenDetail: (name: string, breedKeys: string[]) => void
): ReactNode {
  const { barContent, barBg, segments } = renderPrimaryBar(profile, activeDimension, activeSubTrait);
  const hasSegments = Boolean(segments && segments.length > 0);

  return (
    <article
      key={profile.breed}
      className={`intelligence-mobile-card${isPinned ? ' is-pinned' : ''}${showDivider ? ' pin-divider' : ''}`}
    >
      <div className="intelligence-mobile-card-head">
        <button
          type="button"
          className={`intelligence-pin-btn${isPinned ? ' is-pinned' : ''}`}
          disabled={!isPinned && pinLimitReached}
          onClick={() => togglePin(profile.breed)}
          aria-pressed={isPinned}
          aria-label={isPinned ? `Unpin ${profile.breed}` : `Pin ${profile.breed}`}
          title={isPinned ? 'Unpin' : 'Pin'}
        >
          {isPinned ? '●' : '○'}
        </button>
        <span className="intelligence-mobile-card-rank">#{rank}</span>
        <button
          type="button"
          className="intelligence-breed-open-btn intelligence-mobile-card-name"
          onClick={() => onOpenDetail(profile.breed, profile.breedKeys)}
        >
          <BreedTitleWithAliases breedName={profile.breed} />
        </button>
        <span className="intelligence-mobile-card-size">{profile.sizeClass}</span>
      </div>

      {hasSegments ? (
        <div className="intelligence-mobile-segment-wrap">
          <button
            type="button"
            className="intelligence-mobile-card-primary intelligence-mobile-card-primary--tappable"
            style={barBg ? { backgroundColor: barBg } : undefined}
            aria-expanded={segmentsExpanded}
            onClick={() => onToggleSegments(profile.breed)}
          >
            {barContent}
            <span className="intelligence-mobile-segment-hint">
              {segmentsExpanded ? 'Hide split ▴' : 'Tap for % split ▾'}
            </span>
          </button>
          {segmentsExpanded && segments && (
            <ul className="intelligence-mobile-segment-chips" aria-label="Trait proportion breakdown">
              {segments.map((seg) => (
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
      ) : (
        <div
          className="intelligence-mobile-card-primary"
          style={barBg ? { backgroundColor: barBg } : undefined}
        >
          {barContent}
        </div>
      )}

      <div className="intelligence-mobile-mini-bars" aria-label="Key differentiating traits">
        {diffDimensions.map((dim) => {
          const val = profile.scores[dim.key];
          return (
            <div key={dim.key} className="intelligence-mobile-mini-row">
              <span className="intelligence-mobile-mini-label">{dim.label}</span>
              <span className="intelligence-mobile-mini-track" aria-hidden="true">
                <span
                  className="intelligence-mobile-mini-fill"
                  style={{ width: `${val * 10}%`, backgroundColor: dim.color }}
                />
              </span>
              <span className="intelligence-mobile-mini-val">{val.toFixed(1)}</span>
            </div>
          );
        })}
      </div>

      <div className="intelligence-mobile-card-stats">
        <span title={profile.coatColorNote}>
          <CoatColorSwatches
            colors={profile.coatColors}
            note={profile.coatColorNote}
            maxSwatches={4}
          />
        </span>
        <span title={formatNzdFull(profile.priceNzd)}>
          Est. NZD <strong>{formatNzdCompact(profile.priceNzd)}</strong>
        </span>
        <span className="intelligence-mobile-card-actions">
          <button
            type="button"
            className="intelligence-mobile-detail-btn"
            onClick={() => onOpenDetail(profile.breed, profile.breedKeys)}
          >
            Details
          </button>
          <Link to={`/breeds/${profile.slug}`} className="intelligence-mobile-page-link">
            Breed page →
          </Link>
        </span>
      </div>
    </article>
  );
}

export default function BreedIntelligenceTableNarrow({
  sortKey,
  sortDir,
  activeDimension,
  activeSubTrait,
  toggleRankSort,
  toggleSort,
  toggleNzdSort,
  togglePin,
  pinLimitReached = false,
  pinnedList,
  unpinnedList,
  getRank,
  detailBreed,
  onOpenDetail,
  onCloseDetail,
}: BreedIntelligenceTableNarrowProps) {
  const [showAllOverride, setShowAllOverride] = useState(false);
  const [expandedSegmentBreeds, setExpandedSegmentBreeds] = useState<Set<string>>(() => new Set());
  const toggleSegmentBreed = (breed: string) => {
    setExpandedSegmentBreeds((prev) => {
      const next = new Set(prev);
      if (next.has(breed)) next.delete(breed);
      else next.add(breed);
      return next;
    });
  };
  const allMatches = useMemo(() => [...pinnedList, ...unpinnedList], [pinnedList, unpinnedList]);
  const totalCount = allMatches.length;
  const isGated = totalCount > MOBILE_CARD_GATE_LIMIT && !showAllOverride;

  // Show top 8 dimensions with the widest spread across remaining filtered breeds
  const diffDimensions = useMemo(() => {
    const candidateDims = INTELLIGENCE_DIMENSIONS.filter((d) => d.key !== activeDimension);
    if (allMatches.length <= 1) {
      return candidateDims.slice(0, 8);
    }
    return candidateDims
      .map((dim) => {
        const vals = allMatches.map((p) => p.scores[dim.key]);
        const spread = Math.max(...vals) - Math.min(...vals);
        return { dim, spread };
      })
      .sort((a, b) => b.spread - a.spread)
      .slice(0, 8)
      .map((entry) => entry.dim);
  }, [allMatches, activeDimension]);

  const activeDim = INTELLIGENCE_DIMENSIONS.find((d) => d.key === activeDimension)!;
  const activeTitle = activeSubTrait ? activeSubTrait.label : activeDim.label;

  return (
    <div className="intelligence-table-anchor intelligence-table-anchor--narrow">
      <div className="intelligence-dimension-explainer">
        <div className="intelligence-mobile-sort-bar">
          <span className="intelligence-dimension-explainer-label">{activeTitle}</span>
          <div className="intelligence-mobile-sort-actions">
            <button
              type="button"
              className="intelligence-clear-btn"
              onClick={toggleRankSort}
            >
              Rank {sortKey === 'rank' ? (sortDir === 1 ? '▲' : '▼') : '↕'}
            </button>
            {!activeSubTrait && (
              <button
                type="button"
                className="intelligence-clear-btn"
                onClick={() => toggleSort(activeDimension)}
              >
                Score {sortKey === activeDimension ? (sortDir === 1 ? '▲' : '▼') : '↕'}
              </button>
            )}
            {toggleNzdSort && (
              <button
                type="button"
                className="intelligence-clear-btn"
                onClick={toggleNzdSort}
              >
                NZD {sortKey === 'nzd' ? (sortDir === 1 ? '▲' : '▼') : '↕'}
              </button>
            )}
          </div>
        </div>
        <p className="intelligence-dimension-explainer-text">
          {activeSubTrait ? activeSubTrait.description : activeDim.description}
        </p>
      </div>

      {isGated ? (
        <div className="intelligence-mobile-gate-card" role="region" aria-label="Narrow down breed list">
          <p className="intelligence-mobile-gate-count">
            <strong>{totalCount}</strong> breeds match right now
          </p>
          <p className="intelligence-mobile-gate-text">
            Apply more <strong>Size</strong>, <strong>Instinct</strong>, or{' '}
            <strong>Specialist filters</strong> above (or search by name) until{' '}
            <strong>{MOBILE_CARD_GATE_LIMIT} or fewer</strong> breeds remain — then each breed card
            will display miniature comparison bars across its biggest points of difference.
          </p>
          {pinnedList.length > 0 && (
            <p className="intelligence-mobile-gate-pinned-note">
              Showing your {pinnedList.length} pinned breed{pinnedList.length === 1 ? '' : 's'} below:
            </p>
          )}
          <button
            type="button"
            className="intelligence-clear-btn"
            onClick={() => setShowAllOverride(true)}
          >
            Show all {totalCount} cards anyway
          </button>
        </div>
      ) : null}

      <div className="intelligence-mobile-card-list" aria-label="Breed cards">
        {pinnedList.map((profile, i) =>
          renderNarrowCard(
            profile,
            getRank(profile.breed),
            true,
            i === pinnedList.length - 1 && !isGated && unpinnedList.length > 0,
            activeDimension,
            activeSubTrait,
            diffDimensions,
            pinLimitReached,
            expandedSegmentBreeds.has(profile.breed),
            toggleSegmentBreed,
            togglePin,
            onOpenDetail
          )
        )}
        {!isGated &&
          unpinnedList.map((profile) =>
            renderNarrowCard(
              profile,
              getRank(profile.breed),
              false,
              false,
              activeDimension,
              activeSubTrait,
              diffDimensions,
              pinLimitReached,
              expandedSegmentBreeds.has(profile.breed),
              toggleSegmentBreed,
              togglePin,
              onOpenDetail
            )
          )}
      </div>

      {showAllOverride && totalCount > MOBILE_CARD_GATE_LIMIT && (
        <div style={{ marginTop: '0.6rem', textAlign: 'center' }}>
          <button
            type="button"
            className="intelligence-clear-btn"
            onClick={() => setShowAllOverride(false)}
          >
            Collapse back to filter prompt
          </button>
        </div>
      )}

      {detailBreed && (
        <BreedDetailSheet
          breedName={detailBreed.name}
          breedKeys={detailBreed.breedKeys}
          onClose={onCloseDetail}
        />
      )}
    </div>
  );
}

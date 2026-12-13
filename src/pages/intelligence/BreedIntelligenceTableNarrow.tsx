import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  INTELLIGENCE_DIMENSIONS,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import { getTraitIntensityStyle } from '../../utils/scoreSpectrum';
import IntelligenceBar, { getDimensionCellStyle, getSegmentCellStyleForDimension } from './IntelligenceBar';
import {
  buildSelectedAgilitySplit,
  getTraitFilterScore,
  type TraitFilterKey,
} from './IntelligenceTableFilters';
import BreedDetailSheet from './BreedDetailSheet';

type SortKey = IntelligenceDimension | 'rank' | null;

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
  togglePin: (breed: string) => void;
  pinLimitReached?: boolean;
  pinnedList: DogIntelligenceProfile[];
  unpinnedList: DogIntelligenceProfile[];
  getRank: (breed: string) => number;
  detailBreed: { name: string; breedKeys: string[] } | null;
  onOpenDetail: (name: string, breedKeys: string[]) => void;
  onCloseDetail: () => void;
}

function renderNarrowCard(
  profile: DogIntelligenceProfile,
  rank: number,
  isPinned: boolean,
  showDivider: boolean,
  activeDimension: IntelligenceDimension,
  activeSubTrait: ActiveSubTraitDisplay | null | undefined,
  pinLimitReached: boolean,
  togglePin: (breed: string) => void,
  onOpenDetail: (name: string, breedKeys: string[]) => void
): ReactNode {
  const subTraitVal = activeSubTrait
    ? getTraitFilterScore(profile, activeSubTrait.trait)
    : undefined;

  let barContent: ReactNode;
  let barBg: string | undefined;

  if (activeSubTrait && activeSubTrait.agilityKeys && activeSubTrait.agilityKeys.length >= 2) {
    const split = buildSelectedAgilitySplit(profile, activeSubTrait.agilityKeys);
    barBg = getSegmentCellStyleForDimension(split.segments, 'agil').backgroundColor as string | undefined;
    barContent = (
      <IntelligenceBar
        mode="segments"
        segments={split.segments}
        value={split.score}
        dimension="agil"
      />
    );
  } else if (activeSubTrait && subTraitVal !== undefined) {
    barBg = getTraitIntensityStyle(activeSubTrait.hue, subTraitVal, { floor: 1, ceiling: 10 }).cellBackground;
    barContent = <IntelligenceBar value={subTraitVal} hue={activeSubTrait.hue} />;
  } else if (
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
    barBg = getSegmentCellStyleForDimension(segs, activeDimension).backgroundColor as string | undefined;
    barContent = (
      <IntelligenceBar
        mode="segments"
        segments={segs}
        value={profile.scores[activeDimension]}
        dimension={activeDimension}
      />
    );
  } else {
    barBg = getDimensionCellStyle(activeDimension, profile.scores[activeDimension]).backgroundColor;
    barContent = (
      <IntelligenceBar value={profile.scores[activeDimension]} dimension={activeDimension} />
    );
  }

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
          {profile.breed}
        </button>
        <span className="intelligence-mobile-card-size">{profile.sizeClass}</span>
      </div>

      <div
        className="intelligence-mobile-card-primary"
        style={barBg ? { backgroundColor: barBg } : undefined}
      >
        {barContent}
      </div>

      <div className="intelligence-mobile-card-stats">
        <span>IQ <strong>{profile.scores.iq.toFixed(1)}</strong></span>
        <span>Workload <strong>{profile.scores.workload.toFixed(1)}</strong></span>
        <span>Agil <strong>{profile.scores.agil.toFixed(1)}</strong></span>
        <span className="intelligence-mobile-card-actions">
          <button
            type="button"
            className="intelligence-mobile-detail-btn"
            onClick={() => onOpenDetail(profile.breed, profile.breedKeys)}
          >
            Details
          </button>
          <Link to={`/breeds/${profile.slug}`} className="intelligence-mobile-page-link">
            Page →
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
  togglePin,
  pinLimitReached = false,
  pinnedList,
  unpinnedList,
  getRank,
  detailBreed,
  onOpenDetail,
  onCloseDetail,
}: BreedIntelligenceTableNarrowProps) {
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
          </div>
        </div>
        <p className="intelligence-dimension-explainer-text">
          {activeSubTrait ? activeSubTrait.description : activeDim.description}
        </p>
      </div>

      <div className="intelligence-mobile-card-list" aria-label="Breed cards">
        {pinnedList.map((profile, i) =>
          renderNarrowCard(
            profile,
            getRank(profile.breed),
            true,
            i === pinnedList.length - 1 && unpinnedList.length > 0,
            activeDimension,
            activeSubTrait,
            pinLimitReached,
            togglePin,
            onOpenDetail
          )
        )}
        {unpinnedList.map((profile) =>
          renderNarrowCard(
            profile,
            getRank(profile.breed),
            false,
            false,
            activeDimension,
            activeSubTrait,
            pinLimitReached,
            togglePin,
            onOpenDetail
          )
        )}
      </div>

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

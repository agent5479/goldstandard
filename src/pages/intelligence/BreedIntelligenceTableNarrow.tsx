import type { ReactNode } from 'react';
import {
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import { getTraitIntensityStyle } from '../../utils/scoreSpectrum';
import IntelligenceBar from './IntelligenceBar';
import IntelligenceColumnHeader from './IntelligenceColumnHeader';
import IntelligenceDimensionChip from './IntelligenceDimensionChip';
import IntelligenceScoreCell from './IntelligenceScoreCell';
import { getTraitFilterScore, type TraitFilterKey } from './IntelligenceTableFilters';
import BreedDetailSheet from './BreedDetailSheet';

type SortKey = IntelligenceDimension | 'rank' | null;

export interface ActiveSubTraitDisplay {
  trait: TraitFilterKey;
  label: string;
  shortLabel: string;
  hue: string;
  description: string;
}

interface BreedIntelligenceTableNarrowProps {
  sortKey: SortKey;
  sortDir: 1 | -1;
  activeDimension: IntelligenceDimension;
  activeSubTrait?: ActiveSubTraitDisplay | null;
  onActiveDimensionChange: (key: IntelligenceDimension) => void;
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

function renderNarrowRow(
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

  return (
    <tr
      key={profile.breed}
      className={`intelligence-table-row--narrow${isPinned ? ' is-pinned' : ''}${showDivider ? ' pin-divider' : ''}`}
    >
      <td className="intelligence-narrow-actions">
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
      </td>
      <td className="intelligence-rank">{rank}</td>
      <td className="intelligence-breed intelligence-breed--narrow">
        <button
          type="button"
          className="intelligence-breed-open-btn"
          onClick={() => onOpenDetail(profile.breed, profile.breedKeys)}
        >
          {profile.breed}
        </button>
      </td>
      {activeSubTrait && subTraitVal !== undefined ? (
        <td
          className="intelligence-score-cell"
          style={{
            backgroundColor: getTraitIntensityStyle(activeSubTrait.hue, subTraitVal, { floor: 1, ceiling: 10 })
              .cellBackground,
          }}
        >
          <IntelligenceBar value={subTraitVal} hue={activeSubTrait.hue} />
        </td>
      ) : (
        <IntelligenceScoreCell profile={profile} dimension={activeDimension} />
      )}
    </tr>
  );
}

export default function BreedIntelligenceTableNarrow({
  sortKey,
  sortDir,
  activeDimension,
  activeSubTrait,
  onActiveDimensionChange,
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
  const rankTipLabel = activeSubTrait ? `${activeSubTrait.label} rank` : `${activeDim.label} rank`;
  const rankDescription = activeSubTrait
    ? `Rank by ${activeSubTrait.label.toLowerCase()} — tap to sort.`
    : `Rank by ${activeDim.label.toLowerCase()} — tap to sort.`;

  return (
    <div className="intelligence-table-anchor intelligence-table-anchor--narrow">
      <div className="intelligence-dimension-explainer">
        <span className="intelligence-dimension-explainer-label">
          Rank &amp; view column (tap to rank filtered breeds)
        </span>
      </div>
      <div className="intelligence-dimension-chips" role="group" aria-label="Select score dimension to rank and view">
        {INTELLIGENCE_DIMENSIONS.map((dim) => (
          <IntelligenceDimensionChip
            key={dim.key}
            label={dim.label}
            shortLabel={dim.shortLabel}
            color={dim.color}
            active={!activeSubTrait && dim.key === activeDimension}
            onSelect={() => onActiveDimensionChange(dim.key)}
          />
        ))}
      </div>

      <div className="intelligence-dimension-explainer">
        <span className="intelligence-dimension-explainer-label">
          {activeSubTrait ? activeSubTrait.label : activeDim.label}
        </span>
        <p className="intelligence-dimension-explainer-text">
          {activeSubTrait ? activeSubTrait.description : activeDim.description}
        </p>
      </div>

      <div
        className="intelligence-table-scroll intelligence-table-scroll--narrow"
        tabIndex={0}
        aria-label="Breed rankings — scroll to browse breeds"
      >
        <table className="intelligence-table intelligence-table--narrow">
          <thead>
            <tr>
              <th className="intelligence-narrow-actions-col" aria-label="Pin" />
              <IntelligenceColumnHeader
                label="Ranking"
                tipLabel={rankTipLabel}
                description={rankDescription}
                sortIndicator={sortKey === 'rank' ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
                onClick={toggleRankSort}
                ariaSort={
                  sortKey === 'rank'
                    ? sortDir === 1
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                className="intelligence-rank-col"
                style={{ width: 76 }}
              />
              <th className="intelligence-breed-col">Breed</th>
              <IntelligenceColumnHeader
                label={activeSubTrait ? activeSubTrait.label : activeDim.label}
                tipLabel={activeSubTrait ? activeSubTrait.label : activeDim.label}
                description={activeSubTrait ? activeSubTrait.description : activeDim.description}
                sortIndicator={!activeSubTrait && sortKey === activeDimension ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
                onClick={activeSubTrait ? toggleRankSort : () => toggleSort(activeDimension)}
                ariaSort={
                  !activeSubTrait && sortKey === activeDimension
                    ? sortDir === 1
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                className="intelligence-score-col"
              />
            </tr>
          </thead>
          <tbody>
            {pinnedList.map((profile, i) =>
              renderNarrowRow(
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
              renderNarrowRow(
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
          </tbody>
        </table>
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

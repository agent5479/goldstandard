import type { ReactNode } from 'react';
import {
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
  type InstinctSubtype,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import { getTraitIntensityStyle } from '../../utils/scoreSpectrum';
import IntelligenceBar from './IntelligenceBar';
import IntelligenceColumnHeader from './IntelligenceColumnHeader';
import IntelligenceDimensionChip from './IntelligenceDimensionChip';
import IntelligenceScoreCell from './IntelligenceScoreCell';
import BreedDetailSheet from './BreedDetailSheet';

type SortKey = IntelligenceDimension | 'rank' | null;

interface ActiveInstinctDisplay {
  keys: InstinctSubtype[];
  label: string;
  shortLabel: string;
  hue: string;
  description: string;
}

function getInstinctDisplayScore(profile: DogIntelligenceProfile, keys: InstinctSubtype[]): number {
  const sum = keys.reduce((acc, k) => acc + profile.instinctScores[k], 0);
  return Math.round((sum / keys.length) * 10) / 10;
}

interface BreedIntelligenceTableNarrowProps {
  sortKey: SortKey;
  sortDir: 1 | -1;
  activeDimension: IntelligenceDimension;
  activeInstinct?: ActiveInstinctDisplay | null;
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
  activeInstinct: ActiveInstinctDisplay | null | undefined,
  pinLimitReached: boolean,
  togglePin: (breed: string) => void,
  onOpenDetail: (name: string, breedKeys: string[]) => void
): ReactNode {
  const instinctVal = activeInstinct
    ? getInstinctDisplayScore(profile, activeInstinct.keys)
    : undefined;

  return (
    <tr
      key={profile.breed}
      className={`intelligence-table-row--narrow${isPinned ? ' is-pinned' : ''}${showDivider ? ' pin-divider' : ''}`}
    >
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
      {activeInstinct && instinctVal !== undefined ? (
        <td
          className="intelligence-score-cell"
          style={{
            backgroundColor: getTraitIntensityStyle(activeInstinct.hue, instinctVal, { floor: 1, ceiling: 10 })
              .cellBackground,
          }}
        >
          <IntelligenceBar value={instinctVal} hue={activeInstinct.hue} />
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
  activeInstinct,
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
  const rankTipLabel = activeInstinct ? `${activeInstinct.label} rank` : `${activeDim.label} rank`;
  const rankDescription = activeInstinct
    ? `Rank by ${activeInstinct.label.toLowerCase()} instinct — tap to sort.`
    : `Rank by ${activeDim.label.toLowerCase()} — tap to sort.`;

  return (
    <div className="intelligence-table-anchor intelligence-table-anchor--narrow">
      <div className="intelligence-dimension-chips" role="group" aria-label="Select score dimension">
        {INTELLIGENCE_DIMENSIONS.map((dim) => (
          <IntelligenceDimensionChip
            key={dim.key}
            label={dim.label}
            shortLabel={dim.shortLabel}
            color={dim.color}
            active={dim.key === activeDimension}
            onSelect={() => onActiveDimensionChange(dim.key)}
          />
        ))}
      </div>

      <div className="intelligence-dimension-explainer">
        <span className="intelligence-dimension-explainer-label">{activeDim.label}</span>
        <p className="intelligence-dimension-explainer-text">{activeDim.description}</p>
      </div>

      <div
        className="intelligence-table-scroll intelligence-table-scroll--narrow"
        tabIndex={0}
        aria-label="Breed rankings — scroll to browse breeds"
      >
        <table className="intelligence-table intelligence-table--narrow">
          <thead>
            <tr>
              <IntelligenceColumnHeader
                label={!activeInstinct && activeDimension === 'iq' ? 'IQ #' : '#'}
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
                style={{ width: 36 }}
              />
              <th className="intelligence-breed-col">Breed</th>
              <th className="intelligence-narrow-actions-col" aria-label="Pin" />
              <IntelligenceColumnHeader
                label={activeInstinct ? activeInstinct.shortLabel : activeDim.shortLabel}
                tipLabel={activeInstinct ? activeInstinct.label : activeDim.label}
                description={activeInstinct ? activeInstinct.description : activeDim.description}
                sortIndicator={!activeInstinct && sortKey === activeDimension ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
                onClick={activeInstinct ? toggleRankSort : () => toggleSort(activeDimension)}
                ariaSort={
                  !activeInstinct && sortKey === activeDimension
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
                activeInstinct,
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
                activeInstinct,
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

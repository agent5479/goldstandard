import { useMemo, useState, type ReactNode } from 'react';
import {
  dogIntelligenceProfiles,
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import { INTELLIGENCE_NARROW_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import IntelligenceColumnHeader from './IntelligenceColumnHeader';
import IntelligenceTableFilters, {
  matchesTableFilters,
  toggleTableFilter,
  type TableFilterKey,
} from './IntelligenceTableFilters';
import BreedIntelligenceTableNarrow from './BreedIntelligenceTableNarrow';
import IntelligenceScoreCell from './IntelligenceScoreCell';
import { BreedDetailPanel, useBreedDetailTip } from './BreedDetailTipRail';
import {
  IntelligenceColumnTipProvider,
  IntelligenceColumnTipOverlay,
  useIntelligenceColumnTip,
} from './IntelligenceColumnTipRail';

type SortKey = IntelligenceDimension | 'rank' | null;

const BREED_FAMILY_KEY: Record<string, string> = {
  'Show Golden Retriever': 'Golden Retriever',
  'Field Golden Retriever': 'Golden Retriever',
  'Poodle (Standard)': 'Poodle',
  'Miniature Poodle': 'Poodle',
  'Toy Poodle': 'Poodle',
  'Australian Shepherd': 'Australian Shepherd',
  'Mini Australian Shepherd': 'Australian Shepherd',
  Dachshund: 'Dachshund',
  'Miniature Dachshund': 'Dachshund',
};

export function getBreedFamily(breedName: string): string {
  return BREED_FAMILY_KEY[breedName] ?? breedName;
}

export function computeDimensionRanks(
  dimension: IntelligenceDimension,
  profiles: DogIntelligenceProfile[] = dogIntelligenceProfiles
): Map<string, number> {
  const sorted = [...profiles].sort(
    (a, b) =>
      b.scores[dimension] - a.scores[dimension] ||
      a.rank - b.rank ||
      a.breed.localeCompare(b.breed)
  );
  const map = new Map<string, number>();
  let currentRank = 1;
  let i = 0;

  while (i < sorted.length) {
    const score = sorted[i].scores[dimension];
    const families = new Set<string>();
    let j = i;
    while (j < sorted.length && sorted[j].scores[dimension] === score) {
      map.set(sorted[j].breed, currentRank);
      families.add(getBreedFamily(sorted[j].breed));
      j++;
    }
    currentRank += families.size;
    i = j;
  }

  return map;
}

interface IntelligenceTableWithTipsProps {
  sortKey: SortKey;
  sortDir: 1 | -1;
  rankDimension: IntelligenceDimension;
  toggleRankSort: () => void;
  toggleSort: (key: IntelligenceDimension) => void;
  pinnedList: DogIntelligenceProfile[];
  unpinnedList: DogIntelligenceProfile[];
  renderRow: (
    profile: DogIntelligenceProfile,
    isPinned: boolean,
    showDivider: boolean
  ) => ReactNode;
}

function IntelligenceTableWithTips({
  sortKey,
  sortDir,
  rankDimension,
  toggleRankSort,
  toggleSort,
  pinnedList,
  unpinnedList,
  renderRow,
}: IntelligenceTableWithTipsProps) {
  const tipContext = useIntelligenceColumnTip();
  const rankDimMeta = INTELLIGENCE_DIMENSIONS.find((d) => d.key === rankDimension)!;
  const activeSortDim = sortKey && sortKey !== 'rank' ? sortKey : null;
  const selectedDim = activeSortDim
    ? INTELLIGENCE_DIMENSIONS.find((d) => d.key === activeSortDim) ?? null
    : null;
  const remainingDimensions = selectedDim
    ? INTELLIGENCE_DIMENSIONS.filter((d) => d.key !== selectedDim.key)
    : INTELLIGENCE_DIMENSIONS;

  const renderDimHeader = (dim: (typeof INTELLIGENCE_DIMENSIONS)[number]) => (
    <IntelligenceColumnHeader
      key={dim.key}
      label={dim.shortLabel}
      tipLabel={dim.label}
      description={dim.description}
      sortIndicator={sortKey === dim.key ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
      onClick={() => toggleSort(dim.key)}
      ariaSort={
        sortKey === dim.key
          ? sortDir === 1
            ? 'ascending'
            : 'descending'
          : 'none'
      }
      style={{ width: 76 }}
    />
  );

  return (
    <div className="intelligence-table-anchor">
      <BreedDetailPanel />
      <IntelligenceColumnTipOverlay />
      <div
        className="intelligence-table-scroll"
        tabIndex={0}
        aria-label="Breed rankings table — scroll to browse all breeds"
      >
        <table className="intelligence-table">
          <thead onMouseLeave={() => tipContext?.hideTip()}>
            <tr>
              <th
                className="intelligence-detail-col"
                scope="col"
                aria-label="Show breed details"
                style={{ width: 36 }}
              />
              <IntelligenceColumnHeader
                label={rankDimension === 'iq' ? 'IQ #' : '#'}
                tipLabel={`${rankDimMeta.label} rank`}
                description={`Rank by ${rankDimMeta.label.toLowerCase()} — click to sort by rank.`}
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
              {selectedDim && renderDimHeader(selectedDim)}
              <th className="intelligence-breed-col" style={{ minWidth: 130 }}>
                Breed
              </th>
              {remainingDimensions.map(renderDimHeader)}
            </tr>
          </thead>
          <tbody>
            {pinnedList.map((profile, i) =>
              renderRow(
                profile,
                true,
                i === pinnedList.length - 1 && unpinnedList.length > 0
              )
            )}
            {unpinnedList.map((profile) => renderRow(profile, false, false))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DesktopBreedTable({
  sortKey,
  sortDir,
  rankDimension,
  getRank,
  toggleRankSort,
  toggleSort,
  togglePin,
  pinnedList,
  unpinnedList,
}: {
  sortKey: SortKey;
  sortDir: 1 | -1;
  rankDimension: IntelligenceDimension;
  getRank: (breed: string) => number;
  toggleRankSort: () => void;
  toggleSort: (key: IntelligenceDimension) => void;
  togglePin: (breed: string) => void;
  pinnedList: DogIntelligenceProfile[];
  unpinnedList: DogIntelligenceProfile[];
}) {
  const breedTip = useBreedDetailTip();

  const activeSortDim = sortKey && sortKey !== 'rank' ? sortKey : null;
  const selectedDim = activeSortDim
    ? INTELLIGENCE_DIMENSIONS.find((d) => d.key === activeSortDim) ?? null
    : null;
  const remainingDimensions = selectedDim
    ? INTELLIGENCE_DIMENSIONS.filter((d) => d.key !== selectedDim.key)
    : INTELLIGENCE_DIMENSIONS;

  const renderDesktopRow = (
    profile: DogIntelligenceProfile,
    isPinned: boolean,
    showDivider: boolean
  ) => {
    const detailOpen = breedTip?.isDetailOpen(profile.breed) ?? false;

    return (
      <tr
        key={profile.breed}
        className={`${isPinned ? 'is-pinned' : ''}${showDivider ? ' pin-divider' : ''}${detailOpen ? ' is-detail-open' : ''}`}
        onClick={() => togglePin(profile.breed)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            togglePin(profile.breed);
          }
        }}
        tabIndex={0}
        role="button"
        aria-pressed={isPinned}
      >
        <td className="intelligence-detail-col">
          <label
            className="intelligence-detail-toggle"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              className="intelligence-detail-checkbox"
              checked={detailOpen}
              onChange={() =>
                breedTip?.toggleDetailBreed({
                  breedName: profile.breed,
                  breedKeys: profile.breedKeys,
                })
              }
              aria-label={`Show details for ${profile.breed}`}
            />
          </label>
        </td>
        <td className="intelligence-rank">{getRank(profile.breed)}</td>
        {selectedDim && <IntelligenceScoreCell key={selectedDim.key} profile={profile} dimension={selectedDim.key} />}
        <td className="intelligence-breed intelligence-breed--tip">
          {isPinned && <span className="intelligence-pin-dot" aria-hidden="true" />}
          <span className="intelligence-breed-label">{profile.breed}</span>
        </td>
        {remainingDimensions.map((dim) => (
          <IntelligenceScoreCell key={dim.key} profile={profile} dimension={dim.key} />
        ))}
      </tr>
    );
  };

  return (
    <IntelligenceTableWithTips
      sortKey={sortKey}
      sortDir={sortDir}
      rankDimension={rankDimension}
      toggleRankSort={toggleRankSort}
      toggleSort={toggleSort}
      pinnedList={pinnedList}
      unpinnedList={unpinnedList}
      renderRow={renderDesktopRow}
    />
  );
}

function matchesSearch(profile: DogIntelligenceProfile, query: string): boolean {
  const q = query.toLowerCase();
  if (profile.breed.toLowerCase().includes(q)) return true;
  return profile.breedKeys.some((key) => key.toLowerCase().includes(q));
}

export default function BreedIntelligenceTable() {
  const isNarrow = useMediaQuery(INTELLIGENCE_NARROW_QUERY);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>(null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [pinned, setPinned] = useState<Set<string>>(() => new Set());
  const [activeFilters, setActiveFilters] = useState<Set<TableFilterKey>>(() => new Set());
  const [activeDimension, setActiveDimension] = useState<IntelligenceDimension>('iq');
  const breedTip = useBreedDetailTip();

  const toggleSort = (key: IntelligenceDimension) => {
    if (sortKey === key && sortDir === -1) {
      setSortKey(null);
      setSortDir(1);
    } else {
      setSortKey(key);
      setSortDir(sortKey === key && sortDir === 1 ? -1 : 1);
    }
  };

  const toggleRankSort = () => {
    if (sortKey === 'rank' && sortDir === -1) {
      setSortKey(null);
      setSortDir(1);
    } else {
      setSortKey('rank');
      setSortDir(sortKey === 'rank' && sortDir === 1 ? -1 : 1);
    }
  };

  const togglePin = (breed: string) => {
    setPinned((prev) => {
      const next = new Set(prev);
      if (next.has(breed)) next.delete(breed);
      else next.add(breed);
      return next;
    });
  };

  const clearPins = () => setPinned(new Set());

  const rankDimension: IntelligenceDimension = isNarrow
    ? activeDimension
    : sortKey && sortKey !== 'rank'
      ? sortKey
      : 'iq';

  const filteredByBadges = useMemo(
    () => dogIntelligenceProfiles.filter((p) => matchesTableFilters(p, activeFilters)),
    [activeFilters]
  );

  const rankMap = useMemo(
    () => computeDimensionRanks(rankDimension, filteredByBadges),
    [rankDimension, filteredByBadges]
  );
  const getRank = (breed: string) => rankMap.get(breed) ?? 0;

  const sortFn = (a: DogIntelligenceProfile, b: DogIntelligenceProfile) => {
    if (!sortKey) return getRank(a.breed) - getRank(b.breed);
    if (sortKey === 'rank') return sortDir * (getRank(a.breed) - getRank(b.breed));
    return sortDir * (b.scores[sortKey] - a.scores[sortKey]) || getRank(a.breed) - getRank(b.breed);
  };

  const { pinnedList, unpinnedList } = useMemo(() => {
    const filtered = filteredByBadges.filter((p) => matchesSearch(p, search));
    return {
      pinnedList: filtered.filter((p) => pinned.has(p.breed)).sort(sortFn),
      unpinnedList: filtered.filter((p) => !pinned.has(p.breed)).sort(sortFn),
    };
  }, [filteredByBadges, search, pinned, sortKey, sortDir, rankMap]);

  const handleActiveDimensionChange = (key: IntelligenceDimension) => {
    setActiveDimension(key);
    setSortKey(null);
    setSortDir(1);
  };

  const tableContent = isNarrow ? (
    <BreedIntelligenceTableNarrow
      sortKey={sortKey}
      sortDir={sortDir}
      activeDimension={activeDimension}
      onActiveDimensionChange={handleActiveDimensionChange}
      toggleRankSort={toggleRankSort}
      toggleSort={toggleSort}
      togglePin={togglePin}
      pinnedList={pinnedList}
      unpinnedList={unpinnedList}
      getRank={getRank}
      detailBreed={
        breedTip?.detailBreed
          ? { name: breedTip.detailBreed.breedName, breedKeys: breedTip.detailBreed.breedKeys }
          : null
      }
      onOpenDetail={(name, breedKeys) =>
        breedTip?.toggleDetailBreed({ breedName: name, breedKeys })
      }
      onCloseDetail={() => breedTip?.clearDetailBreed()}
    />
  ) : (
    <DesktopBreedTable
      sortKey={sortKey}
      sortDir={sortDir}
      rankDimension={rankDimension}
      getRank={getRank}
      toggleRankSort={toggleRankSort}
      toggleSort={toggleSort}
      togglePin={togglePin}
      pinnedList={pinnedList}
      unpinnedList={unpinnedList}
    />
  );

  return (
    <IntelligenceColumnTipProvider>
      <div className="intelligence-table-wrap">
        <h2 className="visually-hidden">
          {isNarrow
            ? 'Dog breeds ranked by dimension. Select a dimension, tap a breed for details, and use the pin button to compare breeds.'
            : 'Dog breeds ranked across ten dimensions. Tick a row checkbox to read temperament details above the table; click a row to pin it for comparison.'}
        </h2>

        <div className="intelligence-controls">
          <input
            type="text"
            className="intelligence-search"
            placeholder="Search breed…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search breeds"
          />
          {pinned.size > 0 && (
            <span className="intelligence-pin-count">{pinned.size} pinned</span>
          )}
          {pinned.size > 0 && (
            <button type="button" className="intelligence-clear-btn" onClick={clearPins}>
              Clear pins
            </button>
          )}
        </div>

        <IntelligenceTableFilters
          activeFilters={activeFilters}
          onToggle={(key) => setActiveFilters((prev) => toggleTableFilter(prev, key))}
          onClear={() => setActiveFilters(new Set())}
        />

        {tableContent}

        <p className="intelligence-tip">
          Scroll the table to browse all {pinnedList.length + unpinnedList.length} breeds
          {search ? ' matching your search' : ''}
          {activeFilters.size > 0 ? ' matching your filters' : ''}.
        </p>
        {isNarrow ? (
          <>
            <p className="intelligence-tip">
              Select a dimension chip to choose which score column is shown. Tap filter badges to narrow breeds
              by instinct, stress pattern, or column strength — breeds must match every selected filter. Tap a
              breed name for details; use the pin button to compare breeds.
            </p>
            <p className="intelligence-tip">
              Cognitive columns use green vividness (pale at low scores). Behavioural columns use colour for
              type and vividness for strength.
            </p>
          </>
        ) : (
          <>
            <p className="intelligence-tip">
              The <strong>#</strong> column updates to show the rank for whichever column you sort by (overall
              IQ by default). Cognitive columns shade green (vivid at high, pale at low); behavioural columns use
              colour for type and vividness for strength.
            </p>
            <p className="intelligence-tip">
              Tap filter badges to narrow the breed list by instinct type, stress pattern, or column strength.
              Breeds must match every selected filter. Tick a row checkbox to open temperament details above
              the table; click a row to pin it for comparison.
            </p>
          </>
        )}
        <p className="intelligence-tip">
          All scores are on a 1–10 scale. Coren&apos;s top-tier breeds use his obedience/working rankings as a
          baseline; cognitive sub-scores, behavioural columns, and line splits (such as Field vs Show Golden
          Retriever) are our own expert-informed estimates, not Coren&apos;s.
        </p>
      </div>
    </IntelligenceColumnTipProvider>
  );
}

import { useMemo, useState, type ReactNode } from 'react';
import {
  dogIntelligenceProfiles,
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
  type InstinctSubtype,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import { INTELLIGENCE_NARROW_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import { getTraitIntensityStyle } from '../../utils/scoreSpectrum';
import IntelligenceBar from './IntelligenceBar';
import IntelligenceColumnHeader from './IntelligenceColumnHeader';
import IntelligenceTableFilters, {
  matchesTableFilters,
  toggleTableFilter,
  type TableFilterKey,
} from './IntelligenceTableFilters';
import BreedIntelligenceTableNarrow from './BreedIntelligenceTableNarrow';
import IntelligenceScoreCell from './IntelligenceScoreCell';
import PinnedComparisonStrip from './PinnedComparisonStrip';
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

export function computeRanksByScorer(
  scorer: (profile: DogIntelligenceProfile) => number,
  profiles: DogIntelligenceProfile[] = dogIntelligenceProfiles
): Map<string, number> {
  const sorted = [...profiles].sort(
    (a, b) =>
      scorer(b) - scorer(a) ||
      a.rank - b.rank ||
      a.breed.localeCompare(b.breed)
  );
  const map = new Map<string, number>();
  let currentRank = 1;
  let i = 0;

  while (i < sorted.length) {
    const score = scorer(sorted[i]);
    const families = new Set<string>();
    let j = i;
    while (j < sorted.length && scorer(sorted[j]) === score) {
      map.set(sorted[j].breed, currentRank);
      families.add(getBreedFamily(sorted[j].breed));
      j++;
    }
    currentRank += families.size;
    i = j;
  }

  return map;
}

export function computeDimensionRanks(
  dimension: IntelligenceDimension,
  profiles: DogIntelligenceProfile[] = dogIntelligenceProfiles
): Map<string, number> {
  return computeRanksByScorer((p) => p.scores[dimension], profiles);
}

interface ActiveInstinctColumn {
  keys: InstinctSubtype[];
  label: string;
  shortLabel: string;
  hue: string;
  description: string;
}

function getInstinctColumnScore(profile: DogIntelligenceProfile, keys: InstinctSubtype[]): number {
  const sum = keys.reduce((acc, k) => acc + profile.instinctScores[k], 0);
  return Math.round((sum / keys.length) * 10) / 10;
}

interface IntelligenceTableWithTipsProps {
  sortKey: SortKey;
  sortDir: 1 | -1;
  rankDimension: IntelligenceDimension;
  activeInstinct?: ActiveInstinctColumn | null;
  rankLabelOverride?: string | null;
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
  activeInstinct,
  rankLabelOverride,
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
  const hasLeadingCol = Boolean(selectedDim || activeInstinct);
  const remainingDimensions = selectedDim
    ? INTELLIGENCE_DIMENSIONS.filter((d) => d.key !== selectedDim.key)
    : INTELLIGENCE_DIMENSIONS;
  const rankTipLabel = rankLabelOverride ? `${rankLabelOverride} rank` : `${rankDimMeta.label} rank`;
  const rankDescription = rankLabelOverride
    ? `Rank by ${rankLabelOverride.toLowerCase()} — click to sort by rank.`
    : `Rank by ${rankDimMeta.label.toLowerCase()} — click to sort by rank.`;

  const renderDimHeader = (dim: (typeof INTELLIGENCE_DIMENSIONS)[number], isSelected = false) => (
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
      className={isSelected ? 'is-sorted-col is-sticky-col is-sticky-col--sorted' : undefined}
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
        <table className={`intelligence-table${hasLeadingCol ? ' has-sorted-col' : ''}`}>
          <thead onMouseLeave={() => tipContext?.hideTip()}>
            <tr>
              <th
                className="intelligence-detail-col is-sticky-col is-sticky-col--detail"
                scope="col"
                aria-label="Pin breed to top"
                title="Pin breed to top"
                style={{ width: 36 }}
              />
              <IntelligenceColumnHeader
                label={!rankLabelOverride && rankDimension === 'iq' ? 'IQ #' : '#'}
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
                className="intelligence-rank-col is-sticky-col is-sticky-col--rank"
                style={{ width: 36 }}
              />
              {selectedDim && renderDimHeader(selectedDim, true)}
              {!selectedDim && activeInstinct && (
                <IntelligenceColumnHeader
                  key={`inst-col-${activeInstinct.keys.join('-')}`}
                  label={activeInstinct.shortLabel}
                  tipLabel={activeInstinct.label}
                  description={activeInstinct.description}
                  sortIndicator={sortKey === 'rank' ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
                  onClick={toggleRankSort}
                  ariaSort={
                    sortKey === 'rank'
                      ? sortDir === 1
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                  className="is-sorted-col is-sticky-col is-sticky-col--sorted"
                  style={{ width: 76 }}
                />
              )}
              <th
                className="intelligence-breed-col is-sticky-col is-sticky-col--breed is-sticky-edge"
                style={{ minWidth: 140 }}
              >
                Breed
              </th>
              {remainingDimensions.map((dim) => renderDimHeader(dim, false))}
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
  activeInstinct,
  rankLabelOverride,
  getRank,
  toggleRankSort,
  toggleSort,
  togglePin,
  pinLimitReached,
  pinnedList,
  unpinnedList,
}: {
  sortKey: SortKey;
  sortDir: 1 | -1;
  rankDimension: IntelligenceDimension;
  activeInstinct?: ActiveInstinctColumn | null;
  rankLabelOverride?: string | null;
  getRank: (breed: string) => number;
  toggleRankSort: () => void;
  toggleSort: (key: IntelligenceDimension) => void;
  togglePin: (breed: string) => void;
  pinLimitReached: boolean;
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
    const openDetails = () =>
      breedTip?.toggleDetailBreed({
        breedName: profile.breed,
        breedKeys: profile.breedKeys,
      });

    return (
      <tr
        key={profile.breed}
        className={`${isPinned ? 'is-pinned' : ''}${showDivider ? ' pin-divider' : ''}${detailOpen ? ' is-detail-open' : ''}`}
        onClick={openDetails}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDetails();
          }
        }}
        tabIndex={0}
        role="button"
        aria-pressed={detailOpen}
      >
        <td className="intelligence-detail-col is-sticky-col is-sticky-col--detail">
          <label
            className="intelligence-detail-toggle"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              className="intelligence-detail-checkbox"
              checked={isPinned}
              disabled={!isPinned && pinLimitReached}
              onChange={() => togglePin(profile.breed)}
              aria-label={
                isPinned
                  ? `Unpin ${profile.breed} from top`
                  : pinLimitReached
                    ? `Mongrel mode limit reached (max 4 breeds)`
                    : `Pin ${profile.breed} to top`
              }
            />
          </label>
        </td>
        <td className="intelligence-rank is-sticky-col is-sticky-col--rank">{getRank(profile.breed)}</td>
        {selectedDim && (
          <IntelligenceScoreCell
            key={selectedDim.key}
            profile={profile}
            dimension={selectedDim.key}
            className="is-sorted-col is-sticky-col is-sticky-col--sorted"
          />
        )}
        {!selectedDim && activeInstinct && (
          <td
            key={`inst-cell-${activeInstinct.keys.join('-')}`}
            className="intelligence-score-cell is-sorted-col is-sticky-col is-sticky-col--sorted"
            style={{
              backgroundColor: getTraitIntensityStyle(
                activeInstinct.hue,
                getInstinctColumnScore(profile, activeInstinct.keys),
                { floor: 1, ceiling: 10 }
              ).cellBackground,
            }}
          >
            <IntelligenceBar
              value={getInstinctColumnScore(profile, activeInstinct.keys)}
              hue={activeInstinct.hue}
            />
          </td>
        )}
        <td className="intelligence-breed intelligence-breed--tip is-sticky-col is-sticky-col--breed is-sticky-edge">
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
      activeInstinct={activeInstinct}
      rankLabelOverride={rankLabelOverride}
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
  const [isMongrelMode, setIsMongrelMode] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Set<TableFilterKey>>(() => new Set());
  const [activeDimension, setActiveDimension] = useState<IntelligenceDimension>('iq');
  const [userChoseDimension, setUserChoseDimension] = useState(false);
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
      if (next.has(breed)) {
        next.delete(breed);
      } else {
        if (isMongrelMode && next.size >= 4) return prev;
        next.add(breed);
      }
      return next;
    });
  };

  const handleToggleMongrelMode = (nextMode: boolean) => {
    setIsMongrelMode(nextMode);
    if (nextMode) {
      setPinned((prev) => {
        if (prev.size <= 4) return prev;
        return new Set([...prev].slice(0, 4));
      });
    }
  };

  const clearPins = () => setPinned(new Set());

  const selectedInstincts = useMemo(
    () =>
      [...activeFilters]
        .filter((k) => k.startsWith('inst:'))
        .map((k) => k.slice(5) as InstinctSubtype),
    [activeFilters]
  );

  const rankByInstinct =
    selectedInstincts.length > 0 &&
    (!sortKey || sortKey === 'rank') &&
    (!isNarrow || !userChoseDimension);

  const activeInstinct: ActiveInstinctColumn | null = useMemo(() => {
    if (!rankByInstinct || selectedInstincts.length === 0) return null;
    const metas = selectedInstincts
      .map((k) => INSTINCT_SUBTYPE_META.find((m) => m.key === k))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
    if (metas.length === 0) return null;
    if (metas.length === 1) {
      return {
        keys: [metas[0].key],
        label: `${metas[0].label} instinct`,
        shortLabel: metas[0].label,
        hue: metas[0].hue,
        description: metas[0].description,
      };
    }
    const joined = metas.map((m) => m.label).join(' + ');
    return {
      keys: metas.map((m) => m.key),
      label: `${joined} (avg)`,
      shortLabel: metas.length === 2 ? joined : `${metas.length} instincts`,
      hue: metas[0].hue,
      description: `Average score across ${joined}.`,
    };
  }, [rankByInstinct, selectedInstincts]);

  const rankLabelOverride = useMemo(() => {
    if (!rankByInstinct) return null;
    const labels = selectedInstincts
      .map((k) => INSTINCT_SUBTYPE_META.find((m) => m.key === k)?.label)
      .filter(Boolean);
    return labels.length === 1 ? `${labels[0]} instinct` : `${labels.join(' + ')} instincts`;
  }, [rankByInstinct, selectedInstincts]);

  const rankDimension: IntelligenceDimension = isNarrow
    ? activeDimension
    : sortKey && sortKey !== 'rank'
      ? sortKey
      : 'iq';

  const filteredByBadges = useMemo(
    () => dogIntelligenceProfiles.filter((p) => matchesTableFilters(p, activeFilters)),
    [activeFilters]
  );

  const rankMap = useMemo(() => {
    if (rankByInstinct) {
      return computeRanksByScorer(
        (p) =>
          selectedInstincts.reduce((sum, key) => sum + p.instinctScores[key], 0) /
          selectedInstincts.length,
        filteredByBadges
      );
    }
    return computeDimensionRanks(rankDimension, filteredByBadges);
  }, [rankByInstinct, selectedInstincts, rankDimension, filteredByBadges]);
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
    setUserChoseDimension(true);
    setSortKey(null);
    setSortDir(1);
  };

  const tableContent = isNarrow ? (
    <BreedIntelligenceTableNarrow
      sortKey={sortKey}
      sortDir={sortDir}
      activeDimension={activeDimension}
      activeInstinct={activeInstinct}
      onActiveDimensionChange={handleActiveDimensionChange}
      toggleRankSort={toggleRankSort}
      toggleSort={toggleSort}
      togglePin={togglePin}
      pinLimitReached={isMongrelMode && pinned.size >= 4}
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
      activeInstinct={activeInstinct}
      rankLabelOverride={rankLabelOverride}
      getRank={getRank}
      toggleRankSort={toggleRankSort}
      toggleSort={toggleSort}
      togglePin={togglePin}
      pinLimitReached={isMongrelMode && pinned.size >= 4}
      pinnedList={pinnedList}
      unpinnedList={unpinnedList}
    />
  );

  const rankDimLabel =
    rankLabelOverride ??
    INTELLIGENCE_DIMENSIONS.find((d) => d.key === rankDimension)?.label ??
    'Overall IQ';
  const totalMatches = pinnedList.length + unpinnedList.length;

  return (
    <IntelligenceColumnTipProvider>
      <div className="intelligence-table-wrap">
        <h2 className="visually-hidden">
          {isNarrow
            ? 'Dog breeds ranked by dimension. Select a dimension, tap a breed for details, and use the pin button to compare breeds.'
            : 'Dog breeds ranked across ten dimensions. Click any breed row to open temperament details in the side panel; tick a row checkbox to pin it to the top for comparison.'}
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
          <span className="intelligence-results-summary">
            Showing {totalMatches} of {dogIntelligenceProfiles.length} breeds · Ranked by{' '}
            <strong>{rankDimLabel}</strong>
          </span>
          <label className="intelligence-mongrel-toggle">
            <input
              type="checkbox"
              checked={isMongrelMode}
              onChange={(e) => handleToggleMongrelMode(e.target.checked)}
            />
            <span>Are you investigating a mongrel?</span>
          </label>
          {pinned.size > 0 && (
            <span className="intelligence-pin-count">
              {isMongrelMode ? `${pinned.size}/4 pinned` : `${pinned.size} pinned`}
            </span>
          )}
          {pinned.size > 0 && (
            <button type="button" className="intelligence-clear-btn" onClick={clearPins}>
              Clear pins
            </button>
          )}
        </div>

        <IntelligenceTableFilters
          activeFilters={activeFilters}
          onToggle={(key) => {
            setActiveFilters((prev) => toggleTableFilter(prev, key));
            if (key.startsWith('inst:')) {
              setUserChoseDimension(false);
              setSortKey(null);
              setSortDir(1);
            }
          }}
          onClear={() => {
            setActiveFilters(new Set());
            setUserChoseDimension(false);
          }}
        />

        <PinnedComparisonStrip
          pinnedList={pinnedList}
          firstPinnedBreed={[...pinned][0]}
          getRank={getRank}
          isMongrelMode={isMongrelMode}
          onToggleMongrelMode={handleToggleMongrelMode}
          onUnpin={togglePin}
          onClearPins={clearPins}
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
              Breeds must match every selected filter. Click any breed row to open temperament details in the
              side panel; tick the checkbox on the left to lock breeds at the top for comparison.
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

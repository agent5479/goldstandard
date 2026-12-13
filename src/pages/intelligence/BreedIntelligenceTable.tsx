import { useMemo, useState, type ReactNode } from 'react';
import {
  AGIL_HUE,
  dogIntelligenceProfiles,
  INTELLIGENCE_DIMENSIONS,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import { INTELLIGENCE_NARROW_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import { getTraitIntensityStyle } from '../../utils/scoreSpectrum';
import IntelligenceBar, { getSegmentCellStyleForDimension } from './IntelligenceBar';
import IntelligenceColumnHeader from './IntelligenceColumnHeader';
import IntelligenceTableFilters, {
  buildSelectedAgilitySplit,
  getTraitFilterMeta,
  getTraitFilterScore,
  isTraitFilterKey,
  matchesTableFilters,
  splitTableFilters,
  type TableFilterKey,
  type TraitFilterKey,
} from './IntelligenceTableFilters';
import BreedIntelligenceTableNarrow, { type ActiveSubTraitDisplay } from './BreedIntelligenceTableNarrow';
import IntelligenceScoreCell from './IntelligenceScoreCell';
import PinnedComparisonStrip from './PinnedComparisonStrip';
import TraitColumnLegend, { type SegmentedLegendDimension } from './TraitColumnLegend';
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
  'English Labrador Retriever': 'Labrador Retriever',
  'American Labrador Retriever': 'Labrador Retriever',
  'French Brittany': 'Brittany',
  'American Brittany': 'Brittany',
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

interface IntelligenceTableWithTipsProps {
  sortKey: SortKey;
  sortDir: 1 | -1;
  rankDimension: IntelligenceDimension;
  highlightedDimension: IntelligenceDimension | null;
  visibleDimensions: (typeof INTELLIGENCE_DIMENSIONS)[number][];
  selectedSubTraits: ActiveSubTraitDisplay[];
  orderingSubTraitKey: TraitFilterKey | null;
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
  highlightedDimension,
  visibleDimensions,
  selectedSubTraits,
  orderingSubTraitKey,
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
  const rankTipLabel = rankLabelOverride ? `${rankLabelOverride} rank` : `${rankDimMeta.label} rank`;
  const rankDescription = rankLabelOverride
    ? `Rank by ${rankLabelOverride.toLowerCase()} — click to sort by rank.`
    : `Rank by ${rankDimMeta.label.toLowerCase()} — click to sort by rank.`;

  const renderDimHeader = (dim: (typeof INTELLIGENCE_DIMENSIONS)[number], isHighlighted = false) => (
    <IntelligenceColumnHeader
      key={dim.key}
      label={dim.label}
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
      className={isHighlighted ? 'is-sorted-col' : undefined}
      style={{ width: 66 }}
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
                className="intelligence-detail-col is-sticky-col is-sticky-col--detail"
                scope="col"
                aria-label="Pin breed to top"
                title="Pin breed to top"
                style={{ width: 26 }}
              />
              <IntelligenceColumnHeader
                label="Rank"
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
                style={{ width: 50 }}
              />
              <th
                className="intelligence-breed-col is-sticky-col is-sticky-col--breed is-sticky-edge"
                style={{ width: 98, minWidth: 88, maxWidth: 110 }}
              >
                Breed
              </th>
              {selectedSubTraits.map((subTrait) => {
                const isOrdering = !activeSortDim && orderingSubTraitKey === subTrait.trait;
                return (
                  <IntelligenceColumnHeader
                    key={`subtrait-col-${subTrait.trait}`}
                    label={subTrait.label}
                    tipLabel={subTrait.label}
                    description={subTrait.description}
                    sortIndicator={isOrdering && sortKey === 'rank' ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
                    onClick={isOrdering ? toggleRankSort : undefined}
                    ariaSort={
                      isOrdering && sortKey === 'rank'
                        ? sortDir === 1
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                    className={isOrdering ? 'is-sorted-col' : undefined}
                    style={{ width: 72 }}
                  />
                );
              })}
              {visibleDimensions.map((dim) =>
                renderDimHeader(dim, highlightedDimension === dim.key)
              )}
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
  highlightedDimension,
  visibleDimensions,
  selectedSubTraits,
  orderingSubTraitKey,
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
  highlightedDimension: IntelligenceDimension | null;
  visibleDimensions: (typeof INTELLIGENCE_DIMENSIONS)[number][];
  selectedSubTraits: ActiveSubTraitDisplay[];
  orderingSubTraitKey: TraitFilterKey | null;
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
        <td className="intelligence-breed intelligence-breed--tip is-sticky-col is-sticky-col--breed is-sticky-edge">
          {isPinned && <span className="intelligence-pin-dot" aria-hidden="true" />}
          <span className="intelligence-breed-label">{profile.breed}</span>
        </td>
        {selectedSubTraits.map((subTrait) => {
          const isOrdering = !activeSortDim && orderingSubTraitKey === subTrait.trait;
          if (subTrait.agilityKeys && subTrait.agilityKeys.length >= 2) {
            const split = buildSelectedAgilitySplit(profile, subTrait.agilityKeys);
            return (
              <td
                key={`subtrait-cell-${subTrait.trait}`}
                className={`intelligence-score-cell intelligence-score-cell--segments${isOrdering ? ' is-sorted-col' : ''}`}
                style={getSegmentCellStyleForDimension(split.segments, 'agil')}
              >
                <IntelligenceBar
                  mode="segments"
                  segments={split.segments}
                  value={split.score}
                  dimension="agil"
                />
              </td>
            );
          }
          const subTraitScore = getTraitFilterScore(profile, subTrait.trait);
          return (
            <td
              key={`subtrait-cell-${subTrait.trait}`}
              className={`intelligence-score-cell${isOrdering ? ' is-sorted-col' : ''}`}
              style={{
                backgroundColor: getTraitIntensityStyle(
                  subTrait.hue,
                  subTraitScore,
                  { floor: 1, ceiling: 10 }
                ).cellBackground,
              }}
            >
              <IntelligenceBar
                value={subTraitScore}
                hue={subTrait.hue}
              />
            </td>
          );
        })}
        {visibleDimensions.map((dim) => (
          <IntelligenceScoreCell
            key={dim.key}
            profile={profile}
            dimension={dim.key}
            className={highlightedDimension === dim.key ? 'is-sorted-col' : undefined}
          />
        ))}
      </tr>
    );
  };

  return (
    <IntelligenceTableWithTips
      sortKey={sortKey}
      sortDir={sortDir}
      rankDimension={rankDimension}
      highlightedDimension={highlightedDimension}
      visibleDimensions={visibleDimensions}
      selectedSubTraits={selectedSubTraits}
      orderingSubTraitKey={orderingSubTraitKey}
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
  const [activeFilters, setActiveFilters] = useState<TableFilterKey[]>([]);
  const [excludedFilters, setExcludedFilters] = useState<Set<TableFilterKey>>(() => new Set());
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

  const dimensionChipOverride = userChoseDimension;

  const { traitFilters, orderingTrait } = useMemo(
    () => splitTableFilters(activeFilters, dimensionChipOverride),
    [activeFilters, dimensionChipOverride]
  );
  const orderingMeta = useMemo(
    () => (orderingTrait ? getTraitFilterMeta(orderingTrait) : null),
    [orderingTrait]
  );

  const selectedAgilityKeys = useMemo(
    () =>
      traitFilters
        .filter((t) => t.startsWith('agil:'))
        .map((t) => t.slice(5) as AgilityPattern),
    [traitFilters]
  );

  const selectedSubTraits: ActiveSubTraitDisplay[] = useMemo(() => {
    const out: ActiveSubTraitDisplay[] = [];
    let addedMultiAgility = false;
    for (const trait of traitFilters) {
      const meta = getTraitFilterMeta(trait);
      if (!meta || meta.kind === 'dim') continue;
      if (meta.kind === 'agil' && selectedAgilityKeys.length >= 2) {
        if (addedMultiAgility) continue;
        addedMultiAgility = true;
        const labels = selectedAgilityKeys
          .map((k) => getTraitFilterMeta(`agil:${k}`)?.label ?? k)
          .join(' + ');
        out.push({
          trait: `agil:${selectedAgilityKeys[0]}`,
          label: 'Agility requisites',
          shortLabel: 'Agil req',
          hue: AGIL_HUE,
          description: `Split view across selected agility requisites: ${labels}.`,
          agilityKeys: selectedAgilityKeys,
        });
        continue;
      }
      out.push({
        trait: meta.trait,
        label: meta.label,
        shortLabel: meta.label,
        hue: meta.hue,
        description: meta.description,
      });
    }
    return out;
  }, [traitFilters, selectedAgilityKeys]);

  const rankByTraitFilter =
    Boolean(orderingMeta) &&
    (!sortKey || sortKey === 'rank') &&
    !userChoseDimension;

  const activeSubTrait: ActiveSubTraitDisplay | null = useMemo(() => {
    if (!rankByTraitFilter || !orderingMeta || orderingMeta.kind === 'dim') return null;
    if (orderingMeta.kind === 'agil' && selectedAgilityKeys.length >= 2) {
      const labels = selectedAgilityKeys
        .map((k) => getTraitFilterMeta(`agil:${k}`)?.label ?? k)
        .join(' + ');
      return {
        trait: orderingMeta.trait,
        label: labels,
        shortLabel: 'Agil req',
        hue: AGIL_HUE,
        description: `Combined score & split colouring for: ${labels}.`,
        agilityKeys: selectedAgilityKeys,
      };
    }
    return {
      trait: orderingMeta.trait,
      label: orderingMeta.rankLabel,
      shortLabel: orderingMeta.label,
      hue: orderingMeta.hue,
      description: orderingMeta.description,
    };
  }, [rankByTraitFilter, orderingMeta, selectedAgilityKeys]);

  const orderingSubTraitKey: TraitFilterKey | null =
    rankByTraitFilter && orderingMeta && orderingMeta.kind !== 'dim'
      ? orderingMeta.kind === 'agil' && selectedAgilityKeys.length >= 2
        ? `agil:${selectedAgilityKeys[0]}`
        : orderingMeta.trait
      : null;

  const rankLabelOverride = useMemo(() => {
    if (!rankByTraitFilter || !orderingMeta || orderingMeta.kind === 'dim') return null;
    if (orderingMeta.kind === 'agil' && selectedAgilityKeys.length >= 2) {
      return selectedAgilityKeys
        .map((k) => getTraitFilterMeta(`agil:${k}`)?.label ?? k)
        .join(' + ');
    }
    return orderingMeta.rankLabel;
  }, [rankByTraitFilter, orderingMeta, selectedAgilityKeys]);

  const rankDimension: IntelligenceDimension = isNarrow
    ? rankByTraitFilter && orderingMeta?.kind === 'dim' && orderingMeta.dimension
      ? orderingMeta.dimension
      : activeDimension
    : sortKey && sortKey !== 'rank'
      ? sortKey
      : rankByTraitFilter && orderingMeta?.kind === 'dim' && orderingMeta.dimension
        ? orderingMeta.dimension
        : userChoseDimension
          ? activeDimension
          : 'iq';

  const highlightedDimension: IntelligenceDimension | null =
    sortKey && sortKey !== 'rank'
      ? sortKey
      : rankByTraitFilter && orderingMeta?.kind === 'dim' && orderingMeta.dimension
        ? orderingMeta.dimension
        : userChoseDimension
          ? activeDimension
          : null;

  const filteredByBadges = useMemo(
    () =>
      dogIntelligenceProfiles.filter((p) =>
        matchesTableFilters(p, activeFilters, excludedFilters, dimensionChipOverride)
      ),
    [activeFilters, excludedFilters, dimensionChipOverride]
  );

  const rankMap = useMemo(() => {
    if (rankByTraitFilter && orderingMeta && orderingMeta.kind !== 'dim') {
      if (orderingMeta.kind === 'agil' && selectedAgilityKeys.length >= 2) {
        return computeRanksByScorer(
          (p) => buildSelectedAgilitySplit(p, selectedAgilityKeys).score,
          filteredByBadges
        );
      }
      return computeRanksByScorer(
        (p) => getTraitFilterScore(p, orderingMeta.trait),
        filteredByBadges
      );
    }
    return computeDimensionRanks(rankDimension, filteredByBadges);
  }, [rankByTraitFilter, orderingMeta, rankDimension, filteredByBadges, selectedAgilityKeys]);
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

  const visibleDimensions = useMemo(() => {
    if (!highlightedDimension) return INTELLIGENCE_DIMENSIONS;
    const selected = INTELLIGENCE_DIMENSIONS.find((d) => d.key === highlightedDimension);
    if (!selected) return INTELLIGENCE_DIMENSIONS;
    return [selected, ...INTELLIGENCE_DIMENSIONS.filter((d) => d.key !== highlightedDimension)];
  }, [highlightedDimension]);

  const tableContent = isNarrow ? (
    <BreedIntelligenceTableNarrow
      sortKey={sortKey}
      sortDir={sortDir}
      activeDimension={rankDimension}
      activeSubTrait={activeSubTrait}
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
      highlightedDimension={highlightedDimension}
      visibleDimensions={visibleDimensions}
      selectedSubTraits={selectedSubTraits}
      orderingSubTraitKey={orderingSubTraitKey}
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
  const activeLegendDimension: SegmentedLegendDimension | null = isNarrow
    ? !activeSubTrait &&
      (rankDimension === 'inst' ||
        rankDimension === 'neuro' ||
        rankDimension === 'soc_dog' ||
        rankDimension === 'soc_human')
      ? rankDimension
      : null
    : highlightedDimension === 'inst' ||
        highlightedDimension === 'neuro' ||
        highlightedDimension === 'soc_dog' ||
        highlightedDimension === 'soc_human'
      ? highlightedDimension
      : null;

  const syncOrderingAfterIncludedChange = (nextIncluded: TableFilterKey[], changedKey: TableFilterKey) => {
    if (!isTraitFilterKey(changedKey)) return;
    setUserChoseDimension(false);
    setSortKey(null);
    setSortDir(1);
    const { orderingTrait: nextOrdering } = splitTableFilters(nextIncluded);
    const nextMeta = nextOrdering ? getTraitFilterMeta(nextOrdering) : null;
    if (nextMeta?.kind === 'dim' && nextMeta.dimension) {
      setActiveDimension(nextMeta.dimension);
    } else if (!nextOrdering) {
      setActiveDimension('iq');
    }
  };

  const handleCycleFilter = (key: TableFilterKey) => {
    if (activeFilters.includes(key)) {
      const nextIncluded = activeFilters.filter((k) => k !== key);
      setActiveFilters(nextIncluded);
      setExcludedFilters((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });
      syncOrderingAfterIncludedChange(nextIncluded, key);
      return;
    }

    if (excludedFilters.has(key)) {
      setExcludedFilters((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
      return;
    }

    const nextIncluded = [...activeFilters, key];
    setActiveFilters(nextIncluded);
    syncOrderingAfterIncludedChange(nextIncluded, key);
  };

  const handleRemoveFilter = (key: TableFilterKey) => {
    if (activeFilters.includes(key)) {
      const nextIncluded = activeFilters.filter((k) => k !== key);
      setActiveFilters(nextIncluded);
      syncOrderingAfterIncludedChange(nextIncluded, key);
    }
    if (excludedFilters.has(key)) {
      setExcludedFilters((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const handleClearAllFilters = () => {
    setActiveFilters([]);
    setExcludedFilters(new Set());
    setUserChoseDimension(false);
    setSortKey(null);
    setSortDir(1);
    setActiveDimension('iq');
  };

  return (
    <IntelligenceColumnTipProvider>
      <div className="intelligence-table-wrap">
        <h2 className="visually-hidden">
          {isNarrow
            ? 'Dog breeds ranked by dimension. Select a dimension, tap a breed for details, and use the pin button to compare breeds.'
            : 'Dog breeds ranked across 14 dimensions. Click any breed row to open temperament details in the side panel; tick a row checkbox to pin it to the top for comparison.'}
        </h2>

        <IntelligenceTableFilters
          includedFilters={activeFilters}
          excludedFilters={excludedFilters}
          rankColumnOverrideLabel={
            dimensionChipOverride && traitFilters.length > 0
              ? INTELLIGENCE_DIMENSIONS.find((d) => d.key === activeDimension)?.label ?? null
              : null
          }
          activeDimension={rankDimension}
          hasActiveSubTrait={Boolean(activeSubTrait)}
          onSelectDimension={handleActiveDimensionChange}
          onCycleFilter={handleCycleFilter}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={handleClearAllFilters}
        />

        <PinnedComparisonStrip
          pinnedList={pinnedList}
          firstPinnedBreed={[...pinned][0]}
          getRank={getRank}
          isMongrelMode={isMongrelMode}
          isNarrow={isNarrow}
          onToggleMongrelMode={handleToggleMongrelMode}
          onUnpin={togglePin}
          onClearPins={clearPins}
        />

        <TraitColumnLegend dimension={activeLegendDimension} />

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

        <p className="intelligence-results-summary intelligence-results-summary--above-table">
          Showing {totalMatches} of {dogIntelligenceProfiles.length} breeds · Ranked by{' '}
          <strong>{rankDimLabel}</strong>
        </p>

        {tableContent}

        <p className="intelligence-tip">
          <a href="#instinct-training-leverage">Instinct training leverage</a> — open any breed row above, then
          scroll down for training methods matched to its instinct breakdown.
        </p>
        <p className="intelligence-tip">
          Scroll the table to browse all {pinnedList.length + unpinnedList.length} breeds
          {search ? ' matching your search' : ''}
          {activeFilters.length > 0 ? ' matching your filters' : ''}.
        </p>
        {isNarrow ? (
          <>
            <p className="intelligence-tip">
              Select a dimension chip to choose which score column is shown. Size filters include any selected
              size (or all if none are selected); trait filters apply in selection order so earlier traits filter
              breeds and the latest trait orders them. Tap a breed name for details; use the pin button to
              compare breeds.
            </p>
            <p className="intelligence-tip">
              Cognitive columns use green vividness (pale at low scores). Behavioural columns use colour for
              type and vividness for strength.
            </p>
          </>
        ) : (
          <>
            <p className="intelligence-tip">
              The <strong>Ranking</strong> column updates to show the rank for whichever trait or column orders
              the table (overall IQ by default). Cognitive columns shade green (vivid at high, pale at low);
              behavioural columns use colour for type and vividness for strength.
            </p>
            <p className="intelligence-tip">
              Size badges include any selected size (all sizes if none are selected). Trait badges apply in
              selection order: earlier selections filter the breed list, and your latest selection orders the
              results. Click any breed row to open temperament details in the side panel; tick the checkbox on
              the left to lock breeds at the top for comparison.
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

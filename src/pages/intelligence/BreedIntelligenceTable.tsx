import { useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AGIL_HUE,
  dogIntelligenceProfiles,
  formatNzdCompact,
  formatNzdFull,
  INTELLIGENCE_DIMENSIONS,
  type AgilityPattern,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import {
  breedMatchesAnyQueryTerm,
  COAT_COLOR_BY_KEY,
  primaryCoatColorSortOrder,
  type CoatColor,
} from '../../data/breedIdentity';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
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

type SortKey = IntelligenceDimension | 'rank' | 'nzd' | 'color' | null;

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
  toggleNzdSort: () => void;
  toggleColorSort: () => void;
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
  toggleNzdSort,
  toggleColorSort,
  pinnedList,
  unpinnedList,
  renderRow,
}: IntelligenceTableWithTipsProps) {
  const tipContext = useIntelligenceColumnTip();
  const rankDimMeta = INTELLIGENCE_DIMENSIONS.find((d) => d.key === rankDimension)!;
  const activeSortDim =
    sortKey && sortKey !== 'rank' && sortKey !== 'nzd' && sortKey !== 'color' ? sortKey : null;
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

  const colorHeader = (
    <IntelligenceColumnHeader
      key="color"
      label="Colour"
      tipLabel="Recognised coat colours"
      description="Standard recognised coat colours for the breed. Hover swatches to see detailed coat shades, or use the Coat colour badges above to filter."
      sortIndicator={sortKey === 'color' ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
      onClick={toggleColorSort}
      ariaSort={
        sortKey === 'color'
          ? sortDir === 1
            ? 'ascending'
            : 'descending'
          : 'none'
      }
      className={`intelligence-color-col${sortKey === 'color' ? ' is-sorted-col' : ''}`}
      style={{ width: 78 }}
    />
  );

  const nzdHeader = (
    <IntelligenceColumnHeader
      key="nzd"
      label="Est. NZD"
      tipLabel="Expected NZD purchase price"
      description="Expected NZ purchase range in NZD. Pricing largely reflects Dogs NZ paper status (clean, outcrossed lines) and verified genetic clearances — NZ's small gene pool means distant family inbreeding is common in unpapered or unscreened litters (lower end vs. health-cleared pedigrees at the top)."
      sortIndicator={sortKey === 'nzd' ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
      onClick={toggleNzdSort}
      ariaSort={
        sortKey === 'nzd'
          ? sortDir === 1
            ? 'ascending'
            : 'descending'
          : 'none'
      }
      className={`intelligence-nzd-col${sortKey === 'nzd' ? ' is-sorted-col' : ''}`}
      style={{ width: 82 }}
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
                style={{ width: 150, minWidth: 132, maxWidth: 172 }}
              >
                Breed
              </th>
              {colorHeader}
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
              {sortKey === 'nzd' && nzdHeader}
              {visibleDimensions.map((dim) =>
                renderDimHeader(dim, highlightedDimension === dim.key)
              )}
              {sortKey !== 'nzd' && nzdHeader}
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
  toggleNzdSort,
  toggleColorSort,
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
  toggleNzdSort: () => void;
  toggleColorSort: () => void;
  togglePin: (breed: string) => void;
  pinLimitReached: boolean;
  pinnedList: DogIntelligenceProfile[];
  unpinnedList: DogIntelligenceProfile[];
}) {
  const breedTip = useBreedDetailTip();
  const activeSortDim =
    sortKey && sortKey !== 'rank' && sortKey !== 'nzd' && sortKey !== 'color' ? sortKey : null;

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
          <span className="intelligence-breed-label">
            <BreedTitleWithAliases breedName={profile.breed} />
          </span>
        </td>
        <td
          className={`intelligence-color-cell${sortKey === 'color' ? ' is-sorted-col' : ''}`}
          title={profile.coatColorNote}
        >
          <CoatColorSwatches
            colors={profile.coatColors}
            note={profile.coatColorNote}
            maxSwatches={5}
          />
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
        {sortKey === 'nzd' && (
          <td
            className="intelligence-nzd-cell is-sorted-col"
            title={`${formatNzdFull(profile.priceNzd)} — ${profile.priceNzd.note}`}
          >
            <span className="intelligence-nzd-range">{formatNzdCompact(profile.priceNzd)}</span>
          </td>
        )}
        {visibleDimensions.map((dim) => (
          <IntelligenceScoreCell
            key={dim.key}
            profile={profile}
            dimension={dim.key}
            className={highlightedDimension === dim.key ? 'is-sorted-col' : undefined}
          />
        ))}
        {sortKey !== 'nzd' && (
          <td
            className="intelligence-nzd-cell"
            title={`${formatNzdFull(profile.priceNzd)} — ${profile.priceNzd.note}`}
          >
            <span className="intelligence-nzd-range">{formatNzdCompact(profile.priceNzd)}</span>
          </td>
        )}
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
      toggleNzdSort={toggleNzdSort}
      toggleColorSort={toggleColorSort}
      pinnedList={pinnedList}
      unpinnedList={unpinnedList}
      renderRow={renderDesktopRow}
    />
  );
}

function matchesSearch(profile: DogIntelligenceProfile, query: string): boolean {
  return breedMatchesAnyQueryTerm(profile.breed, query, profile.breedKeys);
}

export default function BreedIntelligenceTable() {
  const isNarrow = useMediaQuery(INTELLIGENCE_NARROW_QUERY);
  const [searchParams, setSearchParams] = useSearchParams();
  const walkthroughSlugs = useMemo(() => {
    const raw = searchParams.get('walkthrough');
    if (!raw) return null;
    const set = new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    return set.size > 0 ? set : null;
  }, [searchParams]);
  const clearWalkthroughFilter = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('walkthrough');
    setSearchParams(next, { replace: true });
  };
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>(null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [pinned, setPinned] = useState<Set<string>>(() => {
    const rawPin = searchParams.get('pin');
    if (!rawPin) return new Set();
    const wanted = new Set(
      rawPin
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    const matched = dogIntelligenceProfiles
      .filter((p) => wanted.has(p.slug))
      .map((p) => p.breed);
    return new Set(matched);
  });
  const [isMongrelMode, setIsMongrelMode] = useState(false);
  const [activeFilters, setActiveFilters] = useState<TableFilterKey[]>(() => {
    const rawColors = searchParams.get('colors');
    if (!rawColors) return [];
    return rawColors
      .split(',')
      .map((s) => s.trim() as CoatColor)
      .filter((c) => COAT_COLOR_BY_KEY.has(c))
      .map((c) => `color:${c}` as TableFilterKey);
  });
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

  const toggleNzdSort = () => {
    if (sortKey === 'nzd' && sortDir === -1) {
      setSortKey(null);
      setSortDir(1);
    } else {
      setSortKey('nzd');
      setSortDir(sortKey === 'nzd' && sortDir === 1 ? -1 : 1);
    }
  };

  const toggleColorSort = () => {
    if (sortKey === 'color' && sortDir === -1) {
      setSortKey(null);
      setSortDir(1);
    } else {
      setSortKey('color');
      setSortDir(sortKey === 'color' && sortDir === 1 ? -1 : 1);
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
    : sortKey && sortKey !== 'rank' && sortKey !== 'nzd' && sortKey !== 'color'
      ? sortKey
      : rankByTraitFilter && orderingMeta?.kind === 'dim' && orderingMeta.dimension
        ? orderingMeta.dimension
        : userChoseDimension
          ? activeDimension
          : 'iq';

  const highlightedDimension: IntelligenceDimension | null =
    sortKey && sortKey !== 'rank' && sortKey !== 'nzd' && sortKey !== 'color'
      ? sortKey
      : rankByTraitFilter && orderingMeta?.kind === 'dim' && orderingMeta.dimension
        ? orderingMeta.dimension
        : userChoseDimension
          ? activeDimension
          : null;

  const filteredByBadges = useMemo(
    () =>
      dogIntelligenceProfiles.filter(
        (p) =>
          (!walkthroughSlugs || walkthroughSlugs.has(p.slug)) &&
          matchesTableFilters(p, activeFilters, excludedFilters, dimensionChipOverride)
      ),
    [walkthroughSlugs, activeFilters, excludedFilters, dimensionChipOverride]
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
    if (sortKey === 'nzd') {
      return sortDir * (a.priceNzd.mid - b.priceNzd.mid) || getRank(a.breed) - getRank(b.breed);
    }
    if (sortKey === 'color') {
      return (
        sortDir *
          (primaryCoatColorSortOrder(a.coatColors) - primaryCoatColorSortOrder(b.coatColors)) ||
        getRank(a.breed) - getRank(b.breed)
      );
    }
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
      toggleNzdSort={toggleNzdSort}
      toggleColorSort={toggleColorSort}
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
      toggleNzdSort={toggleNzdSort}
      toggleColorSort={toggleColorSort}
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

        {walkthroughSlugs && (
          <div className="intelligence-walkthrough-banner" role="status">
            <span>
              Keeping <strong>{walkthroughSlugs.size}</strong> breed
              {walkthroughSlugs.size === 1 ? '' : 's'} selected from your guided walkthrough.
            </span>
            <button
              type="button"
              className="intelligence-clear-btn"
              onClick={clearWalkthroughFilter}
            >
              Show all breeds
            </button>
          </div>
        )}

        <div className="intelligence-controls">
          <input
            type="text"
            className="intelligence-search"
            placeholder="Search breed, alias (e.g. red, Red Setter, Red Golden), or colour…"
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
          <strong>{rankDimLabel}</strong> ·{' '}
          <span className="intelligence-pin-hint">Pin 2+ breeds to compare or forecast a mongrel mix</span>
        </p>

        {tableContent}
      </div>
    </IntelligenceColumnTipProvider>
  );
}

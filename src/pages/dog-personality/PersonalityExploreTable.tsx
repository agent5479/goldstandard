import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import {
  breedMatchesAnyQueryTerm,
  COAT_COLOR_META,
  primaryCoatColorSortOrder,
  type CoatColor,
} from '../../data/breedIdentity';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import { getBreedSpiritReading } from '../../data/breedSpiritReadings';
import {
  dogPersonalityProfiles,
  type PersonalityBreedProfile,
} from '../../data/dogPersonalityCatalog';
import {
  filterAndRankPersonality,
  hasAnyPersonalitySelection,
  parsePersonalityHandoff,
  type PersonalityWalkthroughState,
} from '../../data/dogPersonalityFilterEngine';
import {
  PERSONALITY_ARCHETYPES,
  PERSONALITY_CURRENCY_META,
  PERSONALITY_DIMENSIONS,
  PERSONALITY_INSTINCT_META,
  PERSONALITY_RISK_META,
} from '../../data/dogPersonalityVocabulary';
import IntelligenceColumnHeader from '../intelligence/IntelligenceColumnHeader';
import {
  IntelligenceColumnTipProvider,
  IntelligenceColumnTipOverlay,
  useIntelligenceColumnTip,
} from '../intelligence/IntelligenceColumnTipRail';
import IntelligenceScoreCell from '../intelligence/IntelligenceScoreCell';
import { INTELLIGENCE_NARROW_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import SpiritChartModal from './SpiritChartModal';
import SpiritMongrelModal from './SpiritMongrelModal';
import PersonalityExploreTableNarrow from './PersonalityExploreTableNarrow';

type SortKey = IntelligenceDimension | 'rank' | 'match' | 'color' | null;
type LineageTab = 'all' | 'purebred' | 'crossbreed';

interface PersonalityExploreTableProps {
  walkthroughState: PersonalityWalkthroughState;
  pinnedSlugs: string[];
  onTogglePin: (slug: string) => void;
  onClearPins: () => void;
}

function TableHeadRow({
  sortKey,
  sortDir,
  showMatchCol,
  toggleRankSort,
  toggleMatchSort,
  toggleColorSort,
  toggleDimSort,
}: {
  sortKey: SortKey;
  sortDir: 1 | -1;
  showMatchCol: boolean;
  toggleRankSort: () => void;
  toggleMatchSort: () => void;
  toggleColorSort: () => void;
  toggleDimSort: (key: IntelligenceDimension) => void;
}) {
  const tipContext = useIntelligenceColumnTip();

  return (
    <thead onMouseLeave={() => tipContext?.hideTip()}>
      <tr>
        <th
          className="intelligence-detail-col is-sticky-col is-sticky-col--detail"
          scope="col"
          aria-label="Pin breed for Spirit Mix"
          title="Pin breed for Spirit Mix"
          style={{ width: 26 }}
        />
        <IntelligenceColumnHeader
          label="Rank"
          tipLabel="Overall rank"
          description="Click to sort by rank."
          sortIndicator={sortKey === 'rank' ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
          onClick={toggleRankSort}
          ariaSort={sortKey === 'rank' ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'}
          className="intelligence-rank-col is-sticky-col is-sticky-col--rank"
          style={{ width: 48 }}
        />
        <th
          className="intelligence-breed-col is-sticky-col is-sticky-col--breed is-sticky-edge"
          style={{ width: 154, minWidth: 132, maxWidth: 176 }}
        >
          Breed
        </th>
        <IntelligenceColumnHeader
          label="Colour"
          tipLabel="Recognised coat colours"
          description="Recognised coat colours for this breed. Hover swatches to inspect shades, or filter by colour above."
          sortIndicator={sortKey === 'color' ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
          onClick={toggleColorSort}
          ariaSort={sortKey === 'color' ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'}
          className={`intelligence-color-col${sortKey === 'color' ? ' is-sorted-col' : ''}`}
          style={{ width: 78 }}
        />
        {showMatchCol && (
          <IntelligenceColumnHeader
            label="Match"
            tipLabel="Spirit match %"
            description="Precision-weighted affinity to your active walkthrough sliders."
            sortIndicator={sortKey === 'match' ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
            onClick={toggleMatchSort}
            ariaSort={sortKey === 'match' ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'}
            className={sortKey === 'match' ? 'is-sorted-col' : undefined}
            style={{ width: 64 }}
          />
        )}
        <th style={{ width: 165, minWidth: 145 }}>Spirit archetype</th>
        {PERSONALITY_DIMENSIONS.map((dim) => (
          <IntelligenceColumnHeader
            key={dim.key}
            label={dim.humanShortLabel}
            tipLabel={dim.humanLabel}
            description={`${dim.humanDescription} (Canine trait: ${dim.canineLabel})`}
            sortIndicator={sortKey === dim.key ? (sortDir === 1 ? ' ▲' : ' ▼') : undefined}
            onClick={() => toggleDimSort(dim.key)}
            ariaSort={
              sortKey === dim.key ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'
            }
            className={sortKey === dim.key ? 'is-sorted-col' : undefined}
            style={{ width: 66 }}
          />
        ))}
      </tr>
    </thead>
  );
}

export default function PersonalityExploreTable({
  walkthroughState,
  pinnedSlugs,
  onTogglePin,
  onClearPins,
}: PersonalityExploreTableProps) {
  const isNarrow = useMediaQuery(INTELLIGENCE_NARROW_QUERY);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [lineageTab, setLineageTab] = useState<LineageTab>('all');
  const [activeObsession, setActiveObsession] = useState<string | null>(null);
  const [activeColors, setActiveColors] = useState<CoatColor[]>([]);
  const [activeCurrency, setActiveCurrency] = useState<string | null>(null);

  const toggleActiveColor = (color: CoatColor) => {
    setActiveColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };
  const [activeRisk, setActiveRisk] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>(null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [selectedProfile, setSelectedProfile] = useState<PersonalityBreedProfile | null>(null);
  const [mongrelOpen, setMongrelOpen] = useState(false);

  const { walkthroughSlugs } = useMemo(
    () => parsePersonalityHandoff(searchParams),
    [searchParams]
  );

  const hasActiveStudio = useMemo(
    () => hasAnyPersonalitySelection(walkthroughState),
    [walkthroughState]
  );

  const scoredAll = useMemo(
    () => filterAndRankPersonality(dogPersonalityProfiles, walkthroughState),
    [walkthroughState]
  );
  const scoredBySlug = useMemo(
    () => new Map(scoredAll.map((entry) => [entry.profile.slug, entry])),
    [scoredAll]
  );

  const clearWalkthroughFilter = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('walkthrough');
    setSearchParams(next, { replace: true });
  };

  const toggleDimSort = (key: IntelligenceDimension) => {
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

  const toggleMatchSort = () => {
    if (sortKey === 'match' && sortDir === -1) {
      setSortKey(null);
      setSortDir(1);
    } else {
      setSortKey('match');
      setSortDir(sortKey === 'match' && sortDir === 1 ? -1 : 1);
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

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = dogPersonalityProfiles.filter((p) => {
      if (walkthroughSlugs && !walkthroughSlugs.has(p.slug)) return false;
      if (lineageTab === 'purebred' && p.isCrossbreed) return false;
      if (lineageTab === 'crossbreed' && !p.isCrossbreed) return false;
      if (activeColors.length > 0 && !activeColors.some((c) => p.coatColors.includes(c))) {
        return false;
      }
      if (
        walkthroughState.colors.length > 0 &&
        !walkthroughState.colors.some((c) => p.coatColors.includes(c))
      ) {
        return false;
      }
      if (activeObsession) {
        const key = activeObsession as keyof typeof p.instinctScores;
        const ok =
          p.instinctSegments.some((seg) => seg.key === key && seg.weight >= 0.12) ||
          (p.instinctScores[key] ?? 0) >= 7;
        if (!ok) return false;
      }
      if (activeCurrency) {
        const key = activeCurrency as keyof typeof p.currencyScores;
        if ((p.currencyScores[key] ?? 0) < 7.2) return false;
      }
      if (activeRisk) {
        const key = activeRisk as keyof typeof p.riskScores;
        if ((p.riskScores[key] ?? 0) < 6.5) return false;
      }
      if (q) {
        const epithet = getBreedSpiritReading(p.breed)?.epithet.toLowerCase() ?? '';
        if (
          !breedMatchesAnyQueryTerm(p.breed, q, p.breedKeys) &&
          !epithet.includes(q) &&
          !p.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    const sortFn = (a: PersonalityBreedProfile, b: PersonalityBreedProfile) => {
      if (sortKey === 'match') {
        const ma = scoredBySlug.get(a.slug)?.matchPercent ?? 0;
        const mb = scoredBySlug.get(b.slug)?.matchPercent ?? 0;
        return sortDir * (mb - ma) || a.personalityRank - b.personalityRank;
      }
      if (sortKey === 'rank') {
        return sortDir * (a.personalityRank - b.personalityRank);
      }
      if (sortKey === 'color') {
        return (
          sortDir *
            (primaryCoatColorSortOrder(a.coatColors) - primaryCoatColorSortOrder(b.coatColors)) ||
          a.personalityRank - b.personalityRank
        );
      }
      if (sortKey) {
        return sortDir * (b.scores[sortKey] - a.scores[sortKey]) || a.personalityRank - b.personalityRank;
      }
      if (hasActiveStudio) {
        const ma = scoredBySlug.get(a.slug)?.matchPercent ?? 0;
        const mb = scoredBySlug.get(b.slug)?.matchPercent ?? 0;
        return mb - ma || a.personalityRank - b.personalityRank;
      }
      return a.personalityRank - b.personalityRank;
    };

    const pinnedSet = new Set(pinnedSlugs);
    return {
      pinned: filtered.filter((p) => pinnedSet.has(p.slug)).sort(sortFn),
      unpinned: filtered.filter((p) => !pinnedSet.has(p.slug)).sort(sortFn),
    };
  }, [
    walkthroughSlugs,
    walkthroughState.colors,
    lineageTab,
    activeColors,
    activeObsession,
    activeCurrency,
    activeRisk,
    search,
    sortKey,
    sortDir,
    hasActiveStudio,
    scoredBySlug,
    pinnedSlugs,
  ]);

  const pinnedProfiles = useMemo(
    () =>
      pinnedSlugs
        .map((slug) => dogPersonalityProfiles.find((p) => p.slug === slug))
        .filter((p): p is PersonalityBreedProfile => p !== undefined),
    [pinnedSlugs]
  );

  const totalMatches = rows.pinned.length + rows.unpinned.length;

  const renderRow = (p: PersonalityBreedProfile, isPinned: boolean, divider: boolean) => {
    const arch = PERSONALITY_ARCHETYPES[p.category];
    const epithet = getBreedSpiritReading(p.breed)?.epithet ?? '';
    const scored = scoredBySlug.get(p.slug);
    const pinDisabled = !isPinned && pinnedSlugs.length >= 4;

    return (
      <tr
        key={p.slug}
        className={`${isPinned ? 'is-pinned' : ''}${divider ? ' is-pinned-divider' : ''}`.trim()}
      >
        <td className="intelligence-detail-col is-sticky-col is-sticky-col--detail">
          <input
            type="checkbox"
            className="intelligence-pin-checkbox"
            checked={isPinned}
            disabled={pinDisabled}
            onChange={() => onTogglePin(p.slug)}
            aria-label={isPinned ? `Unpin ${p.breed}` : `Pin ${p.breed} for Spirit Mix`}
          />
        </td>
        <td className="intelligence-rank-col is-sticky-col is-sticky-col--rank">
          {p.personalityRank}
        </td>
        <td className="intelligence-breed-col is-sticky-col is-sticky-col--breed is-sticky-edge">
          <button
            type="button"
            className="intelligence-breed-btn"
            onClick={() => setSelectedProfile(p)}
          >
            <BreedTitleWithAliases breedName={p.breed} />
            {p.isCrossbreed ? ' ×' : ''}
          </button>
        </td>
        <td
          className={`intelligence-color-cell${sortKey === 'color' ? ' is-sorted-col' : ''}`}
          title={p.coatColorNote}
        >
          <CoatColorSwatches
            colors={p.coatColors}
            note={p.coatColorNote}
            maxSwatches={5}
          />
        </td>
        {hasActiveStudio && (
          <td className="intelligence-score-cell">
            <span className="spirit-match-pill spirit-match-pill--sm">
              {scored ? `${scored.matchPercent}%` : '—'}
            </span>
          </td>
        )}
        <td className="spirit-archetype-cell">
          <span className="spirit-arch-badge">
            {arch.badgeIcon} {epithet}
          </span>
        </td>
        {PERSONALITY_DIMENSIONS.map((dim) => (
          <IntelligenceScoreCell
            key={dim.key}
            profile={p}
            dimension={dim.key}
            className={sortKey === dim.key ? 'is-sorted-col' : undefined}
          />
        ))}
      </tr>
    );
  };

  return (
    <IntelligenceColumnTipProvider>
      <div className="intelligence-table-wrap">
        {pinnedProfiles.length >= 2 && (
          <div className="spirit-mongrel-strip">
            <div className="spirit-mongrel-strip-info">
              <strong>🧬 {pinnedProfiles.length}-Breed Spirit Mongrel Mix ready</strong>
              <span>{pinnedProfiles.map((p) => p.breed).join(' × ')}</span>
            </div>
            <div className="spirit-mongrel-strip-actions">
              <button
                type="button"
                className="btn btn-primary spirit-top-btn"
                onClick={() => setMongrelOpen(true)}
              >
                ✨ Open My Spirit Mongrel Reading
              </button>
              <button type="button" className="intelligence-clear-btn" onClick={onClearPins}>
                Clear pins
              </button>
            </div>
          </div>
        )}

        <div className="spirit-filter-bar">
          <div className="wt-pill-row" role="group" aria-label="Lineage filter">
            {(
              [
                { id: 'all', label: `All (${dogPersonalityProfiles.length})` },
                { id: 'purebred', label: 'Purebreds (195)' },
                { id: 'crossbreed', label: 'Mixes & NZ crosses (14)' },
              ] as { id: LineageTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`intelligence-fit-pill${lineageTab === tab.id ? ' is-active' : ''}`}
                onClick={() => setLineageTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="spirit-quick-filters">
            <select
              className="intelligence-search spirit-filter-select"
              value={activeObsession ?? ''}
              onChange={(e) => setActiveObsession(e.target.value || null)}
              aria-label="Filter by core obsession"
            >
              <option value="">Any core obsession</option>
              {PERSONALITY_INSTINCT_META.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.humanLabel}
                </option>
              ))}
            </select>
            <select
              className="intelligence-search spirit-filter-select"
              value={activeCurrency ?? ''}
              onChange={(e) => setActiveCurrency(e.target.value || null)}
              aria-label="Filter by motivation"
            >
              <option value="">Any motivation</option>
              {PERSONALITY_CURRENCY_META.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.humanLabel}
                </option>
              ))}
            </select>
            <select
              className="intelligence-search spirit-filter-select"
              value={activeRisk ?? ''}
              onChange={(e) => setActiveRisk(e.target.value || null)}
              aria-label="Filter by guilty pleasure"
            >
              <option value="">Any guilty pleasure</option>
              {PERSONALITY_RISK_META.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.humanLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="spirit-color-filter-bar" role="group" aria-label="Filter by coat colour">
          <span className="intelligence-filter-group-label">Coat colour:</span>
          <div className="spirit-color-chip-row">
            {COAT_COLOR_META.map((meta) => {
              const active = activeColors.includes(meta.key);
              return (
                <button
                  key={meta.key}
                  type="button"
                  className={`wt-color-chip spirit-color-chip${active ? ' is-active' : ''}`}
                  onClick={() => toggleActiveColor(meta.key)}
                  title={meta.description}
                  aria-pressed={active}
                >
                  <span
                    className="coat-swatch-dot"
                    style={{
                      background: meta.swatchBackground,
                      borderColor: meta.borderColor,
                    }}
                    aria-hidden="true"
                  />
                  <span>{meta.shortLabel}</span>
                </button>
              );
            })}
            {activeColors.length > 0 && (
              <button
                type="button"
                className="intelligence-clear-btn"
                onClick={() => setActiveColors([])}
              >
                Clear colour
              </button>
            )}
          </div>
        </div>

        {walkthroughSlugs && (
          <div className="intelligence-walkthrough-banner" role="status">
            <span>
              Keeping <strong>{walkthroughSlugs.size}</strong> spirit breed
              {walkthroughSlugs.size === 1 ? '' : 's'} narrowed from your studio walkthrough.
            </span>
            <button
              type="button"
              className="intelligence-clear-btn"
              onClick={clearWalkthroughFilter}
            >
              Show all 209 breeds
            </button>
          </div>
        )}

        <div className="intelligence-controls">
          <input
            type="text"
            className="intelligence-search"
            placeholder="Search breed, alias (e.g. Red Setter, Red Golden), colour, or epithet…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search spirit breeds"
          />
          {pinnedSlugs.length > 0 && (
            <span className="intelligence-pin-count">{pinnedSlugs.length}/4 pinned</span>
          )}
          {pinnedSlugs.length > 0 && (
            <button type="button" className="intelligence-clear-btn" onClick={onClearPins}>
              Clear pins
            </button>
          )}
          <Link to="/dog-personality" className="wt-back-link">
            ← Back to interactive sliders
          </Link>
        </div>

        <p className="intelligence-results-summary intelligence-results-summary--above-table">
          Showing {totalMatches} of {dogPersonalityProfiles.length} spirit breeds ·{' '}
          <span className="intelligence-pin-hint">
            Click any breed for its full Spirit Chart, or tick 2–4 boxes to blend a Spirit Mongrel Mix
          </span>
        </p>

        {isNarrow ? (
          <PersonalityExploreTableNarrow
            pinnedList={rows.pinned}
            unpinnedList={rows.unpinned}
            pinnedSlugs={pinnedSlugs}
            hasActiveStudio={hasActiveStudio}
            getMatchPercent={(slug) => scoredBySlug.get(slug)?.matchPercent}
            sortKey={sortKey}
            sortDir={sortDir}
            onToggleRankSort={toggleRankSort}
            onToggleMatchSort={toggleMatchSort}
            onToggleColorSort={toggleColorSort}
            onToggleDimSort={toggleDimSort}
            onTogglePin={onTogglePin}
            onOpenChart={(p) => setSelectedProfile(p)}
          />
        ) : (
          <div className="intelligence-table-anchor">
            <IntelligenceColumnTipOverlay />
            <div
              className="intelligence-table-scroll"
              tabIndex={0}
              aria-label="Dog personality comparison table"
            >
              <table className="intelligence-table">
                <TableHeadRow
                  sortKey={sortKey}
                  sortDir={sortDir}
                  showMatchCol={hasActiveStudio}
                  toggleRankSort={toggleRankSort}
                  toggleMatchSort={toggleMatchSort}
                  toggleColorSort={toggleColorSort}
                  toggleDimSort={toggleDimSort}
                />
                <tbody>
                  {rows.pinned.map((p, i) =>
                    renderRow(p, true, i === rows.pinned.length - 1 && rows.unpinned.length > 0)
                  )}
                  {rows.unpinned.map((p) => renderRow(p, false, false))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedProfile && (
          <SpiritChartModal
            profile={selectedProfile}
            matchPercent={
              hasActiveStudio ? scoredBySlug.get(selectedProfile.slug)?.matchPercent : undefined
            }
            highlights={scoredBySlug.get(selectedProfile.slug)?.highlights ?? []}
            onClose={() => setSelectedProfile(null)}
            isPinned={pinnedSlugs.includes(selectedProfile.slug)}
            onTogglePin={onTogglePin}
            pinDisabled={
              !pinnedSlugs.includes(selectedProfile.slug) && pinnedSlugs.length >= 4
            }
          />
        )}

        {mongrelOpen && pinnedProfiles.length >= 2 && (
          <SpiritMongrelModal
            pinnedProfiles={pinnedProfiles}
            onClose={() => setMongrelOpen(false)}
            onUnpin={onTogglePin}
          />
        )}
      </div>
    </IntelligenceColumnTipProvider>
  );
}

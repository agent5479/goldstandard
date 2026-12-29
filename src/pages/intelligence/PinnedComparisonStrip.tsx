import { useState } from 'react';
import {
  DIMENSION_ICONS,
  formatNzdFull,
  getRiskLevel,
  INTELLIGENCE_DIMENSIONS,
  RISK_FACTOR_META,
  type DogIntelligenceProfile,
} from '../../data/dogIntelligence';
import { computeMixIntelligence } from '../../utils/intelligenceMix';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import MongrelWalkthroughModal from './MongrelWalkthroughModal';

interface PinnedComparisonStripProps {
  pinnedList: DogIntelligenceProfile[];
  firstPinnedBreed?: string;
  getRank: (breed: string) => number;
  isMongrelMode: boolean;
  isNarrow?: boolean;
  onToggleMongrelMode: (next: boolean) => void;
  onUnpin: (breed: string) => void;
  onClearPins: () => void;
}

const BREED_COMPARE_PALETTE = [
  '#2d6a4f',
  '#d97706',
  '#2563eb',
  '#be185d',
  '#7c3aed',
  '#0d9488',
];

function getMongrelFractions(
  breeds: DogIntelligenceProfile[],
  primaryThreeBreed: string
): number[] {
  if (breeds.length === 2) return [0.5, 0.5];
  if (breeds.length === 3) {
    const hasPrimary = breeds.some((b) => b.breed === primaryThreeBreed);
    return breeds.map((b, idx) =>
      hasPrimary ? (b.breed === primaryThreeBreed ? 0.5 : 0.25) : idx === 0 ? 0.5 : 0.25
    );
  }
  if (breeds.length === 4) return [0.25, 0.25, 0.25, 0.25];
  return [];
}

export default function PinnedComparisonStrip({
  pinnedList,
  firstPinnedBreed,
  getRank,
  isMongrelMode,
  isNarrow = false,
  onToggleMongrelMode,
  onUnpin,
  onClearPins,
}: PinnedComparisonStripProps) {
  const [showAllDimensions, setShowAllDimensions] = useState(false);
  const [narrowExpanded, setNarrowExpanded] = useState(false);
  const [selectedPrimaryThreeBreed, setSelectedPrimaryThreeBreed] = useState<string | null>(null);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  if (pinnedList.length < 2) return null;

  const activeBreeds = isMongrelMode ? pinnedList.slice(0, 4) : pinnedList;

  if (isNarrow && !narrowExpanded) {
    return (
      <div className="intelligence-compare-narrow-toggle">
        <button
          type="button"
          className="intelligence-compare-reveal-btn"
          aria-expanded={false}
          onClick={() => setNarrowExpanded(true)}
        >
          Show comparison of selected breeds ({activeBreeds.length}) ▾
        </button>
      </div>
    );
  }
  const effectivePrimaryThree =
    selectedPrimaryThreeBreed && activeBreeds.some((b) => b.breed === selectedPrimaryThreeBreed)
      ? selectedPrimaryThreeBreed
      : firstPinnedBreed && activeBreeds.some((b) => b.breed === firstPinnedBreed)
        ? firstPinnedBreed
        : activeBreeds[0]?.breed ?? '';
  const fractions = isMongrelMode
    ? getMongrelFractions(activeBreeds, effectivePrimaryThree)
    : [];
  const mixParents =
    isMongrelMode && activeBreeds.length >= 2 && activeBreeds.length <= 4
      ? activeBreeds.map((p, i) => ({ breed: p.breed, fraction: fractions[i] }))
      : [];
  const mixResult = mixParents.length >= 2 ? computeMixIntelligence(mixParents) : null;
  const mixRangeByDim = new Map(
    mixResult?.valid ? mixResult.ranges.map((r) => [r.dimension, r]) : []
  );

  const breedColors = new Map<string, string>(
    activeBreeds.map((p, idx) => [p.breed, BREED_COMPARE_PALETTE[idx % BREED_COMPARE_PALETTE.length]])
  );

  const rankedSpreads = INTELLIGENCE_DIMENSIONS.map((dim) => {
    const values = activeBreeds.map((p) => p.scores[dim.key]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return { dim, spread: +(max - min).toFixed(2), max };
  }).sort((a, b) => b.spread - a.spread);

  const visibleDimensions = showAllDimensions
    ? rankedSpreads
    : rankedSpreads.filter((entry) => entry.spread > 0).slice(0, 5);

  const displayDimensions =
    visibleDimensions.length > 0 ? visibleDimensions : rankedSpreads.slice(0, 5);

  return (
    <div className="intelligence-compare-strip" aria-label="Pinned breed comparison">
      <div className="intelligence-compare-header">
        <div className="intelligence-compare-title-group">
          <span className="intelligence-compare-title">
            {isMongrelMode
              ? `Mongrel probability forecast (${activeBreeds.length}/4 breeds)`
              : `Side-by-side comparison (${activeBreeds.length} pinned)`}
          </span>
          <span className="intelligence-compare-subtitle">
            {isMongrelMode
              ? activeBreeds.length === 3
                ? '25% / 25% / 50% mix — click a breed % to assign the 50% primary'
                : activeBreeds.length === 2
                  ? '50% / 50% equal split'
                  : '25% each (4-way mix)'
              : showAllDimensions
                ? `Showing all ${INTELLIGENCE_DIMENSIONS.length} dimensions`
                : 'Showing largest differences first'}
          </span>
        </div>
        <div className="intelligence-compare-actions">
          {isNarrow && (
            <button
              type="button"
              className="intelligence-compare-toggle-btn"
              aria-expanded={true}
              onClick={() => setNarrowExpanded(false)}
            >
              Hide comparison ▴
            </button>
          )}
          <label className="intelligence-mongrel-toggle">
            <input
              type="checkbox"
              checked={isMongrelMode}
              onChange={(e) => onToggleMongrelMode(e.target.checked)}
            />
            <span>Are you investigating a mongrel?</span>
          </label>
          {isMongrelMode && mixParents.length >= 2 && (
            <button
              type="button"
              className="intelligence-mongrel-walkthrough-btn"
              onClick={() => setWalkthroughOpen(true)}
            >
              Learn more about your mongrel
            </button>
          )}
          <button
            type="button"
            className="intelligence-compare-toggle-btn"
            onClick={() => setShowAllDimensions((prev) => !prev)}
          >
            {showAllDimensions ? 'Key differences' : 'All 10 dimensions'}
          </button>
          <button type="button" className="intelligence-clear-btn" onClick={onClearPins}>
            Clear pins
          </button>
        </div>
      </div>

      <div className="intelligence-compare-breeds">
        {activeBreeds.map((p, idx) => {
          const breedColor = breedColors.get(p.breed) ?? BREED_COMPARE_PALETTE[0];
          const sharePct = isMongrelMode ? Math.round((fractions[idx] ?? 0) * 100) : null;
          return (
            <div
              key={p.breed}
              className="intelligence-compare-chip"
              style={{ borderColor: breedColor }}
            >
              <span
                className="intelligence-compare-chip-swatch"
                style={{ backgroundColor: breedColor }}
                aria-hidden="true"
              />
              <span className="intelligence-compare-chip-rank">#{getRank(p.breed)}</span>
              <span className="intelligence-compare-chip-name">
                <BreedTitleWithAliases breedName={p.breed} />
              </span>
              <CoatColorSwatches colors={p.coatColors} note={p.coatColorNote} maxSwatches={3} />
              {sharePct !== null ? (
                activeBreeds.length === 3 ? (
                  <button
                    type="button"
                    className={`intelligence-compare-share-btn${sharePct === 50 ? ' is-primary' : ''}`}
                    onClick={() => setSelectedPrimaryThreeBreed(p.breed)}
                    title="Click to assign 50% primary share to this breed"
                  >
                    {sharePct}%
                  </button>
                ) : (
                  <span className="intelligence-compare-share-pill">{sharePct}%</span>
                )
              ) : (
                <span className="intelligence-compare-chip-size">{p.sizeClass}</span>
              )}
              <button
                type="button"
                className="intelligence-compare-chip-remove"
                onClick={() => onUnpin(p.breed)}
                aria-label={`Unpin ${p.breed}`}
                title={`Unpin ${p.breed}`}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      <div className="intelligence-compare-chart-grid">
        {displayDimensions.map(({ dim, spread, max }) => {
          const mixRange = mixRangeByDim.get(dim.key);
          return (
            <div
              key={dim.key}
              className="intelligence-compare-diff-card"
              style={{ borderTopColor: dim.color }}
            >
              <div className="intelligence-compare-diff-head">
                <span className="intelligence-compare-diff-dim">
                  <span aria-hidden="true">{DIMENSION_ICONS[dim.key]}</span> {dim.label}
                </span>
                <span
                  className="intelligence-compare-diff-spread"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${dim.color} 16%, transparent)`,
                    color: 'var(--text)',
                  }}
                >
                  {spread > 0 ? `Diff ${spread.toFixed(2)}` : 'Tied'}
                </span>
              </div>

              <div className="intelligence-compare-bar-list">
                {activeBreeds.map((p) => {
                  const val = p.scores[dim.key];
                  const isLeader = spread > 0 && val === max;
                  const breedColor = breedColors.get(p.breed) ?? BREED_COMPARE_PALETTE[0];
                  return (
                    <div
                      key={p.breed}
                      className={`intelligence-compare-bar-row${isLeader ? ' is-leader' : ''}`}
                    >
                      <span className="intelligence-compare-bar-breed" title={p.breed}>
                        {isLeader && (
                          <span className="intelligence-compare-leader-star" aria-label="Highest">
                            ★
                          </span>
                        )}
                        {p.breed}
                      </span>
                      <span className="intelligence-compare-bar-track" aria-hidden="true">
                        <span
                          className="intelligence-compare-bar-fill"
                          style={{
                            width: `${val * 10}%`,
                            backgroundColor: breedColor,
                          }}
                        />
                      </span>
                      <span className="intelligence-compare-bar-val">{val.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>

              {mixRange && (
                <div className="intelligence-compare-mix-forecast">
                  <div className="intelligence-compare-mix-head">
                    <span>Projected mix</span>
                    <strong>
                      {mixRange.expected.toFixed(1)}{' '}
                      <span className="intelligence-compare-mix-bounds">
                        ({mixRange.likelyLow.toFixed(1)}–{mixRange.likelyHigh.toFixed(1)})
                      </span>
                    </strong>
                  </div>
                  <div className="intelligence-compare-mix-track" aria-hidden="true">
                    <span
                      className="intelligence-compare-mix-band"
                      style={{
                        left: `${mixRange.likelyLow * 10}%`,
                        width: `${Math.max(4, (mixRange.likelyHigh - mixRange.likelyLow) * 10)}%`,
                        backgroundColor: dim.color,
                      }}
                    />
                    <span
                      className="intelligence-compare-mix-dot"
                      style={{
                        left: `${mixRange.expected * 10}%`,
                        borderColor: dim.color,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="intelligence-compare-extra" aria-label="Training currency and risk watchouts">
        {activeBreeds.map((p) => {
          const topCurrencies = p.currencySegments
            .slice(0, 2)
            .map((s) => `${s.label} (${Math.round(s.weight * 100)}%)`)
            .join(' · ');
          const elevatedRisks = RISK_FACTOR_META.filter(
            (r) => getRiskLevel(p.riskScores[r.key]) !== 'low'
          ).sort((a, b) => p.riskScores[b.key] - p.riskScores[a.key]);
          return (
            <div key={`extra-${p.breed}`} className="intelligence-compare-extra-row">
              <strong className="intelligence-compare-extra-breed">{p.breed}</strong>
              <span className="intelligence-compare-extra-line">
                <strong>Est. NZD:</strong> {formatNzdFull(p.priceNzd)}
              </span>
              <span className="intelligence-compare-extra-line">
                <strong>Reward:</strong> {topCurrencies}
              </span>
              <span className="intelligence-compare-extra-line">
                <strong>Watchouts:</strong>{' '}
                {elevatedRisks.length > 0
                  ? elevatedRisks
                      .slice(0, 3)
                      .map(
                        (r) =>
                          `${r.label} (${getRiskLevel(p.riskScores[r.key]) === 'high' ? 'High' : 'Mod'})`
                      )
                      .join(', ')
                  : 'Low baseline across major risks'}
              </span>
            </div>
          );
        })}
      </div>

      <MongrelWalkthroughModal
        open={walkthroughOpen && isMongrelMode && mixParents.length >= 2}
        parents={mixParents}
        onClose={() => setWalkthroughOpen(false)}
      />
    </div>
  );
}

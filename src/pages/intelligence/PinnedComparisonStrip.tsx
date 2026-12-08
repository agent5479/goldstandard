import { useState } from 'react';
import {
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';

interface PinnedComparisonStripProps {
  pinnedList: DogIntelligenceProfile[];
  getRank: (breed: string) => number;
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

const DIMENSION_ICONS: Record<IntelligenceDimension, string> = {
  iq: '🧠',
  inst: '🎯',
  adapt: '🧩',
  work: '⚡',
  ei: '💛',
  si: '🤝',
  dom: '👑',
  prot: '🛡️',
  neuro: '🌀',
  vocal: '🗣️',
};

export default function PinnedComparisonStrip({
  pinnedList,
  getRank,
  onUnpin,
  onClearPins,
}: PinnedComparisonStripProps) {
  const [showAllDimensions, setShowAllDimensions] = useState(false);

  if (pinnedList.length < 2) return null;

  const breedColors = new Map<string, string>(
    pinnedList.map((p, idx) => [p.breed, BREED_COMPARE_PALETTE[idx % BREED_COMPARE_PALETTE.length]])
  );

  const rankedSpreads = INTELLIGENCE_DIMENSIONS.map((dim) => {
    const values = pinnedList.map((p) => p.scores[dim.key]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return { dim, spread: +(max - min).toFixed(1), max };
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
            Side-by-side comparison ({pinnedList.length} pinned)
          </span>
          <span className="intelligence-compare-subtitle">
            {showAllDimensions
              ? 'Showing all 10 dimensions'
              : 'Showing largest differences first'}
          </span>
        </div>
        <div className="intelligence-compare-actions">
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
        {pinnedList.map((p) => {
          const breedColor = breedColors.get(p.breed) ?? BREED_COMPARE_PALETTE[0];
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
              <span className="intelligence-compare-chip-name">{p.breed}</span>
              <span className="intelligence-compare-chip-size">{p.sizeClass}</span>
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
        {displayDimensions.map(({ dim, spread, max }) => (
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
                {spread > 0 ? `Diff ${spread.toFixed(1)}` : 'Tied'}
              </span>
            </div>

            <div className="intelligence-compare-bar-list">
              {pinnedList.map((p) => {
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
                    <span className="intelligence-compare-bar-val">{val.toFixed(1)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

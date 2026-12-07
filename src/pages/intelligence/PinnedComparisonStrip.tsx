import {
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
} from '../../data/dogIntelligence';

interface PinnedComparisonStripProps {
  pinnedList: DogIntelligenceProfile[];
  getRank: (breed: string) => number;
  onUnpin: (breed: string) => void;
  onClearPins: () => void;
}

export default function PinnedComparisonStrip({
  pinnedList,
  getRank,
  onUnpin,
  onClearPins,
}: PinnedComparisonStripProps) {
  if (pinnedList.length < 2) return null;

  // Find the dimensions with the largest score spread across pinned breeds.
  const spreads = INTELLIGENCE_DIMENSIONS.map((dim) => {
    const values = pinnedList.map((p) => p.scores[dim.key]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return { dim, spread: +(max - min).toFixed(1), max };
  })
    .filter((entry) => entry.spread > 0)
    .sort((a, b) => b.spread - a.spread)
    .slice(0, 4);

  return (
    <div className="intelligence-compare-strip" aria-label="Pinned breed comparison">
      <div className="intelligence-compare-header">
        <span className="intelligence-compare-title">
          Side-by-side comparison ({pinnedList.length} pinned)
        </span>
        <button type="button" className="intelligence-clear-btn" onClick={onClearPins}>
          Clear pins
        </button>
      </div>

      <div className="intelligence-compare-breeds">
        {pinnedList.map((p) => (
          <div key={p.breed} className="intelligence-compare-chip">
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
        ))}
      </div>

      {spreads.length > 0 && (
        <div className="intelligence-compare-diffs">
          <span className="intelligence-compare-diffs-label">Key differences:</span>
          <div className="intelligence-compare-diff-grid">
            {spreads.map(({ dim, spread, max }) => (
              <div key={dim.key} className="intelligence-compare-diff-card">
                <div className="intelligence-compare-diff-head">
                  <span className="intelligence-compare-diff-dim">{dim.shortLabel}</span>
                  <span className="intelligence-compare-diff-spread">Δ {spread}</span>
                </div>
                <div className="intelligence-compare-diff-scores">
                  {pinnedList.map((p) => {
                    const val = p.scores[dim.key];
                    const isTop = val === max;
                    return (
                      <span
                        key={p.breed}
                        className={`intelligence-compare-diff-row${isTop ? ' is-leader' : ''}`}
                      >
                        <span className="intelligence-compare-diff-breed">{p.breed}</span>
                        <span className="intelligence-compare-diff-val">{val.toFixed(1)}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

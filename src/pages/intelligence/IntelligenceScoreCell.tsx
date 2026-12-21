import { useState, type FocusEvent, type MouseEvent } from 'react';
import type {
  DogIntelligenceProfile,
  IntelligenceDimension,
  TraitSegment,
} from '../../data/dogIntelligence';
import { isSegmentedDimension } from '../../data/dogIntelligence';
import IntelligenceBar, {
  getDimensionCellStyle,
  getSegmentCellStyleForDimension,
} from './IntelligenceBar';

interface IntelligenceScoreCellProps {
  profile: DogIntelligenceProfile;
  dimension: IntelligenceDimension;
  className?: string;
}

interface TooltipPos {
  left: number;
  top?: number;
  bottom?: number;
}

function formatSegmentTitle(
  breed: string,
  kindLabel: string,
  segments: TraitSegment[]
): string {
  const parts = segments.map(
    (s) => `${s.label} ${Math.round(s.weight * 100)}%`
  );
  return `${breed} — ${kindLabel}: ${parts.join(', ')}`;
}

export default function IntelligenceScoreCell({
  profile,
  dimension,
  className,
}: IntelligenceScoreCellProps) {
  const [tooltipPos, setTooltipPos] = useState<TooltipPos | null>(null);
  const score = profile.scores[dimension];
  const extraClass = className ? ` ${className}` : '';

  if (
    dimension === 'inst' ||
    dimension === 'neuro' ||
    dimension === 'soc_dog' ||
    dimension === 'soc_human' ||
    dimension === 'agil'
  ) {
    const segments =
      dimension === 'inst'
        ? profile.instinctSegments
        : dimension === 'neuro'
          ? profile.neuroSegments
          : dimension === 'soc_dog'
            ? profile.socialSegments
            : dimension === 'soc_human'
              ? profile.humanSocialSegments
              : profile.agilitySegments;
    const kindLabel =
      dimension === 'inst'
        ? 'Instinct mix'
        : dimension === 'neuro'
          ? 'Neurosis mix'
          : dimension === 'soc_dog'
            ? 'Dog-social mix'
            : dimension === 'soc_human'
              ? 'Human-social mix'
              : 'Agility & movement mix';

    const showTooltip = (
      e: MouseEvent<HTMLTableCellElement> | FocusEvent<HTMLTableCellElement>
    ) => {
      if (segments.length === 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const left = Math.min(Math.max(8, rect.left), window.innerWidth - 236);
      if (rect.top > 150) {
        setTooltipPos({ left, bottom: window.innerHeight - rect.top + 6 });
      } else {
        setTooltipPos({ left, top: rect.bottom + 6 });
      }
    };

    const hideTooltip = () => setTooltipPos(null);

    const toggleTooltip = (e: MouseEvent<HTMLTableCellElement>) => {
      if (segments.length === 0) return;
      if (tooltipPos) {
        hideTooltip();
      } else {
        showTooltip(e);
      }
    };

    return (
      <td
        className={`intelligence-score-cell intelligence-score-cell--segments${extraClass}`}
        style={getSegmentCellStyleForDimension(segments, dimension)}
        title={formatSegmentTitle(profile.breed, kindLabel, segments)}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onClick={toggleTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
      >
        <IntelligenceBar
          mode="segments"
          segments={segments}
          value={score}
          dimension={dimension}
        />
        {tooltipPos && segments.length > 0 && (
          <div
            className="intelligence-segment-tooltip"
            role="tooltip"
            style={{
              left: tooltipPos.left,
              top: tooltipPos.top,
              bottom: tooltipPos.bottom,
            }}
          >
            <div className="intelligence-segment-tooltip-header">
              <span>{profile.breed}</span>
              <span className="intelligence-segment-tooltip-sub">
                {kindLabel} · {score.toFixed(1)}
              </span>
            </div>
            <ul className="intelligence-segment-tooltip-list">
              {segments.map((seg) => (
                <li
                  key={String(seg.key)}
                  className="intelligence-segment-tooltip-item"
                >
                  <span
                    className="intelligence-segment-tooltip-swatch"
                    style={{ backgroundColor: seg.hue }}
                    aria-hidden="true"
                  />
                  <span className="intelligence-segment-tooltip-label">
                    {seg.label}
                  </span>
                  <span className="intelligence-segment-tooltip-pct">
                    {Math.round(seg.weight * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </td>
    );
  }

  return (
    <td
      className={`intelligence-score-cell${extraClass}`}
      style={getDimensionCellStyle(dimension, score)}
    >
      <IntelligenceBar value={score} dimension={dimension} />
    </td>
  );
}

export function isSegmentedScoreDimension(dimension: IntelligenceDimension): boolean {
  return isSegmentedDimension(dimension);
}

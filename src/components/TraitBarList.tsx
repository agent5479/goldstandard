import { useState } from 'react';
import {
  INSTINCT_SUBTYPE_META,
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
  type IntelligenceDimension,
  type TraitSegment,
} from '../data/dogIntelligence';

const COMPANION_HUE =
  INSTINCT_SUBTYPE_META.find((m) => m.key === 'companion')?.hue ?? '#E88AA8';

export function getSegmentsForDimension(
  p: DogIntelligenceProfile,
  key: IntelligenceDimension
): TraitSegment[] | null {
  switch (key) {
    case 'inst':
      return p.instinctSegments.length > 0 ? p.instinctSegments : null;
    case 'agil':
      return p.agilitySegments.length > 0 ? p.agilitySegments : null;
    case 'soc_dog':
      return p.socialSegments.length > 0 ? p.socialSegments : null;
    case 'soc_human':
      return p.humanSocialSegments.length > 0 ? p.humanSocialSegments : null;
    case 'neuro':
      return p.neuroSegments.length > 0 ? p.neuroSegments : null;
    default:
      return null;
  }
}

interface TraitBarListProps {
  profile: DogIntelligenceProfile;
  dims: readonly IntelligenceDimension[];
  className?: string;
  defaultExpandedKeys?: string[];
  includeCompanion?: boolean;
}

export default function TraitBarList({
  profile,
  dims,
  className = 'wt-podium-bars',
  defaultExpandedKeys = [],
  includeCompanion = true,
}: TraitBarListProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandedKeys));
  const toggleKey = (key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className={className} aria-label="Trait profile">
      {dims.map((key) => {
        const meta = INTELLIGENCE_DIMENSIONS.find((d) => d.key === key)!;
        const val = profile.scores[key];
        const segs = getSegmentsForDimension(profile, key);
        const isOpen = expanded.has(key);

        if (!segs) {
          return (
            <div key={key} className="wt-podium-bar-row">
              <span className="wt-podium-bar-label">{meta.label}</span>
              <span className="wt-podium-bar-track" aria-hidden="true">
                <i style={{ width: `${val * 10}%`, background: meta.color }} />
              </span>
              <span className="wt-podium-bar-val">{val.toFixed(1)}</span>
            </div>
          );
        }

        const totalWeight = segs.reduce((sum, s) => sum + s.weight, 0) || 1;
        return (
          <div key={key} className="wt-seg-row-group">
            <button
              type="button"
              className="wt-podium-bar-row wt-podium-bar-row--btn"
              onClick={() => toggleKey(key)}
              aria-expanded={isOpen}
              title={`Tap to ${isOpen ? 'hide' : 'show'} ${meta.label.toLowerCase()} split`}
            >
              <span className="wt-podium-bar-label">
                {meta.label} <span className="wt-seg-caret">{isOpen ? '▴' : '▾'}</span>
              </span>
              <span className="wt-podium-bar-track wt-podium-bar-track--seg" aria-hidden="true">
                <span className="wt-podium-bar-segfill" style={{ width: `${val * 10}%` }}>
                  {segs.map((seg) => (
                    <i
                      key={String(seg.key)}
                      style={{
                        width: `${(seg.weight / totalWeight) * 100}%`,
                        background: seg.hue,
                      }}
                    />
                  ))}
                </span>
              </span>
              <span className="wt-podium-bar-val">{val.toFixed(1)}</span>
            </button>
            {isOpen && (
              <ul className="wt-seg-chips" aria-label={`${meta.label} breakdown`}>
                {segs.map((seg) => (
                  <li key={String(seg.key)} className="wt-seg-chip">
                    <span
                      className="intelligence-trait-legend-swatch"
                      style={{ backgroundColor: seg.hue }}
                      aria-hidden="true"
                    />
                    <span>{seg.label}</span>
                    <strong>{Math.round(seg.weight * 100)}%</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
      {includeCompanion && (
        <div className="wt-podium-bar-row">
          <span className="wt-podium-bar-label">Companion focus</span>
          <span className="wt-podium-bar-track" aria-hidden="true">
            <i
              style={{
                width: `${profile.instinctScores.companion * 10}%`,
                background: COMPANION_HUE,
              }}
            />
          </span>
          <span className="wt-podium-bar-val">{profile.instinctScores.companion.toFixed(1)}</span>
        </div>
      )}
    </div>
  );
}

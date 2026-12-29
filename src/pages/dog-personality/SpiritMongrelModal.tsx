import { useEffect, useMemo, useState } from 'react';
import {
  INTELLIGENCE_DIMENSIONS,
  type IntelligenceDimension,
} from '../../data/dogIntelligence';
import { composeSpiritMongrelReading } from '../../data/breedSpiritReadings';
import type { PersonalityBreedProfile } from '../../data/dogPersonalityCatalog';
import {
  getHumanCurrencyLabel,
  getHumanDimLabel,
  getHumanSegmentLabel,
  PERSONALITY_CURRENCY_META,
} from '../../data/dogPersonalityVocabulary';
import {
  classifyMixGambit,
  computeMixIntelligence,
  type MixParentInput,
} from '../../utils/intelligenceMix';
import BreedPhoto from '../../components/BreedPhoto';

interface SpiritMongrelModalProps {
  pinnedProfiles: PersonalityBreedProfile[];
  onClose: () => void;
  onUnpin: (slug: string) => void;
}

function defaultFractions(profiles: PersonalityBreedProfile[], primarySlug: string): number[] {
  if (profiles.length === 2) return [0.5, 0.5];
  if (profiles.length === 3) {
    const hasPrimary = profiles.some((p) => p.slug === primarySlug);
    return profiles.map((p, idx) =>
      hasPrimary ? (p.slug === primarySlug ? 0.5 : 0.25) : idx === 0 ? 0.5 : 0.25
    );
  }
  if (profiles.length === 4) return [0.25, 0.25, 0.25, 0.25];
  return [1];
}

export default function SpiritMongrelModal({
  pinnedProfiles,
  onClose,
  onUnpin,
}: SpiritMongrelModalProps) {
  const active = pinnedProfiles.slice(0, 4);
  const [primarySlug, setPrimarySlug] = useState<string>(active[0]?.slug ?? '');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const fractions = useMemo(
    () => defaultFractions(active, primarySlug),
    [active, primarySlug]
  );

  const mixInputs: MixParentInput[] = useMemo(
    () =>
      active.map((p, i) => ({
        breed: p.breed,
        fraction: fractions[i] ?? 0,
      })),
    [active, fractions]
  );

  const mixIntel = useMemo(
    () => (mixInputs.length >= 2 ? computeMixIntelligence(mixInputs) : null),
    [mixInputs]
  );

  const gambit = useMemo(
    () => (mixInputs.length >= 2 ? classifyMixGambit(mixInputs) : null),
    [mixInputs]
  );

  const topMotivations = useMemo(() => {
    if (active.length === 0) return [];
    return [...PERSONALITY_CURRENCY_META]
      .map((meta) => ({
        label: getHumanCurrencyLabel(meta.key),
        score:
          active.reduce((sum, p, i) => sum + (p.currencyScores[meta.key] ?? 0) * (fractions[i] ?? 0), 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((m) => m.label.toLowerCase());
  }, [active, fractions]);

  const reading = useMemo(
    () => composeSpiritMongrelReading(mixInputs, gambit?.summary, topMotivations),
    [mixInputs, gambit?.summary, topMotivations]
  );

  if (active.length < 2) return null;

  return (
    <div
      className="wt-modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spirit-mongrel-title"
    >
      <button
        type="button"
        className="wt-modal-backdrop"
        aria-label="Close Spirit Mongrel reading"
        onClick={onClose}
      />
      <div className="wt-modal-card spirit-chart-modal spirit-mongrel-modal">
        <div className="wt-modal-top">
          <span className="wt-podium-rank">🧬 Spirit Mongrel Mix</span>
          <span className="wt-modal-kicker">
            {active.length} pinned breeds blended
          </span>
          <button
            type="button"
            className="wt-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="wt-modal-scroll">
          <div className="spirit-mongrel-header">
            <h2 id="spirit-mongrel-title">{reading.title}</h2>
            <p className="spirit-chart-epithet">{reading.epithet}</p>
            <div className="spirit-mongrel-parents">
              {active.map((p, idx) => {
                const pct = Math.round((fractions[idx] ?? 0) * 100);
                return (
                  <div key={p.slug} className="spirit-mongrel-parent-card">
                    <BreedPhoto
                      slug={p.slug}
                      breed={p.breed}
                      sizeClass={p.sizeClass}
                      className="spirit-mongrel-thumb"
                    />
                    <span className="spirit-mongrel-parent-name">{p.breed}</span>
                    {active.length === 3 ? (
                      <button
                        type="button"
                        className={`intelligence-compare-share-btn${pct === 50 ? ' is-primary' : ''}`}
                        onClick={() => setPrimarySlug(p.slug)}
                        title="Click to make this breed the 50% primary half"
                      >
                        {pct}% {pct === 50 ? '★' : ''}
                      </button>
                    ) : (
                      <span className="spirit-match-pill spirit-match-pill--sm">{pct}%</span>
                    )}
                    <button
                      type="button"
                      className="spirit-mongrel-unpin"
                      onClick={() => onUnpin(p.slug)}
                      aria-label={`Remove ${p.breed} from mix`}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {mixIntel?.valid && (
            <div className="spirit-mongrel-bars">
              <h3 className="spirit-chart-section-heading">Blended Trait Ranges</h3>
              <div className="wt-podium-bars wt-modal-bars">
                {mixIntel.ranges.map((range) => {
                  const meta = INTELLIGENCE_DIMENSIONS.find(
                    (d) => d.key === range.dimension
                  )!;
                  const lowPct = range.likelyLow * 10;
                  const widthPct = Math.max(4, (range.likelyHigh - range.likelyLow) * 10);
                  return (
                    <div key={range.dimension} className="wt-podium-bar-row">
                      <span className="wt-podium-bar-label">
                        {getHumanDimLabel(range.dimension as IntelligenceDimension)}
                      </span>
                      <span className="wt-podium-bar-track spirit-range-track" aria-hidden="true">
                        <span
                          className="spirit-range-band"
                          style={{
                            left: `${lowPct}%`,
                            width: `${widthPct}%`,
                            background: meta.color,
                          }}
                        />
                        <span
                          className="spirit-range-mid"
                          style={{ left: `${range.expected * 10}%` }}
                        />
                      </span>
                      <span className="wt-podium-bar-val">
                        {range.expected.toFixed(1)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {mixIntel.instinctSegments.length > 0 && (
                <div className="spirit-mongrel-seg-block">
                  <span className="wt-group-label">Blended Core Obsessions</span>
                  <ul className="wt-seg-chips">
                    {mixIntel.instinctSegments.map((seg) => (
                      <li key={String(seg.key)} className="wt-seg-chip">
                        <span
                          className="intelligence-trait-legend-swatch"
                          style={{ backgroundColor: seg.hue }}
                          aria-hidden="true"
                        />
                        <span>{getHumanSegmentLabel('inst', String(seg.key)) ?? seg.label}</span>
                        <strong>{Math.round(seg.weight * 100)}%</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {mixIntel.neuroSegments.length > 0 && (
                <div className="spirit-mongrel-seg-block">
                  <span className="wt-group-label">Blended Stress Quirks</span>
                  <ul className="wt-seg-chips">
                    {mixIntel.neuroSegments.map((seg) => (
                      <li key={String(seg.key)} className="wt-seg-chip">
                        <span
                          className="intelligence-trait-legend-swatch"
                          style={{ backgroundColor: seg.hue }}
                          aria-hidden="true"
                        />
                        <span>{getHumanSegmentLabel('neuro', String(seg.key)) ?? seg.label}</span>
                        <strong>{Math.round(seg.weight * 100)}%</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="spirit-reading-wrap">
            <h3 className="spirit-chart-section-heading">Hybrid Spirit Reading</h3>
            <div className="quiz-spirit-reading-sections">
              {reading.sections.map((section) => (
                <article key={section.id} className="quiz-spirit-reading-card">
                  <h4 className="quiz-spirit-reading-card-title">{section.title}</h4>
                  <div className="quiz-spirit-reading-card-body">
                    {section.body.split('\n').map((para, idx) =>
                      para.trim() ? <p key={`${section.id}-${idx}`}>{para}</p> : null
                    )}
                  </div>
                </article>
              ))}
            </div>
            <blockquote className="quiz-spirit-reading-closing">{reading.closing}</blockquote>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { INTELLIGENCE_DIMENSIONS } from '../../data/dogIntelligence';
import {
  getBreedSpiritReading,
  personalizeSpiritReading,
} from '../../data/breedSpiritReadings';
import type { PersonalityBreedProfile } from '../../data/dogPersonalityCatalog';
import {
  getArchetypeCategoryLabel,
  PERSONALITY_ARCHETYPES,
} from '../../data/dogPersonalityVocabulary';
import {
  getTopCurrenciesForProfile,
  getTopRisksForProfile,
} from '../../data/dogPersonalityFilterEngine';
import BreedPhoto from '../../components/BreedPhoto';
import CoatColorSwatches, { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import TraitBarList from '../../components/TraitBarList';

interface SpiritChartModalProps {
  profile: PersonalityBreedProfile;
  matchPercent?: number;
  highlights?: string[];
  runnerUps?: { profile: PersonalityBreedProfile; matchPercent: number }[];
  onSelectBreed?: (profile: PersonalityBreedProfile) => void;
  onClose: () => void;
  isPinned?: boolean;
  onTogglePin?: (slug: string) => void;
  pinDisabled?: boolean;
  asPage?: boolean;
}

export default function SpiritChartModal({
  profile: p,
  matchPercent,
  highlights = [],
  runnerUps = [],
  onSelectBreed,
  onClose,
  isPinned = false,
  onTogglePin,
  pinDisabled = false,
  asPage = false,
}: SpiritChartModalProps) {
  useEffect(() => {
    if (asPage) return;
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
  }, [asPage, onClose]);

  const archetype = PERSONALITY_ARCHETYPES[p.category];
  const baseReading = getBreedSpiritReading(p.breed);
  const reading = baseReading
    ? personalizeSpiritReading(baseReading, {
        highlights,
        archetypeHeadline: archetype.headline,
      })
    : null;
  const topCurrencies = getTopCurrenciesForProfile(p, 2);
  const topRisks = getTopRisksForProfile(p, 2);

  const cardContent = (
    <div className={`wt-modal-card spirit-chart-modal${asPage ? ' spirit-chart-modal--page' : ''}`}>
      <div className="wt-modal-top">
        <span className="wt-podium-rank">
          {archetype.badgeIcon} {getArchetypeCategoryLabel(p.category)}
        </span>
        <span className="wt-modal-kicker">
          {p.isCrossbreed && p.parentBreeds
            ? `Crossbreed (${p.parentBreeds[0]} × ${p.parentBreeds[1]})`
            : `${p.sizeClass} purebred`}
          {matchPercent !== undefined ? ` · ${matchPercent}% spirit match` : ''}
        </span>
        {!asPage && (
          <button
            type="button"
            className="wt-modal-close"
            onClick={onClose}
            aria-label="Close spirit chart"
          >
            ×
          </button>
        )}
      </div>

      <div className="wt-modal-scroll">
        <div className="wt-modal-hero spirit-chart-hero">
          <BreedPhoto
            slug={p.slug}
            breed={p.breed}
            sizeClass={p.sizeClass}
            className="wt-modal-photo"
            showCredit
            priority
          />
          <div className="wt-modal-hero-copy">
            <p className="spirit-chart-kicker">{archetype.headline}</p>
            <h2 id="spirit-chart-title">
              <BreedTitleWithAliases breedName={p.breed} />
            </h2>
            {reading && <p className="spirit-chart-epithet">{reading.epithet}</p>}
            <div className="wt-podium-meta">
              {matchPercent !== undefined && (
                <span className="spirit-match-pill">{matchPercent}% match</span>
              )}
              <span className="wt-podium-pill">
                <CoatColorSwatches colors={p.coatColors} note={p.coatColorNote} />
                <span>{p.coatColorNote}</span>
              </span>
              {topCurrencies.map((c) => (
                <span
                  key={c.key}
                  className="wt-podium-pill"
                  style={{ borderColor: c.hue }}
                  title="Top motivation currency"
                >
                  ⚡ {c.label}
                </span>
              ))}
              {topRisks.slice(0, 1).map((r) => (
                <span
                  key={r.key}
                  className="wt-podium-pill"
                  style={{ borderColor: r.hue }}
                  title="Signature guilty pleasure"
                >
                  😈 {r.label}
                </span>
              ))}
            </div>
            <p className="wt-modal-rx-detail">{archetype.blurb}</p>
            <div className="spirit-chart-hero-actions">
              {onTogglePin && (
                <button
                  type="button"
                  className={`wt-pin-btn${isPinned ? ' is-pinned' : ''}`}
                  onClick={() => onTogglePin(p.slug)}
                  disabled={!isPinned && pinDisabled}
                >
                  {isPinned ? '★ Pinned for Spirit Mix' : '☆ Pin for Spirit Mix'}
                </button>
              )}
              {!p.isCrossbreed && (
                <Link
                  to={`/intelligence?view=table&pin=${encodeURIComponent(p.slug)}`}
                  className="btn btn-secondary spirit-real-dog-link"
                >
                  Real-dog analysis →
                </Link>
              )}
            </div>
          </div>
        </div>

        <h3 className="spirit-chart-section-heading">14-Dimension Human Mirror</h3>
        <TraitBarList
          profile={p}
          dims={INTELLIGENCE_DIMENSIONS.map((d) => d.key)}
          className="wt-podium-bars wt-modal-bars"
          defaultExpandedKeys={['inst', 'neuro']}
          labelMode="human"
        />

        {reading && (
          <section className="spirit-reading-wrap" aria-label="Spirit reading">
            <h3 className="spirit-chart-section-heading">Your Spirit Reading</h3>
            <div className="quiz-spirit-reading-sections">
              {reading.sections.map((section) => (
                <article
                  key={section.id}
                  className={`quiz-spirit-reading-card${
                    section.id === 'chart-highlights' ? ' quiz-spirit-reading-card--highlights' : ''
                  }`}
                >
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
          </section>
        )}

        {runnerUps.length > 0 && onSelectBreed && (
          <div className="spirit-runner-ups">
            <h3 className="spirit-chart-section-heading">Close Contenders</h3>
            <div className="spirit-runner-up-row">
              {runnerUps.map((entry) => (
                <button
                  key={entry.profile.slug}
                  type="button"
                  className="spirit-runner-up-card"
                  onClick={() => onSelectBreed(entry.profile)}
                >
                  <BreedPhoto
                    slug={entry.profile.slug}
                    breed={entry.profile.breed}
                    sizeClass={entry.profile.sizeClass}
                    className="spirit-runner-up-thumb"
                  />
                  <span className="spirit-runner-up-name">{entry.profile.breed}</span>
                  <span className="spirit-match-pill spirit-match-pill--sm">
                    {entry.matchPercent}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (asPage) {
    return <div className="spirit-chart-page-shell">{cardContent}</div>;
  }

  return (
    <div
      className="wt-modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spirit-chart-title"
    >
      <button
        type="button"
        className="wt-modal-backdrop"
        aria-label="Close spirit chart"
        onClick={onClose}
      />
      {cardContent}
    </div>
  );
}

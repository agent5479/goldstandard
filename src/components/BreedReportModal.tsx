import { useEffect } from 'react';
import {
  formatNzdCompact,
  INTELLIGENCE_DIMENSIONS,
  type DogIntelligenceProfile,
} from '../data/dogIntelligence';
import { getAdvantages, getExercisePrescription } from '../data/breedConsultation';
import BreedPhoto from './BreedPhoto';
import CoatColorSwatches, { BreedTitleWithAliases } from './CoatColorSwatches';
import TraitBarList from './TraitBarList';

interface BreedReportModalProps {
  profile: DogIntelligenceProfile;
  onClose: () => void;
  isPinned?: boolean;
  onTogglePin?: (slug: string) => void;
  pinDisabled?: boolean;
}

export default function BreedReportModal({
  profile: p,
  onClose,
  isPinned = false,
  onTogglePin,
  pinDisabled = false,
}: BreedReportModalProps) {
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

  const rx = getExercisePrescription(
    p.scores.workload,
    p.instinctScores.retrieve,
    p.instinctScores.chase
  );
  const adv = getAdvantages(p);

  return (
    <div className="wt-modal-root" role="dialog" aria-modal="true" aria-labelledby="wt-modal-title">
      <button
        type="button"
        className="wt-modal-backdrop"
        aria-label="Close breed report"
        onClick={onClose}
      />
      <div className="wt-modal-card">
        <div className="wt-modal-top">
          <span className="wt-podium-rank">#{p.rank}</span>
          <span className="wt-modal-kicker">
            {p.sizeClass} breed{p.hypoallergenic ? ' · ✨ Hypoallergenic' : ''} ·{' '}
            {formatNzdCompact(p.priceNzd)}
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
          <div className="wt-modal-hero">
            <BreedPhoto
              slug={p.slug}
              breed={p.breed}
              sizeClass={p.sizeClass}
              className="wt-modal-photo"
              showCredit
              priority
            />
            <div className="wt-modal-hero-copy">
              <h2 id="wt-modal-title">
                <BreedTitleWithAliases breedName={p.breed} />
              </h2>
              <div className="wt-podium-meta">
                <span className="wt-podium-pill">
                  <CoatColorSwatches colors={p.coatColors} note={p.coatColorNote} />
                  <span>{p.coatColorNote}</span>
                </span>
                <span className="wt-podium-pill">{rx.headline}</span>
                <span className="wt-podium-pill">IQ {p.scores.iq.toFixed(1)}</span>
                <span className="wt-podium-pill">Workload {p.scores.workload.toFixed(1)}</span>
              </div>
              <p className="wt-modal-rx-detail">{rx.detail}</p>
              {onTogglePin && (
                <button
                  type="button"
                  className={`wt-pin-btn${isPinned ? ' is-pinned' : ''}`}
                  onClick={() => onTogglePin(p.slug)}
                  disabled={!isPinned && pinDisabled}
                >
                  {isPinned ? '★ Pinned for comparison' : '☆ Pin for comparison'}
                </button>
              )}
            </div>
          </div>

          <TraitBarList
            profile={p}
            dims={INTELLIGENCE_DIMENSIONS.map((d) => d.key)}
            className="wt-podium-bars wt-modal-bars"
            defaultExpandedKeys={['inst']}
          />

          <ul className="wt-podium-adv wt-modal-adv">
            {adv.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

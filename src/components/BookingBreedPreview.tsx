import { useState } from 'react';
import {
  findIntelligenceByBreedName,
  formatNzdCompact,
} from '../data/dogIntelligence';
import { getExercisePrescription } from '../data/breedConsultation';
import BreedPhoto from './BreedPhoto';
import BreedReportModal from './BreedReportModal';

interface BookingBreedPreviewProps {
  breedName: string;
}

export default function BookingBreedPreview({ breedName }: BookingBreedPreviewProps) {
  const [open, setOpen] = useState(false);
  if (!breedName.trim()) return null;
  const profile = findIntelligenceByBreedName(breedName.trim());
  if (!profile) return null;

  const rx = getExercisePrescription(
    profile.scores.workload,
    profile.instinctScores.retrieve,
    profile.instinctScores.chase
  );
  const topCurr = profile.currencySegments[0];

  return (
    <>
      <div className="booking-breed-preview">
        <BreedPhoto
          slug={profile.slug}
          breed={profile.breed}
          sizeClass={profile.sizeClass}
          className="booking-breed-preview-photo"
        />
        <div className="booking-breed-preview-copy">
          <strong>{profile.breed}</strong>
          <span>
            {rx.headline}
            {topCurr ? ` · ${topCurr.label}` : ''} · {formatNzdCompact(profile.priceNzd)}
          </span>
        </div>
        <button
          type="button"
          className="wt-pin-btn"
          onClick={() => setOpen(true)}
        >
          Breed snapshot
        </button>
      </div>
      {open && <BreedReportModal profile={profile} onClose={() => setOpen(false)} />}
    </>
  );
}

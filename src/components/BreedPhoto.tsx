import { useState } from 'react';
import { getBreedPhoto } from '../data/breedPhotos';
import type { SizeClass } from '../data/breedSizeGrades';
import { findIntelligenceByBreedName, getNamedCrossParents } from '../data/dogIntelligence';
import { getSizeFilterIcon } from '../pages/intelligence/IntelligenceFilterIcons';

interface BreedPhotoProps {
  slug: string;
  breed: string;
  sizeClass: SizeClass;
  className?: string;
  showCredit?: boolean;
  priority?: boolean;
}

export default function BreedPhoto({
  slug,
  breed,
  sizeClass,
  className = '',
  showCredit = false,
  priority = false,
}: BreedPhotoProps) {
  const [errored, setErrored] = useState(false);
  const [leftErr, setLeftErr] = useState(false);
  const [rightErr, setRightErr] = useState(false);
  const photo = getBreedPhoto(slug);

  if ((!photo || errored)) {
    const parentNames = getNamedCrossParents(breed);
    if (parentNames && parentNames.length >= 2) {
      const leftProf = findIntelligenceByBreedName(parentNames[0]!);
      const rightProf = findIntelligenceByBreedName(parentNames[1]!);
      const leftPhoto = leftProf ? getBreedPhoto(leftProf.slug) : undefined;
      const rightPhoto = rightProf ? getBreedPhoto(rightProf.slug) : undefined;

      if (leftPhoto && rightPhoto && !leftErr && !rightErr) {
        return (
          <figure className={`breed-photo-fig breed-photo-fig--split ${className}`.trim()}>
            <div className="breed-photo-split">
              <img
                src={leftPhoto.src}
                alt={`${parentNames[0]} portrait`}
                width={leftPhoto.width}
                height={leftPhoto.height}
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                className="breed-photo breed-photo--split-half"
                onError={() => setLeftErr(true)}
              />
              <img
                src={rightPhoto.src}
                alt={`${parentNames[1]} portrait`}
                width={rightPhoto.width}
                height={rightPhoto.height}
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                className="breed-photo breed-photo--split-half"
                onError={() => setRightErr(true)}
              />
              <span className="breed-photo-split-badge" aria-hidden="true">×</span>
            </div>
            {showCredit && (
              <figcaption className="breed-photo-credit">
                Parent mix: {parentNames[0]} × {parentNames[1]}
              </figcaption>
            )}
          </figure>
        );
      }
    }

    return (
      <div className={`breed-photo breed-photo--fallback ${className}`.trim()} aria-hidden="true">
        {getSizeFilterIcon(sizeClass, '#2d4a2d')}
      </div>
    );
  }

  return (
    <figure className={`breed-photo-fig ${className}`.trim()}>
      <img
        src={photo.src}
        alt={photo.alt || `${breed} portrait`}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className="breed-photo"
        onError={() => setErrored(true)}
      />
      {showCredit && (
        <figcaption className="breed-photo-credit">
          Photo:{' '}
          <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
            {photo.author}
          </a>{' '}
          ({photo.license})
        </figcaption>
      )}
    </figure>
  );
}

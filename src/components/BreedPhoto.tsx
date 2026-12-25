import { useState } from 'react';
import { getBreedPhoto } from '../data/breedPhotos';
import type { SizeClass } from '../data/breedSizeGrades';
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
  const photo = getBreedPhoto(slug);

  if (!photo || errored) {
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

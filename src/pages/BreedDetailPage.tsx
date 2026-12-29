import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import BreedPhoto from '../components/BreedPhoto';
import CoatColorSwatches, { BreedTitleWithAliases } from '../components/CoatColorSwatches';
import { BreedDetailCardGrid } from './intelligence/BreedDetailContent';
import { getExercisePrescription } from '../data/breedConsultation';
import {
  findIntelligenceBySlug,
  formatNzdCompact,
  INTELLIGENCE_DIMENSIONS,
} from '../data/dogIntelligence';
import { SITE_URL, siteUrl } from '../data/siteConfig';

export default function BreedDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const profile = findIntelligenceBySlug(slug);

  if (!profile) {
    return (
      <>
        <Seo
          title="Breed Not Found | Gold Standard Dog Training"
          description="Breed profile not found in the Gold Standard Breed Analysis index."
          path={`/breeds/${slug}`}
        />
        <SiteHeader pageTitle="Breed not found" />
        <main className="section-inner" style={{ paddingBlock: '3rem' }}>
          <h1>Breed not found</h1>
          <p>We couldn&apos;t find a breed profile for &ldquo;{slug}&rdquo;.</p>
          <Link to="/intelligence" className="btn btn-primary">
            Back to Breed Analysis
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const pagePath = `/breeds/${profile.slug}`;
  const title = `${profile.displayBreed}: Temperament, Workload & Training Guide | Gold Standard`;
  const description = `${profile.breed} breed profile — Overall IQ ${profile.scores.iq.toFixed(1)}/10, Daily workload ${profile.scores.workload.toFixed(1)}/10, Agility ${profile.scores.agil.toFixed(1)}/10, training currency, and risk watchouts.`;
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: `${profile.breed} — Breed Analysis & Training Profile`,
        description,
        url: siteUrl(pagePath),
        author: { '@id': `${SITE_URL}/#person` },
        publisher: { '@id': `${SITE_URL}/#business` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Breed Analysis', item: siteUrl('/intelligence') },
          { '@type': 'ListItem', position: 3, name: profile.breed, item: siteUrl(pagePath) },
        ],
      },
    ],
  };

  const headlineDims = (['iq', 'workload', 'agil', 'inst'] as const).map((key) => {
    const meta = INTELLIGENCE_DIMENSIONS.find((d) => d.key === key)!;
    return { key, label: meta.label, value: profile.scores[key], color: meta.color };
  });

  return (
    <>
      <Seo
        title={title}
        description={description}
        path={pagePath}
        bodyClass="page-breed-detail"
        pageJsonLd={pageJsonLd}
      />
      <SiteHeader pageTitle={profile.breed} />

      <section className="page-hero">
        <div className="page-hero-inner breed-detail-hero-grid">
          <div className="breed-detail-hero-copy">
            <p className="section-label">
              <Link to="/intelligence">Breed analysis</Link>
              {' · '}
              {profile.sizeClass} breed
              {profile.hypoallergenic ? ' · ✨ Hypoallergenic coat' : ''} ·{' '}
              <span className="intelligence-provenance-badge">
                {profile.provenance.iq === 'coren-based' ? 'Coren-based IQ' : 'Expert estimate'}
              </span>
            </p>
            <h1>
              <BreedTitleWithAliases breedName={profile.breed} />
            </h1>
            <div className="breed-detail-coat-row">
              <CoatColorSwatches colors={profile.coatColors} note={profile.coatColorNote} />
              <span className="breed-detail-coat-note">{profile.coatColorNote}</span>
            </div>
            <p className="page-hero-lead">
              Temperament estimates, instinct composition, training currency, and household/field
              risk watchouts. Useful for comparison — not a fixed label for any individual dog.
            </p>
            <div className="intelligence-breed-headline-grid">
              {headlineDims.map((item) => (
                <div key={item.key} className="intelligence-breed-headline-stat">
                  <span className="intelligence-breed-headline-label">{item.label}</span>
                  <strong style={{ color: item.color }}>{item.value.toFixed(1)}/10</strong>
                </div>
              ))}
              <div className="intelligence-breed-headline-stat" title={profile.priceNzd.note}>
                <span className="intelligence-breed-headline-label">Est. NZD</span>
                <strong style={{ color: 'var(--forest)' }}>{formatNzdCompact(profile.priceNzd)}</strong>
              </div>
              <div className="intelligence-breed-headline-stat">
                <span className="intelligence-breed-headline-label">Daily exercise</span>
                <strong style={{ color: 'var(--forest)', fontSize: '0.92rem' }}>
                  {
                    getExercisePrescription(
                      profile.scores.workload,
                      profile.instinctScores.retrieve,
                      profile.instinctScores.chase
                    ).headline
                  }
                </strong>
              </div>
            </div>
            <div className="contact-cta-row page-hero-cta">
              <Link
                to={`/book?breed=${encodeURIComponent(profile.breed)}`}
                className="btn btn-primary"
              >
                Book training / prep
              </Link>
              <Link to="/intelligence" className="btn btn-secondary">
                Compare in full table
              </Link>
              <Link to="/exam" className="btn btn-secondary">
                Take owner exam
              </Link>
            </div>
          </div>
          <div className="breed-detail-hero-media">
            <BreedPhoto
              slug={profile.slug}
              breed={profile.breed}
              sizeClass={profile.sizeClass}
              className="breed-detail-hero-photo"
              showCredit
              priority
            />
          </div>
        </div>
      </section>

      <main className="section-inner" style={{ paddingBlock: '2rem 3.5rem' }}>
        <BreedDetailCardGrid breedName={profile.breed} breedKeys={profile.breedKeys} />
      </main>

      <SiteFooter />
    </>
  );
}

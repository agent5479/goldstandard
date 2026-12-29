import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Seo from '../../components/Seo';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import SectionIcon from '../../components/SectionIcon';
import { buildSoftwareToolJsonLd } from '../../data/siteConfig';
import {
  dogPersonalityProfiles,
  findPersonalityProfileBySlug,
} from '../../data/dogPersonalityCatalog';
import {
  DEFAULT_PERSONALITY_STATE,
  parsePersonalityHandoff,
  type PersonalityWalkthroughState,
} from '../../data/dogPersonalityFilterEngine';
import PersonalityWalkthroughView from './PersonalityWalkthroughView';
import PersonalityExploreTable from './PersonalityExploreTable';
import SpiritChartModal from './SpiritChartModal';

export default function DogPersonalityPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [walkthroughState, setWalkthroughState] =
    useState<PersonalityWalkthroughState>(DEFAULT_PERSONALITY_STATE);
  const [pinnedSlugs, setPinnedSlugs] = useState<string[]>(
    () => parsePersonalityHandoff(searchParams).pinnedSlugs
  );

  const togglePin = (slug: string) => {
    setPinnedSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((x) => x !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  };
  const clearPins = () => setPinnedSlugs([]);

  const viewParam = searchParams.get('view');
  const readingSlug = searchParams.get('breed');
  const readingProfile =
    viewParam === 'reading' && readingSlug
      ? findPersonalityProfileBySlug(readingSlug)
      : undefined;
  const showTable =
    viewParam === 'table' ||
    searchParams.has('walkthrough') ||
    (searchParams.has('pin') && viewParam !== 'reading');

  const totalCount = dogPersonalityProfiles.length;

  const seoNode = (
    <Seo
      title="Which Dog Are You? | Interactive Personality Studio"
      description={`Explore all ${totalCount} dog breeds and NZ/designer mixes with live histogram sliders, human-mirror bar charts, Spirit Chart readings, and Spirit Mongrel mix blending.`}
      keywords="which dog am I, dog personality quiz, dog spirit breed, dog temperament interactive chart, mixed breed personality NZ"
      path="/dog-personality"
      bodyClass="page-dog-personality"
      iconSet="personality"
      pageJsonLd={buildSoftwareToolJsonLd({
        path: '/dog-personality',
        title: 'Which Dog Are You? | Interactive Personality Studio',
        description: `Compare ${totalCount} dog breeds and mixes through live histogram range sliders, human-mirror trait charts, and personalized Spirit Chart readings.`,
        applicationName: 'Gold Standard Dog Personality Studio',
      })}
    />
  );

  if (readingProfile) {
    return (
      <>
        {seoNode}
        <SiteHeader pageTitle="Spirit Chart" />
        <main className="section-inner">
          <div className="wt-top-bar" style={{ marginTop: '1rem' }}>
            <Link to="/dog-personality" className="wt-back-link">
              ← Back to interactive sliders
            </Link>
            <Link to="/dog-personality?view=table" className="wt-back-link">
              Explore all {totalCount} breeds →
            </Link>
          </div>
          <SpiritChartModal
            profile={readingProfile}
            asPage
            onClose={() => setSearchParams({}, { replace: true })}
            isPinned={pinnedSlugs.includes(readingProfile.slug)}
            onTogglePin={togglePin}
            pinDisabled={!pinnedSlugs.includes(readingProfile.slug) && pinnedSlugs.length >= 4}
          />
        </main>
        <SiteFooter />
      </>
    );
  }

  if (!showTable) {
    return (
      <>
        {seoNode}
        <PersonalityWalkthroughView
          state={walkthroughState}
          onStateChange={setWalkthroughState}
          pinnedSlugs={pinnedSlugs}
          onTogglePin={togglePin}
          onClearPins={clearPins}
        />
      </>
    );
  }

  return (
    <>
      {seoNode}
      <SiteHeader pageTitle="Dog personality table" />
      <section className="intelligence-section intelligence-section--top">
        <div className="section-inner">
          <div className="intelligence-compact-header">
            <div className="page-title-row">
              <SectionIcon set="personality" size="lg" className="page-title-icon" />
              <h1>Which dog are you?</h1>
            </div>
            <p className="intelligence-compact-lead">
              Compare all {totalCount} purebreds and NZ/designer mixes through a human-mirror lens —
              click any breed for its Spirit Chart, or pin 2–4 breeds for a Spirit Mongrel Mix.{' '}
              <Link to="/dog-personality" style={{ fontWeight: 700 }}>
                ← Back to interactive sliders
              </Link>
            </p>
          </div>
          <PersonalityExploreTable
            walkthroughState={walkthroughState}
            pinnedSlugs={pinnedSlugs}
            onTogglePin={togglePin}
            onClearPins={clearPins}
          />
        </div>
      </section>
      <section className="about-section about-section--soft">
        <div className="section-inner philosophy-text">
          <p className="section-label">For real-world dog matching</p>
          <h2>Choosing the right dog is only the beginning.</h2>
          <p>
            This studio is a playful mirror — for household-fit analysis, try{' '}
            <Link to="/intelligence">Breed Analysis</Link>
            {' · '}
            <Link to="/">Dog training in Golden Bay</Link>
          </p>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}

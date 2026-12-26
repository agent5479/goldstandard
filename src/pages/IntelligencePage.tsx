import { Link, useSearchParams } from 'react-router-dom';
import { guideHref } from '@shared/guideHref';
import Seo from '../components/Seo';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import BreedIntelligenceTable from './intelligence/BreedIntelligenceTable';
import { BreedDetailTipProvider } from './intelligence/BreedDetailTipRail';
import SectionIcon from '../components/SectionIcon';
import { dogIntelligenceProfiles } from '../data/dogIntelligence';
import { buildSoftwareToolJsonLd } from '../data/siteConfig';
import BreedWalkthroughPage from './BreedWalkthroughPage';

export default function IntelligencePage() {
  const [searchParams] = useSearchParams();
  const showTable =
    searchParams.get('view') === 'table' ||
    searchParams.has('walkthrough') ||
    searchParams.has('pin');

  if (!showTable) {
    return <BreedWalkthroughPage />;
  }

  const breedCount = dogIntelligenceProfiles.length;
  return (
    <>
      <Seo
        title="Dog Breed Analysis: IQ, Social Friction & Workload | Gold Standard"
        description={`Compare ${breedCount} dog breeds across 14 dimensions — IQ, instinct intensity, dog & human social friction, neuroticism patterns, daily workload, agility & coordination, line splits, and mix explorer.`}
        keywords="dog breed analysis, dog breed intelligence, dog social friction, dog daily workload maintenance, Stanley Coren dog IQ, English vs American Labrador, Show vs Field Golden Retriever, French vs American Brittany, mixed breed temperament NZ"
        path="/intelligence"
        bodyClass="page-intelligence"
        iconSet="breedanalysis"
        pageJsonLd={buildSoftwareToolJsonLd({
          path: '/intelligence',
          title: 'Dog Breed Analysis: IQ, Social Friction & Workload | Gold Standard',
          description:
            `Compare ${breedCount} dog breeds across 14 dimensions — IQ, instinct intensity, dog & human social friction, neuroticism patterns, daily workload, agility & coordination, line splits, and probabilistic mix explorer.`,
          applicationName: 'Gold Standard Breed Analysis',
        })}
      />
      <SiteHeader pageTitle="Breed analysis" />

      <BreedDetailTipProvider>
      <section className="intelligence-section intelligence-section--top" id="breed-rankings">
        <div className="section-inner">
          <div className="intelligence-compact-header">
            <div className="page-title-row">
              <SectionIcon set="breedanalysis" size="lg" className="page-title-icon" />
              <h1>Breed analysis</h1>
            </div>
            <p className="intelligence-compact-lead">
              Compare {breedCount} purebred traits on a 1–10 scale — filter, exclude, rank, and pin 2–4 breeds to compare or forecast a mongrel mix.{' '}
              <Link to="/intelligence" style={{ fontWeight: 700 }}>
                ← Back to guided walkthrough
              </Link>
            </p>
          </div>
          <BreedIntelligenceTable />
          <details className="intelligence-methodology-details">
            <summary>How scores work</summary>
            <div className="intelligence-methodology-body">
              <p className="intelligence-table-methodology">
                Overall IQ for the top tier draws on Stanley Coren&apos;s obedience/working rankings.
                Cognitive sub-scores, behavioural columns, line splits, and non-Coren placements are
                expert-informed estimates — useful for comparison, not fixed labels for any individual dog.
                Expected NZD purchase ranges reflect New Zealand market conditions where price largely depends
                on Dogs NZ paper status (clean, low-inbreeding lines) and genetic clearances across NZ&apos;s
                small breeding pools.
              </p>
            </div>
          </details>
        </div>
      </section>
      </BreedDetailTipProvider>

      <section className="intelligence-section">
        <div className="section-inner">
          <div className="callout">
            <strong>What next?</strong>
            <p>
              Choosing a dog is only the beginning — training establishes the relationship. Explore the{' '}
              <Link to={guideHref('breed-temperament')}>Client Reference Guide</Link>, take the{' '}
              <Link to="/exam">Owner Exam</Link>, or <Link to="/book">book a session</Link>.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

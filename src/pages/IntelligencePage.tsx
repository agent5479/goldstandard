import { Link } from 'react-router-dom';
import { guideHref } from '@shared/guideHref';
import Seo from '../components/Seo';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import BreedIntelligenceTable from './intelligence/BreedIntelligenceTable';
import FitFinderPanel from './intelligence/FitFinderPanel';
import { BreedDetailTipProvider } from './intelligence/BreedDetailTipRail';
import InstinctTrainingLeverageTable from './intelligence/InstinctTrainingLeverageTable';
import MixIntelligenceExplorer from './intelligence/MixIntelligenceExplorer';
import SectionIcon from '../components/SectionIcon';
import { dogIntelligenceProfiles } from '../data/dogIntelligence';
import { buildSoftwareToolJsonLd } from '../data/siteConfig';

export default function IntelligencePage() {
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
              Compare {breedCount} purebred traits on a 1–10 scale — start with the fit-finder or explore the full table below.
            </p>
          </div>
          <FitFinderPanel
            onJumpToTable={() => {
              document.getElementById('breed-table-start')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <div id="breed-table-start" />
          <BreedIntelligenceTable />
          <p className="intelligence-table-methodology">
            Overall IQ draws on Stanley Coren&apos;s obedience/working intelligence rankings for the top tier.
            Cognitive sub-scores are expert-informed estimates; dominance, protectiveness, and neuroticism are
            breed-type estimates from temperament data — useful for comparison, not fixed labels for any dog.
            Open a breed row for detail cards including stress patterns, common sensitivities, and puppy-phase
            notes. Breeds outside Coren&apos;s obedience evaluation are placed using known tendencies and relationships
            to ranked breeds in the same category.
          </p>
        </div>
      </section>

      <section className="intelligence-section intelligence-section--alt" id="instinct-training-leverage">
        <div className="section-inner">
          <p className="section-label">Training tools</p>
          <h2>Instinct training leverage</h2>
          <p>
            Open a breed in the table above to see methods matched to its Inst column bar — weighted by drive
            share. Functional substitution: offer a legitimate job through the drive the dog already carries
            before denying access or correcting fixation.
          </p>
          <InstinctTrainingLeverageTable />
        </div>
      </section>
      </BreedDetailTipProvider>

      <section className="intelligence-section" id="mix-explorer">
        <div className="section-inner">
          <p className="section-label">Crosses &amp; mixes</p>
          <h2>Mix intelligence explorer</h2>
          <p>
            Assign fractional parent contributions — half of one breed, a quarter of another — to see likely
            intelligence ranges and temperament notes. Outcomes are probabilistic; real mixes routinely surprise
            their owners.
          </p>
          <MixIntelligenceExplorer />
        </div>
      </section>

      <section className="intelligence-section">
        <div className="section-inner">
          <div className="callout">
            <strong>Training context</strong>
            <p>
              Intelligence rankings describe learning aptitude — not trainability in your home, and not
              temperament. Choosing the right dog is only the beginning; training establishes the
              relationship. For how breed type shapes correction delivery and reward currency, see the{' '}
              <Link to={guideHref('breed-temperament')}>Client Reference Guide</Link>, take the{' '}
              <Link to="/exam">owner exam</Link>, or{' '}
              <Link to="/puppy-training">book puppy training</Link> /{' '}
              <Link to="/">start with dog training in Golden Bay</Link>.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

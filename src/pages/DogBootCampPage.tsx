import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import {
  SITE_ADDRESS_REGION,
  SITE_LOCALITY,
  SITE_NAME,
  SITE_PHONE,
  SITE_PHONE_DISPLAY,
  SITE_SERVICE_AREAS,
  SITE_URL,
  siteUrl,
} from '../data/siteConfig';

const PAGE_PATH = '/dog-boot-camp';
const PAGE_TITLE = 'Holiday Dog Care & Day Stay Golden Bay & Takaka | Gold Standard';
const PAGE_DESCRIPTION =
  'Holiday dog care, structured day stay, and dog boot camp in Takaka & Golden Bay. Safe socialisation and training while you explore—day-only, no overnight kennels.';
const PAGE_KEYWORDS =
  'holiday dog care Golden Bay, holiday dog care Takaka, dog day stay Golden Bay, dog day stay Takaka, dog daycare Takaka, dog minding Golden Bay, dog boot camp Golden Bay, dog daycare Pohara, structured dog socialisation Golden Bay, dog training holiday Tasman, Warwick Marshall';

const SCENARIOS = [
  {
    title: 'Abel Tasman, kayaking & day trips',
    body: 'Dogs aren’t permitted in Abel Tasman National Park or on most water taxis. Drop your dog off in Takaka in the morning and enjoy a full day out knowing they are calm, supervised, and actively learning.',
  },
  {
    title: 'Dining, beaches & local exploring',
    body: 'Whether you’re visiting Pohara, Tata Beach, or Takaka cafes, a structured day stay gives your dog exercise, mental work, and rest so they settle peacefully back at your bach or accommodation that evening.',
  },
  {
    title: 'Holiday Day Boot Camp (multi-day)',
    body: 'Staying in Golden Bay for a week or two? Keep your dog with you each night and bring them in for consecutive training days—building reliable recall, loose-leash walking, and calm neutrality.',
  },
];

const COMPARISON_ROWS = [
  {
    aspect: 'Environment',
    typical: 'Noisy concrete runs, chain-link pens, or crowded indoor rooms that spike cortisol.',
    goldStandard:
      'Quiet rural-home setting in Takaka / Rangihaeata with structured rest blocks and calm leadership.',
  },
  {
    aspect: 'Socialisation',
    typical: 'Unfiltered group free-for-all where pushy dogs practice bullying and sensitive dogs shut down.',
    goldStandard:
      'Curated, supervised socialisation with balanced dogs—teaching calm coexistence first, then safe play where appropriate.',
  },
  {
    aspect: 'Daily structure',
    typical: 'Basic supervision with little or no behavioural coaching.',
    goldStandard:
      'Targeted obedience reps, threshold manners, decompression walks, and enrichment (including frozen Kongs).',
  },
  {
    aspect: 'Health & diet checks',
    typical: 'Generic routines with minimal individual observation.',
    goldStandard:
      'Your dog’s own diet respected, daily stool/health checks for stress or food sensitivity, and calm recovery.',
  },
  {
    aspect: 'Pickup & handover',
    typical: 'You collect an over-aroused, hoarse dog.',
    goldStandard:
      'You collect a settled dog—plus a concise handover on cues and boundaries so the progress holds.',
  },
];

const DAY_PACKAGES = [
  {
    name: 'Structured Day Stay',
    tag: 'Single or occasional days',
    summary:
      'Calm, small-capacity daytime care in Takaka while you enjoy Golden Bay. Ideal for well-mannered dogs needing safe exercise, rest, and healthy company.',
    points: [
      'Morning drop-off & late-afternoon pickup in Takaka',
      'Structured pack walk or rural decompression + enforced rest blocks',
      'Supervised socialisation with balanced dogs (or solo calm time if preferred)',
      'Light obedience polish around doors, gates, and calm settling',
    ],
  },
  {
    name: 'Day Boot Camp (Single Intensive)',
    tag: 'Care + targeted training',
    summary:
      'A full day structured around a specific priority—leash pulling, recall foundations, guest manners, or calm focus around distractions.',
    points: [
      'Everything in Structured Day Stay, plus 1-on-1 training blocks',
      'Focused work on your top 1–2 behavioural goals',
      'End-of-day owner handover (15–20 min) so you can maintain the standard',
      'Clear written/verbal follow-up notes for the rest of your trip',
    ],
  },
  {
    name: 'Multi-Day Holiday Day Camp',
    tag: '3–10 consecutive days (day-only)',
    summary:
      'For holidaymakers staying locally who want genuine behavioural momentum without overnight boarding. Your dog sleeps with you each night and trains with us by day.',
    points: [
      'Agreed training brief on day one (recall, heel, impulse control, neutrality)',
      'Progressive real-world exposure across Golden Bay environments',
      'Daily progress updates & mid-stay adjustments',
      'Full owner handover coaching on your final day',
    ],
  },
];

const FAQS = [
  {
    question: 'Do you offer overnight boarding or homestays?',
    answer:
      'No—we currently operate strictly as a daytime offering (Structured Day Stay and Day Boot Camp) because we do not have overnight boarding facilities. Your dog stays with you at your bach, lodge, or holiday accommodation each evening and spends the day with us.',
  },
  {
    question: 'Can I book a single Day Stay while we hike or kayak Abel Tasman?',
    answer:
      'Yes. Single-day bookings are popular for Abel Tasman day trips, Farewell Spit tours, or restaurant outings. Drop off in Takaka in the morning and pick up a exercised, settled dog in the afternoon.',
  },
  {
    question: 'How is this different from standard doggy daycare?',
    answer:
      'Standard daycare is often an unstructured group free-for-all that rewards high arousal. We cap numbers strictly, assess every dog individually, prioritise calm neutrality over frantic play, and weave real obedience and rest into the day.',
  },
  {
    question: 'My dog pulls on the leash or is selective with other dogs—can they still attend?',
    answer:
      'Yes. Reactive, shy, or pushy dogs are never thrown into a pack. They work on structured solo sessions and calm parallel exposure at a safe distance so they build confidence without conflict.',
  },
  {
    question: 'What should we bring for a Day Stay or Day Boot Camp?',
    answer:
      'Bring your dog’s flat collar and a standard fixed leash (no retractable leads), any midday meal or preferred treats if applicable, up-to-date vaccination details, and any notes on diet sensitivities or medications.',
  },
  {
    question: 'How far in advance should holiday visitors book?',
    answer:
      'Summer holidays, Easter, and long weekends book out quickly because spaces are intentionally capped for quality. Get in touch as soon as your Golden Bay dates are confirmed.',
  },
];

function buildBootCampJsonLd(): Record<string, unknown> {
  const url = siteUrl(PAGE_PATH);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        inLanguage: 'en-NZ',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${url}#service` },
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: 'Golden Bay & Takaka Holiday Dog Care, Day Stay & Boot Camp',
        serviceType: 'Holiday Dog Care, Dog Day Stay, Structured Socialisation & Day Boot Camp',
        description: PAGE_DESCRIPTION,
        url,
        provider: { '@id': `${SITE_URL}/#business` },
        areaServed: SITE_SERVICE_AREAS.map((name) => ({
          '@type': 'Place',
          name,
        })),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Day Stay & Day Boot Camp Programmes',
          itemListElement: DAY_PACKAGES.map((pkg) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: pkg.name,
              description: pkg.summary,
            },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: siteUrl('/services') },
          { '@type': 'ListItem', position: 3, name: 'Dog Boot Camp & Day Stay', item: url },
        ],
      },
    ],
  };
}

export default function DogBootCampPage() {
  return (
    <>
      <Seo
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        keywords={PAGE_KEYWORDS}
        path={PAGE_PATH}
        bodyClass="page-service-detail page-dog-boot-camp"
        pageJsonLd={buildBootCampJsonLd()}
      />
      <SiteHeader pageTitle="Holiday Day Stay" />

      <section className="page-hero">
        <div className="page-hero-inner">
          <p className="section-label">
            <Link to="/services">Services</Link>
            {' · '}
            {SITE_ADDRESS_REGION} Day Programme
          </p>
          <h1>Holiday Dog Care, Structured Day Stay &amp; Boot Camp in Golden Bay &amp; Takaka.</h1>
          <p className="page-hero-lead">
            Visiting {SITE_ADDRESS_REGION}, Pohara, or Abel Tasman with your dog? Give them a calm, structured
            day stay with healthy socialisation and real training in {SITE_LOCALITY}—while you enjoy your holiday
            guilt-free. <strong>Day-only programme</strong> (no overnight kennels; your dog returns to you each evening).
          </p>
          <div className="contact-cta-row page-hero-cta">
            <Link to="/book" className="btn btn-primary">Reserve Holiday Dates</Link>
            <Link to="/contact" className="btn btn-secondary">Enquire About Your Dog</Link>
          </div>
        </div>
      </section>

      <main>
        <section className="about-section about-section--soft">
          <div className="section-inner philosophy-text">
            <p className="section-label">Built for Golden Bay visitors</p>
            <h2>Enjoy your trip while your dog gets a structured reset.</h2>
            <div className="two-col">
              {SCENARIOS.map((item) => (
                <div key={item.title} className="col-card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="about-section">
          <div className="section-inner philosophy-text">
            <p className="section-label">Why not a standard daycare or kennel</p>
            <h2>Calm leadership, not a noisy free-for-all.</h2>
            <p>
              High-arousal daycares teach dogs to rehearse barking, gate-rushing, and pushy play. Our{' '}
              {SITE_LOCALITY} day programme keeps numbers small so every dog is coached toward calm neutrality,
              structured rest, and reliable manners.
            </p>
            <table className="pillars-table" aria-label="Comparison between typical daycare and Gold Standard Day Boot Camp">
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">Typical daycare / kennel</th>
                  <th scope="col">{SITE_NAME} Day Programme</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.aspect}>
                    <td><strong>{row.aspect}</strong></td>
                    <td>{row.typical}</td>
                    <td>{row.goldStandard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="about-section about-section--soft">
          <div className="section-inner philosophy-text">
            <p className="section-label">Day-only options</p>
            <h2>Choose the day stay that fits your itinerary.</h2>
            <p>
              All programmes run during the day from our {SITE_LOCALITY} base (minutes from Pohara and Tata Beach),
              with no overnight facilities—so your dog sleeps with you at your accommodation each night.
            </p>
            <div className="two-col">
              {DAY_PACKAGES.map((pkg) => (
                <div key={pkg.name} className="col-card">
                  <p className="section-label">{pkg.tag}</p>
                  <h3>{pkg.name}</h3>
                  <p>{pkg.summary}</p>
                  <ul className="checklist">
                    {pkg.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="about-section">
          <div className="section-inner philosophy-text">
            <p className="section-label">Safety &amp; socialisation standards</p>
            <h2>Healthy socialisation—never forced.</h2>
            <ul className="checklist">
              <li>
                <strong>Individual arrival assessment:</strong> every dog is read for temperament, arousal threshold,
                and social comfort before meeting another dog.
              </li>
              <li>
                <strong>Neutrality before play:</strong> healthy socialisation starts with calm coexistence, not
                frantic wrestling. Supervised play is curated only where body language is loose and mutual.
              </li>
              <li>
                <strong>Safe space for selective or reactive dogs:</strong> dogs that struggle with other dogs work on
                structured solo training and calm parallel exposure—never thrown into a pack.
              </li>
              <li>
                <strong>Daily health &amp; digestion monitoring:</strong> we keep your dog’s normal diet and monitor
                energy and stool consistency throughout the day.
              </li>
            </ul>
            <p>
              Want to understand our training philosophy before you book? Read{' '}
              <Link to="/about">about Warwick Marshall</Link>, explore the{' '}
              <Link to="/guide">Client Reference Guide</Link>, or see our{' '}
              <Link to="/areas/golden-bay">Golden Bay service area</Link>.
            </p>
          </div>
        </section>

        <section className="about-section about-section--soft" aria-labelledby="bootcamp-faq-heading">
          <div className="section-inner philosophy-text">
            <p className="section-label">Questions</p>
            <h2 id="bootcamp-faq-heading">Day Stay &amp; Boot Camp FAQ</h2>
            <ul className="checklist">
              {FAQS.map((item) => (
                <li key={item.question}>
                  <strong>{item.question}</strong>
                  <p>{item.answer}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="about-section">
          <div className="section-inner philosophy-text">
            <div className="callout">
              <strong>Book your dog’s Golden Bay day stay before dates fill</strong>
              <p>
                Spaces are intentionally capped so every dog gets personal coaching and calm supervision. Tell us
                your travel dates, your dog’s breed/age, and what you’d like them to practise.
              </p>
            </div>
            <div className="contact-cta-row">
              <Link to="/book" className="btn btn-primary">Reserve Holiday Dates</Link>
              <a href={`tel:${SITE_PHONE}`} className="btn btn-secondary">
                Call {SITE_PHONE_DISPLAY}
              </a>
              <Link to="/contact" className="btn btn-secondary">Send an enquiry</Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

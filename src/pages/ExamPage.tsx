import { useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import TrackChooser from './exam/TrackChooser';
import BreedPicker from './exam/BreedPicker';
import MixPicker from './exam/MixPicker';
import type { MixSelection } from './exam/MixPicker';
import DogProfileStep from './exam/DogProfileStep';
import Quiz from './exam/Quiz';
import Results from './exam/Results';
import { buildOwnerExam, buildTrainerExam } from './exam/engine';
import type { Answer, PreparedQuestion } from './exam/engine';
import { breedCategories } from '../data/breeds';
import type { BreedCategory } from '../data/breeds';
import type { ExamDogProfile } from '../data/examDemographics';
import { formatExamProfileLabel } from '../data/examDemographics';
import { normalizeMixSelection, formatMixTitle, resolveCrossParentNamesFromBreed } from '../utils/dogBreedLabel';
import SectionIcon from '../components/SectionIcon';
import FocusToolShell from '../components/FocusToolShell';
import { buildSoftwareToolJsonLd } from '../data/siteConfig';

interface OwnerExamPending {
  categories: BreedCategory[];
  breedName: string | null;
  breedLabel: string;
  personalityBreedName?: string | null;
}

type ExamState =
  | { step: 'start' }
  | { step: 'breed' }
  | { step: 'mix'; initialParentNames?: { parentA: string; parentB: string } }
  | { step: 'profile'; pending: OwnerExamPending }
  | { step: 'quiz'; track: 'owner' | 'trainer'; breedName: string | null; contextLabel: string; questions: PreparedQuestion[] }
  | { step: 'results'; track: 'owner' | 'trainer'; breedName: string | null; answers: Answer[] };

export default function ExamPage() {
  const [state, setState] = useState<ExamState>({ step: 'start' });
  const [mixInitialParents, setMixInitialParents] = useState<
    { parentA: string; parentB: string } | undefined
  >();

  const toStep = (next: ExamState) => {
    setState(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToProfile = (pending: OwnerExamPending) => {
    toStep({ step: 'profile', pending });
  };

  const startOwnerExam = (category: BreedCategory, breedName: string | null) => {
    if (breedName) {
      const crossParents = resolveCrossParentNamesFromBreed(breedName);
      if (crossParents) {
        setMixInitialParents({ parentA: crossParents[0], parentB: crossParents[1] });
        toStep({ step: 'mix' });
        return;
      }
    }

    const catLabel = breedCategories[category].label;
    goToProfile({
      categories: [category],
      breedName,
      breedLabel: breedName ? `${breedName} (${catLabel})` : catLabel,
    });
  };

  const startMixExam = (selection: MixSelection) => {
    const mix = normalizeMixSelection(selection);
    const mixName = `${formatMixTitle(mix)} mix`;
    const personalitySide =
      mix.personalitySource === 'a'
        ? mix.parentA.name
        : mix.personalitySource === 'b' && mix.parentB
          ? mix.parentB.name
          : mix.personalitySource === 'c' && mix.parentC
            ? mix.parentC.name
            : breedCategories[mix.personality].label;
    const personalityBreedName =
      mix.personalitySource === 'a'
        ? mix.parentA.name
        : mix.personalitySource === 'b' && mix.parentB
          ? mix.parentB.name
          : mix.personalitySource === 'c' && mix.parentC
            ? mix.parentC.name
            : null;
    goToProfile({
      categories: [mix.personality, mix.working, mix.physical],
      breedName: mixName,
      breedLabel: `${mixName} (personality: ${personalitySide})`,
      personalityBreedName,
    });
  };

  const launchOwnerQuiz = (pending: OwnerExamPending, profile: ExamDogProfile) => {
    const traitBreedName =
      pending.categories.length > 1 && pending.personalityBreedName
        ? pending.personalityBreedName
        : pending.breedName;

    toStep({
      step: 'quiz',
      track: 'owner',
      breedName: pending.breedName,
      contextLabel: `Owner Exam — ${pending.breedLabel} · ${formatExamProfileLabel(profile)}`,
      questions: buildOwnerExam(pending.categories, traitBreedName, profile),
    });
  };

  const startTrainerExam = () => {
    toStep({
      step: 'quiz',
      track: 'trainer',
      breedName: null,
      contextLabel: 'Trainer Exam — full question bank',
      questions: buildTrainerExam(),
    });
  };

  const isActiveQuiz = state.step === 'quiz';

  return (
    <>
      <Seo
        title="Dog Training Knowledge Exam | Owner Education"
        description="Test how to train your dog — owner knowledge exam on corrections, timing, and access. Free from Gold Standard Dog Training, NZ."
        keywords="dog training knowledge exam, how to train your dog, dog owner education, dog behaviour education, Gold Standard exam NZ"
        path="/exam"
        bodyClass="page-exam"
        iconSet="exam"
        pageJsonLd={buildSoftwareToolJsonLd({
          path: '/exam',
          title: 'Dog Training Knowledge Exam | Owner Education',
          description:
            'Test how to train your dog — owner knowledge exam on corrections, timing, and access. Free from Gold Standard Dog Training, NZ.',
          applicationName: 'Gold Standard Dog Training Knowledge Exam',
        })}
      />
      {!isActiveQuiz && <SiteHeader pageTitle="Owner Exam" />}

      {!isActiveQuiz && (
        <section className="page-hero">
          <div className="page-hero-inner">
            <p className="section-label label-with-icon">
              <SectionIcon set="exam" size="sm" />
              Knowledge Exam
            </p>
            <div className="page-title-row">
              <SectionIcon set="exam" size="lg" className="page-title-icon" />
              <h1>Do you know your dog?</h1>
            </div>
            <p>
              Test yourself on the principles behind the Gold Standard method — reading signals, corrections, timing,
              and access training. Owners get a 24-question exam tuned to breed, intact status, sex, and structure
              level; trainers face the full bank. Your results stay on this page — nothing is stored or sent.
            </p>
          </div>
        </section>
      )}

      {state.step === 'quiz' ? (
        <FocusToolShell
          secondaryLink={{ to: '/guide', label: 'Client Guide' }}
          rightSlot={
            <button
              type="button"
              className="intelligence-clear-btn"
              onClick={() => toStep({ step: 'start' })}
            >
              Exit exam
            </button>
          }
        >
          <Quiz
            key={state.contextLabel + state.questions.length}
            contextLabel={state.contextLabel}
            questions={state.questions}
            onFinish={(answers) =>
              toStep({ step: 'results', track: state.track, breedName: state.breedName, answers })
            }
            onQuit={() => toStep({ step: 'start' })}
          />
        </FocusToolShell>
      ) : (
        <main className="exam-main">
        {state.step === 'start' && (
          <TrackChooser
            onOwner={() => toStep({ step: 'breed' })}
            onTrainer={startTrainerExam}
          />
        )}

        {state.step === 'breed' && (
          <BreedPicker
            onSelect={startOwnerExam}
            onMixed={() => {
              setMixInitialParents(undefined);
              toStep({ step: 'mix' });
            }}
            onBack={() => toStep({ step: 'start' })}
          />
        )}

        {state.step === 'mix' && (
          <MixPicker
            initialParentNames={mixInitialParents}
            onSelect={startMixExam}
            onBack={() => toStep({ step: 'breed' })}
          />
        )}

        {state.step === 'profile' && (
          <DogProfileStep
            breedLabel={state.pending.breedLabel}
            onContinue={(profile) => launchOwnerQuiz(state.pending, profile)}
            onBack={() =>
              toStep(state.pending.breedName?.includes(' mix') ? { step: 'mix' } : { step: 'breed' })
            }
          />
        )}

        {state.step === 'results' && (
          <Results
            track={state.track}
            breedName={state.breedName}
            answers={state.answers}
            onRetake={() => toStep({ step: 'start' })}
          />
        )}
      </main>
      )}

      {!isActiveQuiz && (
        <section className="about-section about-section--soft">
          <div className="section-inner philosophy-text">
            <p className="section-label">Put it into practice</p>
            <h2>Owner education becomes results with coaching.</h2>
            <p>
              Learn to train your dog with{' '}
              <Link to="/owner-coaching">owner coaching</Link>, or{' '}
              <Link to="/book">book a private session</Link> in Golden Bay.
            </p>
          </div>
        </section>
      )}

      {!isActiveQuiz && <SiteFooter />}
    </>
  );
}

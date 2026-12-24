import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ScrollToAnchor from './components/ScrollToAnchor';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import BookPage from './pages/BookPage';
import GuidePage from './pages/GuidePage';
import GuideModulePage from './pages/GuideModulePage';
import ExamPage from './pages/ExamPage';
import IntelligencePage from './pages/IntelligencePage';
import DogPersonalityPage from './pages/dog-personality/DogPersonalityPage';
import BreedFinderPage from './pages/breed-finder/BreedFinderPage';
import DogSelectorPage from './pages/DogSelectorPage';
import EquipmentPage from './pages/EquipmentPage';
import ServiceHubPage from './pages/ServiceHubPage';
import ServiceDetailPage, { LegacyServiceMovedPage } from './pages/ServiceDetailPage';
import AreaHubPage from './pages/AreaHubPage';
import AreaDetailPage from './pages/AreaDetailPage';
import ProblemFinderPage from './pages/ProblemFinderPage';
import DogBootCampPage from './pages/DogBootCampPage';
import BreedDetailPage from './pages/BreedDetailPage';
import BreedWalkthroughPage from './pages/BreedWalkthroughPage';
import NotFoundPage from './pages/NotFoundPage';

/** Redirect legacy .html URLs to their SPA routes, preserving the hash. */
function LegacyRedirect({ to }: { to: string }) {
  const { hash } = useLocation();
  return <Navigate to={`${to}${hash}`} replace />;
}

export default function App() {
  return (
    <>
      <ScrollToAnchor />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book" element={<BookPage />} />
        <Route path="/start" element={<Navigate to="/book" replace />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="/guide/:moduleId" element={<GuideModulePage />} />
        <Route path="/exam" element={<ExamPage />} />
        <Route path="/intelligence" element={<IntelligencePage />} />
        <Route path="/breed-walkthrough" element={<BreedWalkthroughPage />} />
        <Route path="/breeds/:slug" element={<BreedDetailPage />} />
        <Route path="/dog-personality" element={<DogPersonalityPage />} />
        <Route path="/breed-finder" element={<BreedFinderPage />} />
        <Route path="/dog-selector" element={<DogSelectorPage />} />
        <Route path="/equipment" element={<EquipmentPage />} />
        <Route path="/problem-finder" element={<ProblemFinderPage />} />
        <Route path="/services" element={<ServiceHubPage />} />
        <Route path="/services/:slug" element={<LegacyServiceMovedPage />} />

        <Route path="/obedience-training" element={<ServiceDetailPage slug="obedience-training" />} />
        <Route path="/puppy-training" element={<ServiceDetailPage slug="puppy-training" />} />
        <Route path="/leash-training" element={<ServiceDetailPage slug="leash-training" />} />
        <Route path="/recall-training" element={<ServiceDetailPage slug="recall-training" />} />
        <Route path="/dog-behaviour" element={<ServiceDetailPage slug="dog-behaviour" />} />
        <Route path="/reactive-dog" element={<ServiceDetailPage slug="reactive-dog" />} />
        <Route path="/difficult-dogs" element={<ServiceDetailPage slug="difficult-dogs" />} />
        <Route path="/owner-coaching" element={<ServiceDetailPage slug="owner-coaching" />} />
        <Route path="/dog-boot-camp" element={<DogBootCampPage />} />

        <Route path="/areas" element={<AreaHubPage />} />
        <Route path="/areas/:slug" element={<AreaDetailPage />} />

        <Route path="/index.html" element={<LegacyRedirect to="/" />} />
        <Route path="/about.html" element={<LegacyRedirect to="/about" />} />
        <Route path="/contact.html" element={<LegacyRedirect to="/contact" />} />
        <Route path="/book.html" element={<LegacyRedirect to="/book" />} />
        <Route path="/guide.html" element={<LegacyRedirect to="/guide" />} />
        <Route path="/exam.html" element={<LegacyRedirect to="/exam" />} />
        <Route path="/intelligence.html" element={<LegacyRedirect to="/intelligence" />} />
        <Route path="/dog-personality.html" element={<LegacyRedirect to="/dog-personality" />} />
        <Route path="/breed-finder.html" element={<LegacyRedirect to="/breed-finder" />} />
        <Route path="/dog-selector.html" element={<LegacyRedirect to="/dog-selector" />} />
        <Route path="/equipment.html" element={<LegacyRedirect to="/equipment" />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

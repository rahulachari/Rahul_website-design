import { useState } from 'react';
import { CASE_STUDIES, type CaseStudy } from './data/studioData';
import { useFlowIn } from './hooks/useFlowIn';
import { FloatingNav } from './components/FloatingNav';
import { HeroCloud } from './components/HeroCloud';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { ApproachBlueSection } from './components/ApproachBlueSection';
import { ServicesRailSection } from './components/ServicesRailSection';
import { FaqAndContactSection } from './components/FaqAndContactSection';
import { HorseFooter } from './components/HorseFooter';
import { CaseStudyModal } from './components/CaseStudyModal';
import { AskDrawer } from './components/AskDrawer';

export function App() {
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [preselectedScope, setPreselectedScope] = useState('Business Websites');

  useFlowIn();

  const jumpToInquiry = (scopeName?: string) => {
    if (scopeName) setPreselectedScope(scopeName);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <FloatingNav
        onOpenAsk={() => setAskOpen(true)}
        onSelectStudy={(study) => setSelectedStudy(study)}
      />

      <main>
        <HeroCloud />
        <CaseStudiesSection onSelectStudy={(study) => setSelectedStudy(study)} />
        <ApproachBlueSection onStartProject={() => jumpToInquiry('Business Websites')} />
        <ServicesRailSection onSelectService={(title) => jumpToInquiry(title)} />
        <FaqAndContactSection preselectedScope={preselectedScope} />
      </main>

      <HorseFooter />

      <CaseStudyModal
        study={selectedStudy}
        onClose={() => setSelectedStudy(null)}
        onBookSimilar={(studyName) => {
          const match = CASE_STUDIES.find((c) => c.name === studyName);
          jumpToInquiry(match ? `Similar to ${match.name}` : 'Business Websites');
        }}
      />

      <AskDrawer
        open={askOpen}
        onClose={() => setAskOpen(false)}
        onJumpToInquiry={(preset) => jumpToInquiry(preset)}
      />
    </>
  );
}

export default App;

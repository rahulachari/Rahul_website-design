import { useEffect, useState } from 'react';
import { useFlowIn } from './hooks/useFlowIn';
import { initOpeningPixelSound, installGlobalButtonSounds } from './utils/soundEngine';
import { FloatingNav } from './components/FloatingNav';
import { HeroCloud } from './components/HeroCloud';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { ApproachBlueSection } from './components/ApproachBlueSection';
import { ServicesRailSection } from './components/ServicesRailSection';
import { FaqAndContactSection } from './components/FaqAndContactSection';
import { HorseFooter } from './components/HorseFooter';
import { AskDrawer } from './components/AskDrawer';

export function App() {
  const [askOpen, setAskOpen] = useState(false);
  const [preselectedScope, setPreselectedScope] = useState('Business Websites');

  useFlowIn();

  useEffect(() => {
    const cleanupButtons = installGlobalButtonSounds();
    const cleanupOpening = initOpeningPixelSound();
    return () => {
      cleanupButtons();
      cleanupOpening();
    };
  }, []);

  const jumpToInquiry = (scopeName?: string) => {
    if (scopeName) setPreselectedScope(scopeName);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <FloatingNav onOpenAsk={() => setAskOpen(true)} />

      <main>
        <HeroCloud />
        <CaseStudiesSection />
        <ApproachBlueSection onStartProject={() => jumpToInquiry('Business Websites')} />
        <ServicesRailSection onSelectService={(title) => jumpToInquiry(title)} />
        <FaqAndContactSection preselectedScope={preselectedScope} />
      </main>

      <HorseFooter />

      <AskDrawer
        open={askOpen}
        onClose={() => setAskOpen(false)}
        onJumpToInquiry={(preset) => jumpToInquiry(preset)}
      />
    </>
  );
}

export default App;

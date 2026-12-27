import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ConceptSection } from './components/ConceptSection';
import { LineupSection } from './components/LineupSection';
import { ExtrasSection } from './components/ExtrasSection';
import { EventTypesSection } from './components/EventTypesSection';
import { StepsSection } from './components/StepsSection';
import { ReviewsSection } from './components/ReviewsSection';
import { FaqSection } from './components/FaqSection';
import { PostcodeChecker } from './components/PostcodeChecker';
import { QuoteSection } from './components/QuoteSection';
import { Footer } from './components/Footer';
import { LegalModal } from './components/LegalModal';
import { InfoPackModal } from './components/InfoPackModal';
import { MobileQuickBar } from './components/MobileQuickBar';
import { useQuoteDraft } from './hooks/useQuoteDraft';
import type { ExtraItem, PackageId } from './data/content';
import type { LegalTab } from './data/legal';

const COC_NOTE =
  'Please include a copy of your $20M Public Liability Certificate of Currency for our venue/school.';

export default function App() {
  const { draft, updateField, toggleSurface, toggleAddon, resetDraft, estimate } = useQuoteDraft();
  const [activeLegal, setActiveLegal] = useState<LegalTab | null>(null);
  const [infoPackOpen, setInfoPackOpen] = useState(false);

  const openLegal = useCallback((tab: LegalTab) => {
    setActiveLegal(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, '', `#${tab}`);
    }
  }, []);

  const closeLegal = useCallback(() => {
    setActiveLegal(null);
    if (window.location.hash === '#terms' || window.location.hash === '#privacy') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === '#terms') setActiveLegal('terms');
      else if (window.location.hash === '#privacy') setActiveLegal('privacy');
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const handleSelectPackage = (pkgId: Exclude<PackageId, 'games-solo'>) => {
    updateField('packageId', pkgId);
  };

  const handleToggleFlex = (id: 'overnight' | 'multi-day' | 'branded') => {
    if (id === 'overnight') toggleAddon('overnight');
    else if (id === 'multi-day') toggleAddon('multiDay');
    else toggleAddon('brandedPlay');
  };

  const handleToggleExtra = (id: ExtraItem['id']) => {
    if (id === 'sudden-death') toggleAddon('suddenDeath');
    else if (id === 'backyard-games') toggleAddon('backyardGames');
    else toggleAddon('indoorFoam');
  };

  const handleRequestCoc = useCallback(() => {
    const existing = draft.notes.trim();
    if (!existing.includes('$20M Public Liability Certificate of Currency')) {
      updateField('notes', existing ? `${existing}\n${COC_NOTE}` : COC_NOTE);
    }
    if (draft.eventType === 'Birthday / Backyard Party') {
      updateField('eventType', 'Corporate / Team Social');
    }
    setInfoPackOpen(false);
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  }, [draft.eventType, draft.notes, updateField]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F4EC] text-[#14221C]">
        <Navbar />
        <main>
          <Hero />
          <ConceptSection />
          <LineupSection
            selectedPackageId={draft.packageId}
            onSelectPackage={handleSelectPackage}
            overnightSelected={draft.overnight}
            multiDaySelected={draft.multiDay}
            brandedSelected={draft.brandedPlay}
            onToggleFlex={handleToggleFlex}
            onQuoteDryHire={() => updateField('serviceLevel', 'dry-hire')}
          />
          <ExtrasSection
            suddenDeath={draft.suddenDeath}
            backyardGames={draft.backyardGames}
            indoorFoam={draft.indoorFoam}
            onToggleExtra={handleToggleExtra}
          />
          <EventTypesSection
            onSelectEventType={(eventType) => updateField('eventType', eventType)}
            onOpenInfoPack={() => setInfoPackOpen(true)}
            onRequestCoc={handleRequestCoc}
          />
          <StepsSection />
          <ReviewsSection />
          <FaqSection />
          <section className="border-t border-[#E5DFD2] bg-[#F7F4EC] pt-14 sm:pt-16">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <PostcodeChecker
                onUsePostcode={(val) => updateField('suburb', val)}
              />
            </div>
          </section>
          <QuoteSection
            draft={draft}
            estimate={estimate}
            onUpdateField={updateField}
            onToggleSurface={toggleSurface}
            onToggleAddon={toggleAddon}
            onReset={resetDraft}
            onOpenLegal={openLegal}
          />
        </main>
        <Footer onOpenLegal={openLegal} />
        <MobileQuickBar />
        <LegalModal
          activeTab={activeLegal}
          onChangeTab={openLegal}
          onClose={closeLegal}
        />
        <InfoPackModal
          open={infoPackOpen}
          onClose={() => setInfoPackOpen(false)}
          onRequestCoc={handleRequestCoc}
        />
      </div>
    </MotionConfig>
  );
}

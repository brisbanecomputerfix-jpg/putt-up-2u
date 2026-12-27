import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ConceptSection } from './components/ConceptSection';
import { LineupSection } from './components/LineupSection';
import { ExtrasSection } from './components/ExtrasSection';
import { EventTypesSection } from './components/EventTypesSection';
import { StepsSection } from './components/StepsSection';
import { FaqSection } from './components/FaqSection';
import { QuoteSection } from './components/QuoteSection';
import { Footer } from './components/Footer';
import { useQuoteDraft } from './hooks/useQuoteDraft';
import type { ExtraItem, PackageId } from './data/content';

export default function App() {
  const { draft, updateField, toggleSurface, toggleAddon, resetDraft, estimate } = useQuoteDraft();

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
          />
          <ExtrasSection
            suddenDeath={draft.suddenDeath}
            backyardGames={draft.backyardGames}
            indoorFoam={draft.indoorFoam}
            onToggleExtra={handleToggleExtra}
          />
          <EventTypesSection
            onSelectEventType={(eventType) => updateField('eventType', eventType)}
          />
          <StepsSection />
          <FaqSection />
          <QuoteSection
            draft={draft}
            estimate={estimate}
            onUpdateField={updateField}
            onToggleSurface={toggleSurface}
            onToggleAddon={toggleAddon}
            onReset={resetDraft}
          />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}

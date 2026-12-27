import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ConceptSection } from './components/ConceptSection';
import { LineupSection } from './components/LineupSection';
import { ExtrasSection } from './components/ExtrasSection';
import { MiniGolfGameSection, type ChampPayload } from './components/MiniGolfGameSection';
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
import { trackEvent } from './lib/analytics';
import { getRegionFromPath, REGION_BY_SLUG, type RegionConfig } from './data/regions';
import type { ExtraItem, PackageId } from './data/content';
import type { LegalTab } from './data/legal';

const DEFAULT_TITLE =
  'PUTT UP 2U — Mobile Mini Golf Hire | Brisbane, Gold Coast & Sunshine Coast';
const COC_NOTE =
  'Please include a copy of your $20M Public Liability Certificate of Currency for our venue/school.';

export default function App() {
  const { draft, updateField, toggleSurface, toggleAddon, resetDraft, estimate } = useQuoteDraft();
  const [activeLegal, setActiveLegal] = useState<LegalTab | null>(null);
  const [infoPackOpen, setInfoPackOpen] = useState(false);
  const [champBadge, setChampBadge] = useState<ChampPayload | null>(null);
  const [activeRegion, setActiveRegion] = useState<RegionConfig | null>(() =>
    typeof window !== 'undefined' ? getRegionFromPath(window.location.pathname) : null
  );

  const navigateRegion = useCallback(
    (slug: string | null) => {
      const next = slug ? REGION_BY_SLUG[slug] ?? null : null;
      setActiveRegion(next);
      const targetPath = next ? next.path : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
      document.title = next ? next.title : DEFAULT_TITLE;
      if (next) {
        updateField('suburb', `${next.samplePostcode} (${next.name})`);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateField]
  );

  useEffect(() => {
    document.title = activeRegion ? activeRegion.title : DEFAULT_TITLE;
    if (activeRegion && !draft.suburb) {
      updateField('suburb', `${activeRegion.samplePostcode} (${activeRegion.name})`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const matched = getRegionFromPath(window.location.pathname);
      setActiveRegion(matched);
      document.title = matched ? matched.title : DEFAULT_TITLE;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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

  const handleOpenInfoPack = useCallback(() => {
    trackEvent('info_pack_opened');
    setInfoPackOpen(true);
  }, []);

  const handleRequestCoc = useCallback(() => {
    trackEvent('coc_requested');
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

  const handleClaimChamp = useCallback(
    (payload: ChampPayload) => {
      setChampBadge(payload);
      const label = payload.holesCount === 9 ? '9-Hole Tour' : '3-Hole Sprint';
      const tag = payload.isChamp
        ? `[Clubhouse Champ: Sank the ${label} in ${payload.totalStrokes} strokes (Par ${payload.par})!]`
        : `[Played the ${label} in ${payload.totalStrokes} strokes (Par ${payload.par})!]`;
      const existing = draft.notes.trim();
      if (!existing.includes('Clubhouse Champ:') && !existing.includes('Played the ')) {
        updateField('notes', existing ? `${existing}\n${tag}` : tag);
      }
      document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
    },
    [draft.notes, updateField]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F4EC] text-[#14221C]">
        <Navbar />
        <main>
          <Hero activeRegion={activeRegion} onSelectRegion={navigateRegion} />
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
          <MiniGolfGameSection onClaimChamp={handleClaimChamp} />
          <EventTypesSection
            onSelectEventType={(eventType) => updateField('eventType', eventType)}
            onOpenInfoPack={handleOpenInfoPack}
            onRequestCoc={handleRequestCoc}
          />
          <StepsSection />
          <ReviewsSection />
          <FaqSection />
          <section className="border-t border-[#E5DFD2] bg-[#F7F4EC] pt-14 sm:pt-16">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <PostcodeChecker
                initialPostcode={activeRegion?.samplePostcode ?? '4000'}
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
            champBadge={champBadge}
          />
        </main>
        <Footer onOpenLegal={openLegal} onSelectRegion={navigateRegion} />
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

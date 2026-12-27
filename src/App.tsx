import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Flag } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { RegionLocalSection } from './components/RegionLocalSection';
import { ConceptSection } from './components/ConceptSection';
import { LineupSection } from './components/LineupSection';
import { ExtrasSection } from './components/ExtrasSection';
import type { ChampPayload } from './components/MiniGolfGameSection';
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

const LazyMiniGolfGameSection = lazy(() =>
  import('./components/MiniGolfGameSection').then((m) => ({
    default: m.MiniGolfGameSection,
  }))
);

const DEFAULT_TITLE =
  'PUTT UP 2U — Mobile Mini Golf Hire | Brisbane, Gold Coast & Sunshine Coast';
const COC_NOTE =
  'Please include a copy of your $20M Public Liability Certificate of Currency for our venue/school.';

function MiniGolfPlaceholder() {
  return (
    <section
      id="play-demo"
      className="fairway-stripes relative overflow-hidden border-t border-[#0E3B2C]/15 bg-[#0E3B2C] py-20 text-[#F7F4EC] sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p className="inline-flex items-center gap-2 font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#E8A838]">
          <Flag className="h-3.5 w-3.5" />
          Interactive Arcade • Full 9-Hole Showcase Tour
        </p>
        <h2 className="mt-3 text-3xl font-extrabold text-[#F7F4EC] sm:text-4xl lg:text-[2.65rem]">
          Sink It on the Page
        </h2>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#F7F4EC]/80 sm:text-base">
          Play our 9-hole pop-up mini golf course right in your browser—complete with moving gates, rotating windmill spinners, brass bumpers, sand traps, water hazards, and portal tunnels.
        </p>
        <div className="mt-8 flex aspect-[800/440] w-full items-center justify-center rounded-[1.75rem] border border-white/15 bg-[#09291E] text-sm font-semibold text-[#F7F4EC]/70">
          Loading interactive 9-hole course…
        </div>
      </div>
    </section>
  );
}

interface AppProps {
  initialPath?: string;
}

export default function App({ initialPath }: AppProps) {
  const { draft, updateField, toggleSurface, toggleAddon, resetDraft, estimate } = useQuoteDraft();
  const [activeLegal, setActiveLegal] = useState<LegalTab | null>(null);
  const [infoPackOpen, setInfoPackOpen] = useState(false);
  const [champBadge, setChampBadge] = useState<ChampPayload | null>(null);
  const [gameMounted, setGameMounted] = useState(false);
  const [activeRegion, setActiveRegion] = useState<RegionConfig | null>(() => {
    if (typeof initialPath === 'string') return getRegionFromPath(initialPath);
    if (typeof window !== 'undefined') return getRegionFromPath(window.location.pathname);
    return null;
  });

  // Mount lazy game chunk strictly after hydration to avoid SSR mismatches & shrink initial JS
  useEffect(() => {
    setGameMounted(true);
  }, []);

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
          {activeRegion && <RegionLocalSection region={activeRegion} />}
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
          {gameMounted ? (
            <Suspense fallback={<MiniGolfPlaceholder />}>
              <LazyMiniGolfGameSection onClaimChamp={handleClaimChamp} />
            </Suspense>
          ) : (
            <MiniGolfPlaceholder />
          )}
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

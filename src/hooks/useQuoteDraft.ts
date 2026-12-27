import { useCallback, useMemo, useState } from 'react';
import {
  COURSE_PACKAGES,
  OVERNIGHT_PRICE,
  SUDDEN_DEATH_PRICE,
  type PackageId,
  type ServiceLevel,
  type SurfaceOption,
} from '../data/content';

export interface QuoteDraft {
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  suburb: string;
  guests: string;
  eventType: string;
  packageId: PackageId;
  serviceLevel: ServiceLevel;
  surfaces: SurfaceOption[];
  indoorFoam: boolean;
  overnight: boolean;
  suddenDeath: boolean;
  backyardGames: boolean;
  brandedPlay: boolean;
  multiDay: boolean;
  notes: string;
}

const INITIAL_DRAFT: QuoteDraft = {
  name: '',
  email: '',
  phone: '',
  eventDate: '',
  suburb: '',
  guests: '30',
  eventType: 'Birthday / Backyard Party',
  packageId: 'social-6',
  serviceLevel: 'full-service',
  surfaces: ['Grass'],
  indoorFoam: false,
  overnight: false,
  suddenDeath: false,
  backyardGames: false,
  brandedPlay: false,
  multiDay: false,
  notes: '',
};

export function useQuoteDraft() {
  const [draft, setDraft] = useState<QuoteDraft>(INITIAL_DRAFT);

  const updateField = useCallback(<K extends keyof QuoteDraft>(key: K, value: QuoteDraft[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'surfaces') {
        const list = value as SurfaceOption[];
        if (list.includes('Low-Pile Carpet / Indoor') && !prev.surfaces.includes('Low-Pile Carpet / Indoor')) {
          next.indoorFoam = true;
        }
      }
      return next;
    });
  }, []);

  const toggleSurface = useCallback((surface: SurfaceOption) => {
    setDraft((prev) => {
      const exists = prev.surfaces.includes(surface);
      const nextSurfaces = exists
        ? prev.surfaces.filter((s) => s !== surface)
        : [...prev.surfaces, surface];
      return {
        ...prev,
        surfaces: nextSurfaces,
        indoorFoam:
          !exists && surface === 'Low-Pile Carpet / Indoor' ? true : prev.indoorFoam,
      };
    });
  }, []);

  const toggleAddon = useCallback(
    (key: 'indoorFoam' | 'overnight' | 'suddenDeath' | 'backyardGames' | 'brandedPlay' | 'multiDay') => {
      setDraft((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const resetDraft = useCallback(() => setDraft(INITIAL_DRAFT), []);

  const estimate = useMemo(() => {
    const selectedPkg = COURSE_PACKAGES.find((p) => p.id === draft.packageId) ?? null;
    const basePrice = selectedPkg ? selectedPkg.price : 0;
    const overnightFee = draft.overnight ? OVERNIGHT_PRICE : 0;
    const suddenDeathFee = draft.suddenDeath ? SUDDEN_DEATH_PRICE : 0;
    const knownSubtotal = basePrice + overnightFee + suddenDeathFee;

    const customItems: string[] = [];
    if (draft.packageId === 'games-solo') customItems.push('Backyard Games (Solo Hire)');
    else if (draft.backyardGames) customItems.push('Backyard Game Add-Ons');
    if (draft.multiDay) customItems.push('Extended / Multi-Day Rate');
    if (draft.brandedPlay) customItems.push('Branded Play');
    if (draft.serviceLevel === 'dry-hire') customItems.push('DIY Dry-Hire Rate');

    return {
      selectedPkg,
      basePrice,
      overnightFee,
      suddenDeathFee,
      knownSubtotal,
      hasCustomQuoteItems: customItems.length > 0,
      customItems,
    };
  }, [draft]);

  return {
    draft,
    updateField,
    toggleSurface,
    toggleAddon,
    resetDraft,
    estimate,
  };
}

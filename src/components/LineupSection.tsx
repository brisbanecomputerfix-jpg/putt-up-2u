import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarRange,
  Check,
  Clock,
  Maximize2,
  Moon,
  Package,
  Palette,
  Truck,
  Users,
} from 'lucide-react';
import {
  COURSE_PACKAGES,
  DRY_HIRE_SPECS,
  FLEXIBLE_HIRE_OPTIONS,
  HOLE_BLUEPRINTS,
  type PackageId,
} from '../data/content';
import { HoleBlueprintSvg } from './HoleBlueprintSvg';
import { trackEvent } from '../lib/analytics';

interface LineupSectionProps {
  selectedPackageId: PackageId;
  onSelectPackage: (pkgId: Exclude<PackageId, 'games-solo'>) => void;
  overnightSelected: boolean;
  multiDaySelected: boolean;
  brandedSelected: boolean;
  onToggleFlex: (id: 'overnight' | 'multi-day' | 'branded') => void;
  onQuoteDryHire: () => void;
}

export function LineupSection({
  selectedPackageId,
  onSelectPackage,
  overnightSelected,
  multiDaySelected,
  brandedSelected,
  onToggleFlex,
  onQuoteDryHire,
}: LineupSectionProps) {
  const [layoutTab, setLayoutTab] = useState<3 | 6 | 9>(6);
  const visibleHoles = HOLE_BLUEPRINTS.slice(0, layoutTab);
  const activeTabPackage = COURSE_PACKAGES.find((p) => p.holes === layoutTab)!;

  const isFlexSelected = (id: 'overnight' | 'multi-day' | 'branded') => {
    if (id === 'overnight') return overnightSelected;
    if (id === 'multi-day') return multiDaySelected;
    return brandedSelected;
  };

  return (
    <section id="lineup" className="turf-dots relative border-y border-[#E5DFD2] bg-[#F7F4EC] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
              Lineup &amp; Rates
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0E3B2C] sm:text-4xl lg:text-[2.65rem]">
              The Lineup &amp; Rates
            </h2>
            <p className="mt-3 text-base text-[#4A5D54]">
              Pick the course footprint that fits your guest list and floor space—every booking includes putters, balls, scorecards, and pencils.
            </p>
          </div>
          <a
            href="#layouts-explorer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#0E3B2C]/20 bg-white px-4 py-2 text-sm font-semibold text-[#0E3B2C] transition hover:bg-[#EFEAE0]"
          >
            <Maximize2 className="h-4 w-4 text-[#1F6E4A]" />
            <span>Preview Hole Layouts</span>
          </a>
        </div>

        {/* 3 Package Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {COURSE_PACKAGES.map((pkg, idx) => {
            const isSelected = selectedPackageId === pkg.id;
            const isFeatured = Boolean(pkg.featured);

            return (
              <motion.article
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`card-lift relative flex h-full flex-col rounded-3xl p-7 sm:p-8 ${
                  isFeatured
                    ? 'bg-[#0E3B2C] text-[#F7F4EC] shadow-[0_24px_48px_-20px_rgba(14,59,44,0.5)] ring-2 ring-[#E8A838]'
                    : 'border border-[#E5DFD2] bg-white text-[#14221C]'
                }`}
              >
                {isFeatured && (
                  <span className="absolute -top-3.5 left-7 inline-flex items-center rounded-full bg-[#E8A838] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0E3B2C] shadow-sm">
                    Most Popular
                  </span>
                )}

                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-[var(--font-mono)] text-xs font-semibold ${
                      isFeatured
                        ? 'bg-white/12 text-[#F7F4EC]'
                        : 'bg-[#F7F4EC] text-[#0E3B2C]'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5 text-[#E8A838]" />
                    {pkg.guestFlow}
                  </span>
                  <span
                    className={`font-[var(--font-mono)] text-xs font-semibold ${
                      isFeatured ? 'text-[#E8A838]' : 'text-[#1F6E4A]'
                    }`}
                  >
                    {pkg.holes} Holes
                  </span>
                </div>

                <h3
                  className={`mt-5 text-2xl font-extrabold leading-tight ${
                    isFeatured ? 'text-[#F7F4EC]' : 'text-[#0E3B2C]'
                  }`}
                >
                  {pkg.name}
                </h3>

                <div className="mt-3 flex items-baseline gap-2">
                  <span
                    className={`font-[var(--font-mono)] text-3xl font-semibold tracking-tight ${
                      isFeatured ? 'text-[#E8A838]' : 'text-[#0E3B2C]'
                    }`}
                  >
                    {pkg.priceLabel}
                  </span>
                </div>

                <p
                  className={`mt-4 text-sm leading-relaxed ${
                    isFeatured ? 'text-[#F7F4EC]/85' : 'text-[#4A5D54]'
                  }`}
                >
                  {pkg.description}
                </p>

                <ul
                  className={`mt-6 flex-1 space-y-3 border-t pt-6 text-sm ${
                    isFeatured
                      ? 'border-white/15 text-[#F7F4EC]/92'
                      : 'border-[#E5DFD2] text-[#14221C]/90'
                  }`}
                >
                  {pkg.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          isFeatured
                            ? 'bg-[#2CA567]/30 text-[#E8A838]'
                            : 'bg-[#2CA567]/15 text-[#1F6E4A]'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[2.8]" />
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    trackEvent('package_selected', { packageId: pkg.id, source: 'lineup_card' });
                    onSelectPackage(pkg.id);
                    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A838] ${
                    isFeatured
                      ? 'bg-[#E8A838] text-[#0E3B2C] hover:bg-[#f2b852]'
                      : 'bg-[#0E3B2C] text-[#F7F4EC] hover:bg-[#1F6E4A]'
                  }`}
                >
                  <span>
                    {isSelected ? `Selected — Go to Quote` : `Select for Quote`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.article>
            );
          })}
        </div>

        {/* Interactive Course Layouts Blueprint Explorer */}
        <div
          id="layouts-explorer"
          className="mt-16 rounded-[2rem] border border-[#E5DFD2] bg-white p-6 scorecard-shadow sm:p-8 lg:p-10"
        >
          <div className="flex flex-col gap-6 border-b border-[#E5DFD2] pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
                Interactive Layout Preview
              </p>
              <h3 className="mt-2 text-2xl font-extrabold text-[#0E3B2C] sm:text-3xl">
                See the Course Footprints
              </h3>
              <p className="mt-1.5 text-sm text-[#4A5D54]">
                Switch between configurations to preview our modular greens and typical layout shape. Every hole arranges freely to suit your venue.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Course hole layout selector"
              className="inline-flex w-full rounded-full border border-[#E5DFD2] bg-[#F7F4EC] p-1 sm:w-auto"
            >
              {([3, 6, 9] as const).map((holes) => {
                const active = layoutTab === holes;
                return (
                  <button
                    key={holes}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setLayoutTab(holes);
                      trackEvent('layout_tab_switched', { holes });
                    }}
                    className={`flex-1 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer sm:flex-none sm:px-5 sm:text-sm ${
                      active
                        ? 'bg-[#0E3B2C] text-[#F7F4EC] shadow-sm'
                        : 'text-[#4A5D54] hover:text-[#0E3B2C]'
                    }`}
                  >
                    {holes}-Hole
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F4EC] px-4 py-3 text-sm">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-bold text-[#0E3B2C]">{activeTabPackage.name}</span>
              <span className="text-[#E5DFD2]">•</span>
              <span className="font-[var(--font-mono)] text-xs font-semibold text-[#1F6E4A]">
                {activeTabPackage.footprint}
              </span>
              <span className="text-[#E5DFD2]">•</span>
              <span className="text-xs font-medium text-[#4A5D54]">
                {activeTabPackage.guestFlow}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                trackEvent('package_selected', {
                  packageId: activeTabPackage.id,
                  source: 'layout_explorer',
                });
                onSelectPackage(activeTabPackage.id);
                document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-xs font-bold text-[#0E3B2C] underline decoration-[#E8A838] decoration-2 underline-offset-4 transition hover:text-[#1F6E4A] cursor-pointer"
            >
              Quote this {layoutTab}-hole layout →
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleHoles.map((hole) => (
              <div
                key={hole.number}
                className="rounded-2xl border border-[#E5DFD2] bg-[#F7F4EC]/50 p-3.5 transition hover:border-[#2CA567]/60"
              >
                <HoleBlueprintSvg variant={hole.variant} />
                <div className="mt-3 flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="font-[var(--font-mono)] text-xs font-semibold text-[#1F6E4A]">
                      #{hole.number}
                    </span>
                    <span className="text-sm font-bold text-[#0E3B2C]">{hole.name}</span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold uppercase ${
                      hole.difficulty === 'Easy'
                        ? 'bg-[#2CA567]/15 text-[#1F6E4A]'
                        : hole.difficulty === 'Medium'
                          ? 'bg-[#E8A838]/22 text-[#805509]'
                          : hole.difficulty === 'Finale'
                            ? 'bg-[#D95D39]/15 text-[#A13B1E]'
                            : 'bg-[#0E3B2C]/10 text-[#0E3B2C]'
                    }`}
                  >
                    Par {hole.par}
                  </span>
                </div>
                <p className="mt-1 px-1 text-xs text-[#4A5D54]">{hole.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Flexible Hire Windows & Branding */}
        <div className="mt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="text-2xl font-extrabold text-[#0E3B2C]">
              Flexible Hire Windows &amp; Branding
            </h3>
            <p className="text-xs font-medium text-[#4A5D54]">
              Toggle any option straight into your live quote scorecard below.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {FLEXIBLE_HIRE_OPTIONS.map((opt) => {
              const selected = isFlexSelected(opt.id);
              const Icon =
                opt.id === 'overnight'
                  ? Moon
                  : opt.id === 'multi-day'
                    ? CalendarRange
                    : Palette;

              return (
                <div
                  key={opt.id}
                  className={`flex flex-col rounded-2xl border p-6 transition-all ${
                    selected
                      ? 'border-[#1F6E4A] bg-[#0E3B2C]/[0.04] ring-1 ring-[#1F6E4A]/30'
                      : 'border-[#E5DFD2] bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F4EC] text-[#0E3B2C]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#FDF3DC] px-2.5 py-1 font-[var(--font-mono)] text-[11px] font-semibold text-[#805509]">
                      {opt.priceText}
                    </span>
                  </div>

                  <h4 className="mt-4 text-lg font-bold text-[#0E3B2C]">{opt.title}</h4>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4A5D54]">
                    {opt.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => onToggleFlex(opt.id)}
                    className={`mt-5 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                      selected
                        ? 'bg-[#1F6E4A] text-white'
                        : 'border border-[#E5DFD2] bg-[#F7F4EC] text-[#0E3B2C] hover:border-[#0E3B2C]/35 hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Added to Quote</span>
                      </>
                    ) : (
                      <span>+ {opt.actionLabel}</span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* DIY Dry-Hire Pickup Specs Panel */}
        <div className="mt-10 rounded-[2rem] border border-[#E5DFD2] bg-white p-6 scorecard-shadow sm:p-8">
          <div className="flex flex-col gap-4 border-b border-[#E5DFD2] pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
                <Truck className="h-3.5 w-3.5" />
                DIY Dry-Hire Pickup Guide
              </p>
              <h3 className="mt-2 text-2xl font-extrabold text-[#0E3B2C]">
                Prefer to Collect &amp; Save?
              </h3>
              <p className="mt-1 text-sm text-[#4A5D54]">
                Every course breaks down into flat-pack modular frames with zero tools required—our crew helps load you up at depot pickup.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                trackEvent('dry_hire_clicked');
                onQuoteDryHire();
                document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#0E3B2C] px-5 py-2.5 text-sm font-bold text-[#F7F4EC] transition hover:bg-[#1F6E4A] cursor-pointer"
            >
              <span>Quote as DIY Dry-Hire</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {DRY_HIRE_SPECS.map((spec) => (
              <div
                key={spec.id}
                className="rounded-2xl border border-[#E5DFD2] bg-[#F7F4EC]/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[var(--font-display)] text-base font-extrabold text-[#0E3B2C]">
                    {spec.name}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-[var(--font-mono)] text-[11px] font-semibold text-[#1F6E4A] ring-1 ring-[#E5DFD2]">
                    <Clock className="h-3 w-3" />
                    {spec.setupTime}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4A5D54]">
                  <strong className="text-[#0E3B2C]">Vehicle fit:</strong> {spec.vehicle}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs text-[#4A5D54]">
            <Package className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1F6E4A]" />
            <span>
              <strong className="text-[#0E3B2C]">Included in load-out:</strong> Modular turf greens, obstacles, mixed junior/youth/adult putter rack, balls (or free soft indoor foam balls), scorecards &amp; pencils.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Flag, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { HERO_COPY } from '../data/content';
import type { RegionConfig } from '../data/regions';

interface HeroProps {
  activeRegion: RegionConfig | null;
  onSelectRegion: (slug: string | null) => void;
}

export function Hero({ activeRegion, onSelectRegion }: HeroProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#E5DFD2]/80 bg-[#F7F4EC] pb-16 pt-8 sm:pb-24 sm:pt-12 lg:pt-14"
    >
      {/* Subtle architectural turf contour background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 620"
        fill="none"
        className="pointer-events-none absolute -right-28 -top-16 h-[640px] w-[1100px] opacity-[0.35]"
      >
        <path
          d="M120 560 C 260 400, 420 490, 560 310 C 700 130, 920 200, 1140 60"
          stroke="#2CA567"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <ellipse
          cx="910"
          cy="320"
          rx="260"
          ry="175"
          stroke="#0E3B2C"
          strokeWidth="1"
          strokeOpacity="0.18"
        />
        <ellipse
          cx="910"
          cy="320"
          rx="195"
          ry="125"
          stroke="#0E3B2C"
          strokeWidth="1"
          strokeOpacity="0.14"
        />
        <circle cx="910" cy="320" r="68" stroke="#E8A838" strokeWidth="1.2" strokeOpacity="0.35" />
      </svg>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Copy Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0E3B2C]/15 bg-white/85 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#0E3B2C] shadow-xs">
            <Flag className="h-3.5 w-3.5 text-[#E8A838]" />
            <span>{activeRegion ? activeRegion.eyebrow : HERO_COPY.eyebrow}</span>
          </div>

          <h1 className="mt-6 text-[2.7rem] font-extrabold leading-[1.03] tracking-[-0.03em] text-[#0E3B2C] sm:text-[3.6rem] lg:text-[4rem]">
            {activeRegion ? (
              activeRegion.headline
            ) : (
              <>
                Real Greens.
                <span className="mt-1 block text-[#1F6E4A]">Zero Venue Hassle.</span>
              </>
            )}
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#4A5D54] sm:text-lg">
            {activeRegion ? activeRegion.intro : HERO_COPY.subheadline}
          </p>

          {activeRegion && (
            <div className="mt-5 max-w-xl rounded-2xl border border-[#2CA567]/30 bg-white/85 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-[var(--font-mono)] text-[10px] font-bold uppercase tracking-wider text-[#1F6E4A]">
                  Popular {activeRegion.label} Suburbs
                </span>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectRegion(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0E3B2C] underline decoration-[#E8A838] underline-offset-2 transition hover:text-[#1F6E4A]"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span>All SEQ Regions</span>
                </a>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeRegion.popularSuburbs.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-full bg-[#F7F4EC] px-2.5 py-1 text-xs font-medium text-[#0E3B2C] ring-1 ring-[#E5DFD2]"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <a
              href="#quote"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0E3B2C] px-7 py-3.5 text-base font-semibold text-[#F7F4EC] shadow-[0_14px_28px_-14px_rgba(14,59,44,0.65)] transition-all duration-200 hover:bg-[#1F6E4A] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A838] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4EC]"
            >
              <span>{HERO_COPY.primaryCta}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#layouts-explorer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0E3B2C]/20 bg-white px-7 py-3.5 text-base font-semibold text-[#0E3B2C] transition-all duration-200 hover:border-[#0E3B2C]/45 hover:bg-[#EFEAE0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2CA567]"
            >
              <span>{HERO_COPY.secondaryCta}</span>
            </a>
          </div>

          {/* Coverage Strip */}
          <div className="mt-9 flex items-start gap-2.5 rounded-2xl border border-[#E5DFD2] bg-white/75 px-4 py-3 text-sm text-[#4A5D54] max-w-xl">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D95D39]" />
            <span>
              <strong className="font-semibold text-[#0E3B2C]">Coverage:</strong>{' '}
              {HERO_COPY.coverage}
            </span>
          </div>

          <p className="mt-4 text-sm text-[#4A5D54]">
            Got 30 seconds?{' '}
            <a
              href="#play-demo"
              className="font-bold text-[#0E3B2C] underline decoration-[#E8A838] decoration-2 underline-offset-4 transition hover:text-[#1F6E4A]"
            >
              Try our playable 9-hole mini golf game ↓
            </a>
          </p>
        </motion.div>

        {/* Right Editorial Image Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-[#0E3B2C] shadow-[0_28px_60px_-24px_rgba(14,59,44,0.42)]">
            <div className="aspect-[16/11] w-full overflow-hidden">
              <picture>
                <source srcSet="/images/hero-course.webp" type="image/webp" />
                <img
                  src="/images/hero-course.jpg"
                  width={1248}
                  height={832}
                  fetchPriority="high"
                  decoding="async"
                  alt="Sunlit South East Queensland lawn event featuring PUTT UP 2U modular timber-framed emerald green pop-up mini golf course"
                  className="h-full w-full object-cover"
                />
              </picture>
            </div>

            {/* Subtle bottom vignette for crisp badge readability */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#09291E]/65 to-transparent" />

            {/* Corner hole tag */}
            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-[#0E3B2C]/88 px-3.5 py-1.5 text-xs font-semibold text-[#F7F4EC] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#2CA567]" />
              <span>Indoors &amp; Out • Modular Greens</span>
            </div>
          </div>

          {/* Floating Clubhouse Scorecard Strip */}
          <div className="relative z-10 mx-4 -mt-9 rounded-2xl border border-[#E5DFD2] bg-white p-4 scorecard-shadow sm:mx-6 sm:p-5">
            <div className="grid grid-cols-3 divide-x divide-[#E5DFD2] text-center">
              <div className="px-2">
                <div className="flex items-center justify-center gap-1 text-[#1F6E4A]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span className="font-[var(--font-mono)] text-sm font-semibold text-[#0E3B2C] sm:text-base">
                    $20M
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-medium leading-tight text-[#4A5D54]">
                  Public Liability Insured
                </p>
              </div>
              <div className="px-2">
                <div className="flex items-center justify-center gap-1">
                  <Flag className="h-4 w-4 shrink-0 text-[#E8A838]" />
                  <span className="font-[var(--font-mono)] text-sm font-semibold text-[#0E3B2C] sm:text-base">
                    3 / 6 / 9
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-medium leading-tight text-[#4A5D54]">
                  Hole Course Layouts
                </p>
              </div>
              <div className="px-2">
                <div className="flex items-center justify-center gap-1">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#2CA567]" />
                  <span className="font-[var(--font-mono)] text-sm font-semibold text-[#0E3B2C] sm:text-base">
                    $340+
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-medium leading-tight text-[#4A5D54]">
                  Full-Service or DIY
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

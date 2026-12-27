import { motion } from 'motion/react';
import { ArrowUpRight, Briefcase, FileText, ShieldCheck } from 'lucide-react';
import { EVENT_TYPES } from '../data/content';

interface EventTypesSectionProps {
  onSelectEventType: (eventType: string) => void;
  onOpenInfoPack: () => void;
  onRequestCoc: () => void;
}

export function EventTypesSection({
  onSelectEventType,
  onOpenInfoPack,
  onRequestCoc,
}: EventTypesSectionProps) {
  return (
    <section id="events" className="border-t border-[#E5DFD2] bg-[#F7F4EC] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
              Event Types
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0E3B2C] sm:text-4xl lg:text-[2.65rem]">
              Where We Roll Out the Greens
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#4A5D54]">
            From driveway birthday comps to multi-day corporate activations and council-approved school fetes.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {EVENT_TYPES.map((ev, idx) => (
            <motion.article
              key={ev.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: idx * 0.07 }}
              className="card-lift group flex flex-col overflow-hidden rounded-3xl border border-[#E5DFD2] bg-white"
            >
              {ev.image ? (
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E3B2C]">
                  <img
                    src={ev.image}
                    width={960}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    alt={ev.imageAlt ?? ev.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-[#0E3B2C]/88 px-3 py-1 font-[var(--font-mono)] text-[11px] font-semibold text-[#F7F4EC] backdrop-blur-sm">
                    {ev.recommended}
                  </span>
                </div>
              ) : ev.id === 'corporate' ? (
                <div className="fairway-stripes relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[#1F6E4A] p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#F7F4EC] px-3 py-1 font-[var(--font-mono)] text-[11px] font-bold text-[#0E3B2C]">
                      {ev.recommended}
                    </span>
                    <Briefcase className="h-7 w-7 text-[#E8A838]" />
                  </div>

                  {/* Bespoke branded mini golf green SVG with custom crest/logo slot */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 360 112"
                    className="my-2 w-full"
                    fill="none"
                  >
                    <rect
                      x="8"
                      y="10"
                      width="344"
                      height="92"
                      rx="16"
                      fill="#0E3B2C"
                      stroke="#E8A838"
                      strokeWidth="3"
                    />
                    <rect
                      x="18"
                      y="20"
                      width="324"
                      height="72"
                      rx="10"
                      fill="#2CA567"
                      fillOpacity="0.24"
                    />
                    <rect
                      x="30"
                      y="32"
                      width="94"
                      height="48"
                      rx="8"
                      fill="#F7F4EC"
                      fillOpacity="0.12"
                      stroke="#F7F4EC"
                      strokeOpacity="0.45"
                      strokeDasharray="4 4"
                    />
                    <text
                      x="77"
                      y="59"
                      textAnchor="middle"
                      fill="#F7F4EC"
                      fontSize="10"
                      fontWeight="700"
                      letterSpacing="1.6"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      YOUR LOGO
                    </text>
                    <path
                      d="M138 56 H286"
                      stroke="#F7F4EC"
                      strokeWidth="2.5"
                      strokeDasharray="6 7"
                      strokeOpacity="0.7"
                    />
                    <circle cx="146" cy="56" r="5" fill="#FFFFFF" />
                    <circle cx="300" cy="56" r="14" fill="#09291E" stroke="#E8A838" strokeWidth="2.5" />
                    <circle cx="300" cy="56" r="3.5" fill="#E8A838" />
                  </svg>

                  <div>
                    <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-widest text-[#E8A838]">
                      Branded Play • Indoor Ready • Multi-Day Rates
                    </p>
                    <p className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#F7F4EC] sm:text-3xl">
                      Custom Branded Greens &amp; Boardroom-Safe Play
                    </p>
                  </div>
                </div>
              ) : (
                <div className="turf-dots-light relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[#0E3B2C] p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#E8A838] px-3 py-1 font-[var(--font-mono)] text-[11px] font-bold text-[#0E3B2C]">
                      {ev.recommended}
                    </span>
                    <ShieldCheck className="h-7 w-7 text-[#2CA567]" />
                  </div>

                  {/* Subtle architectural scorecard graphic */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 360 120"
                    className="my-2 w-full opacity-80"
                    fill="none"
                  >
                    <path
                      d="M12 96 C 72 28, 138 112, 206 54 C 254 14, 304 42, 344 26"
                      stroke="#2CA567"
                      strokeWidth="3"
                      strokeDasharray="6 7"
                    />
                    <circle cx="16" cy="94" r="6" fill="#FFFFFF" />
                    <circle cx="206" cy="54" r="4" fill="#E8A838" />
                    <circle cx="344" cy="26" r="8" fill="#09291E" stroke="#E8A838" strokeWidth="2.5" />
                  </svg>

                  <div>
                    <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-widest text-[#E8A838]">
                      Council • School • Venue Ready
                    </p>
                    <p className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#F7F4EC] sm:text-3xl">
                      $20 Million Public Liability Cover
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-wider text-[#1F6E4A]">
                  {ev.subtitle}
                </p>
                <h3 className="mt-1.5 text-xl font-extrabold text-[#0E3B2C] sm:text-2xl">
                  {ev.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#4A5D54]">
                  {ev.description}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectEventType(ev.formEventType);
                    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-[#0E3B2C] underline decoration-[#E8A838] decoration-2 underline-offset-4 transition hover:text-[#1F6E4A] cursor-pointer"
                >
                  <span>Enquire for this event</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Corporate / School / Council Info Pack Banner */}
        <div className="mt-10 flex flex-col gap-5 rounded-3xl border border-[#0E3B2C]/15 bg-[#0E3B2C] p-6 text-[#F7F4EC] shadow-[0_18px_40px_-20px_rgba(14,59,44,0.45)] sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#E8A838]">
              Approvals Made Easy
            </p>
            <h3 className="mt-1.5 font-[var(--font-display)] text-2xl font-extrabold text-[#F7F4EC]">
              Planning for a school, council, or corporate office?
            </h3>
            <p className="mt-1.5 text-sm text-[#F7F4EC]/80">
              Share our printable 1-page event summary with your committee or venue manager—and request our $20M Certificate of Currency in one click.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
            <button
              type="button"
              onClick={onOpenInfoPack}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E8A838] px-5 py-3 text-sm font-bold text-[#0E3B2C] transition hover:bg-[#f2b852] cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              <span>View 1-Page Info Pack (Print / PDF)</span>
            </button>
            <button
              type="button"
              onClick={onRequestCoc}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-[#2CA567]" />
              <span>Request $20M Certificate of Currency</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

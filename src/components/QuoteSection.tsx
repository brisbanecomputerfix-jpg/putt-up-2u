import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clipboard,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import {
  BRAND,
  COURSE_PACKAGES,
  EVENT_TYPE_OPTIONS,
  OVERNIGHT_PRICE,
  SUDDEN_DEATH_PRICE,
  SURFACE_OPTIONS,
  type PackageId,
  type ServiceLevel,
  type SurfaceOption,
} from '../data/content';
import type { LegalTab } from '../data/legal';
import type { QuoteDraft } from '../hooks/useQuoteDraft';
import { trackEvent } from '../lib/analytics';

interface QuoteSectionProps {
  draft: QuoteDraft;
  estimate: {
    selectedPkg: (typeof COURSE_PACKAGES)[number] | null;
    basePrice: number;
    overnightFee: number;
    suddenDeathFee: number;
    knownSubtotal: number;
    hasCustomQuoteItems: boolean;
    customItems: string[];
  };
  onUpdateField: <K extends keyof QuoteDraft>(key: K, value: QuoteDraft[K]) => void;
  onToggleSurface: (surface: SurfaceOption) => void;
  onToggleAddon: (
    key: 'indoorFoam' | 'overnight' | 'suddenDeath' | 'backyardGames' | 'brandedPlay' | 'multiDay'
  ) => void;
  onReset: () => void;
  onOpenLegal: (tab: LegalTab) => void;
  champBadge?: {
    totalStrokes: number;
    par: number;
    holesCount: 3 | 9;
    holeInOnes: number;
    isChamp: boolean;
  } | null;
}

interface SubmitResult {
  referenceId: string;
  delivered: boolean;
  deliveryMode: string;
}

function buildBriefSummary(
  draft: QuoteDraft,
  estimate: QuoteSectionProps['estimate'],
  referenceId?: string
): string {
  const pkgLabel = estimate.selectedPkg
    ? `${estimate.selectedPkg.name} (${estimate.selectedPkg.priceLabel})`
    : 'Backyard Games Solo Hire (Custom Quote)';
  const extras = [
    draft.overnight ? `Keep It Overnight (+$${OVERNIGHT_PRICE})` : null,
    draft.suddenDeath ? `Sudden-Death Finale Hole (+$${SUDDEN_DEATH_PRICE})` : null,
    draft.indoorFoam ? 'Indoor Foam Balls (No Charge)' : null,
    draft.backyardGames && draft.packageId !== 'games-solo' ? 'Backyard Game Add-Ons' : null,
    draft.brandedPlay ? 'Branded Play (logo / hashtag / crest)' : null,
    draft.multiDay ? 'Extended / Multi-Day Rate' : null,
  ].filter(Boolean);

  return [
    `Hi PUTT UP 2U Team,`,
    ``,
    referenceId ? `Reference ID: ${referenceId}` : `I'd like to check availability and get a quote:`,
    `• Name: ${draft.name}`,
    `• Email: ${draft.email}`,
    `• Phone: ${draft.phone || 'Not supplied'}`,
    `• Event Date: ${draft.eventDate || 'TBC'}`,
    `• Suburb / Postcode: ${draft.suburb}`,
    `• Estimated Guests: ${draft.guests || 'TBC'}`,
    `• Event Type: ${draft.eventType}`,
    `• Package: ${pkgLabel}`,
    `• Service Level: ${draft.serviceLevel === 'full-service' ? 'Full-Service Crew (delivery, setup & pack-up)' : 'DIY Dry-Hire Pickup'}`,
    `• Surface: ${draft.surfaces.length ? draft.surfaces.join(', ') : 'TBC'}`,
    `• Extras: ${extras.length ? extras.join(', ') : 'None'}`,
    `• Estimated Known Total: $${estimate.knownSubtotal.toLocaleString()}${estimate.hasCustomQuoteItems ? ' + custom quoted items' : ''} (plus refundable $${BRAND.bondAmount} bond)`,
    draft.notes ? `• Notes: ${draft.notes}` : '',
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

export function QuoteSection({
  draft,
  estimate,
  onUpdateField,
  onToggleSurface,
  onToggleAddon,
  onReset,
  onOpenLegal,
  champBadge,
}: QuoteSectionProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [copied, setCopied] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!draft.name.trim()) next.name = 'Please enter your name.';
    if (!draft.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!draft.eventDate) next.eventDate = 'Please pick your preferred event date.';
    if (!draft.suburb.trim()) next.suburb = 'Please add your suburb or postcode.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, _website: honeypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setErrors(data.fieldErrors);
        }
        setSubmitError(
          data.error ||
            'Could not send your quote right now. Please try again or call 0430 790 730.'
        );
        return;
      }

      trackEvent('quote_submitted', {
        packageId: draft.packageId,
        serviceLevel: draft.serviceLevel,
        estimatedSubtotal: estimate.knownSubtotal,
        delivered: Boolean(data.delivered),
      });

      setSubmitResult({
        referenceId: data.referenceId || 'PU2U-SAVED',
        delivered: Boolean(data.delivered),
        deliveryMode: data.deliveryMode || 'log-only',
      });
      document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      setSubmitError(
        'Network error while sending your brief. Please check your connection or call 0430 790 730.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const briefText = buildBriefSummary(draft, estimate, submitResult?.referenceId);
  const mailtoHref = `mailto:${BRAND.email}?subject=${encodeURIComponent(
    `PUTT UP 2U Date Check — ${draft.eventDate || 'Upcoming Event'} (${draft.suburb || 'SEQ'})${submitResult ? ` [${submitResult.referenceId}]` : ''}`
  )}&body=${encodeURIComponent(briefText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="quote"
      className="turf-dots border-t border-[#E5DFD2] bg-[#F7F4EC] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#D95D39]/12 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#A13B1E]">
            <Calendar className="h-3.5 w-3.5" />
            Lock in a Date
          </span>
          <h2 className="mt-4 text-3xl font-extrabold text-[#0E3B2C] sm:text-4xl lg:text-[2.85rem]">
            Got a Date in Mind?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A5D54]">
            Prime weekend slots and December function dates book out early. Drop your event details below for a fast, no-obligation quote from the PUTT UP 2U team.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Form or Confirmation */}
          <div className="lg:col-span-8">
            {submitResult ? (
              <div className="rounded-[2rem] border border-[#2CA567]/40 bg-white p-7 scorecard-shadow sm:p-10">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2CA567]/15 text-[#1F6E4A]">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-widest text-[#1F6E4A]">
                        {submitResult.delivered ? 'Quote Request Sent' : 'Event Brief Saved'}
                      </p>
                      <span className="rounded-full bg-[#0E3B2C] px-3 py-0.5 font-[var(--font-mono)] text-[11px] font-semibold text-[#E8A838]">
                        Ref: {submitResult.referenceId}
                      </span>
                    </div>
                    <h3 className="mt-1 text-2xl font-extrabold text-[#0E3B2C] sm:text-3xl">
                      {submitResult.delivered
                        ? `Quote Request Sent — Thanks, ${draft.name.split(' ')[0]}!`
                        : `Event Brief Saved (${submitResult.referenceId})`}
                    </h3>
                  </div>
                </div>

                {submitResult.delivered ? (
                  <p className="mt-4 text-sm leading-relaxed text-[#4A5D54]">
                    We’ve delivered your brief to the <strong>PUTT UP 2U</strong> team and emailed a confirmation copy to <strong>{draft.email}</strong>. We’ll confirm stock for <strong>{draft.eventDate}</strong> and reply with a clear, upfront quote.
                  </p>
                ) : (
                  <p className="mt-4 text-sm leading-relaxed text-[#4A5D54]">
                    Your brief has been logged on our server under reference <strong>{submitResult.referenceId}</strong>. Instant email relay is still being connected on this server, so please also tap <strong>Send via Email App</strong> below to send it straight to <a href={`mailto:${BRAND.email}`} className="font-semibold text-[#0E3B2C] underline decoration-[#E8A838]">{BRAND.email}</a>, or call us on <strong>{BRAND.phoneDisplay}</strong>.
                  </p>
                )}

                <pre className="mt-6 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-[#E5DFD2] bg-[#F7F4EC] p-5 font-[var(--font-mono)] text-xs leading-relaxed text-[#14221C]">
                  {briefText}
                </pre>

                <div className="mt-6 flex flex-wrap gap-3">
                  {!submitResult.delivered && (
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0E3B2C] px-6 py-3 text-sm font-bold text-[#F7F4EC] transition hover:bg-[#1F6E4A]"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Send via Email App</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition cursor-pointer ${
                      submitResult.delivered
                        ? 'bg-[#0E3B2C] text-[#F7F4EC] hover:bg-[#1F6E4A]'
                        : 'border border-[#0E3B2C]/20 bg-white text-[#0E3B2C] hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {copied ? <Check className="h-4 w-4 text-[#2CA567]" /> : <Clipboard className="h-4 w-4" />}
                    <span>{copied ? 'Brief Copied!' : 'Copy Brief'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitResult(null)}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#4A5D54] transition hover:text-[#0E3B2C] cursor-pointer"
                  >
                    Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setSubmitResult(null);
                    }}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#4A5D54] transition hover:text-[#0E3B2C] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Start Fresh</span>
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="relative space-y-8 rounded-[2rem] border border-[#E5DFD2] bg-white p-6 scorecard-shadow sm:p-9"
              >
                {/* Honeypot anti-spam field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="q-website">Website</label>
                  <input
                    id="q-website"
                    name="_website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* Step 1: Contact */}
                <div>
                  <h3 className="text-lg font-extrabold text-[#0E3B2C]">1. Your Details</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="q-name" className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                        Full Name *
                      </label>
                      <input
                        id="q-name"
                        type="text"
                        required
                        value={draft.name}
                        onChange={(e) => onUpdateField('name', e.target.value)}
                        placeholder="e.g. Jordan Taylor"
                        className="mt-1.5 w-full rounded-xl border border-[#E5DFD2] bg-[#F7F4EC]/50 px-4 py-3 text-sm text-[#14221C] placeholder:text-[#4A5D54]/55 focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
                      />
                      {errors.name && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D95D39]">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="q-email" className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                        Email Address *
                      </label>
                      <input
                        id="q-email"
                        type="email"
                        required
                        value={draft.email}
                        onChange={(e) => onUpdateField('email', e.target.value)}
                        placeholder="you@example.com.au"
                        className="mt-1.5 w-full rounded-xl border border-[#E5DFD2] bg-[#F7F4EC]/50 px-4 py-3 text-sm text-[#14221C] placeholder:text-[#4A5D54]/55 focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
                      />
                      {errors.email && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D95D39]">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="q-phone" className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                        Phone Number
                      </label>
                      <input
                        id="q-phone"
                        type="tel"
                        value={draft.phone}
                        onChange={(e) => onUpdateField('phone', e.target.value)}
                        placeholder="04XX XXX XXX"
                        className="mt-1.5 w-full rounded-xl border border-[#E5DFD2] bg-[#F7F4EC]/50 px-4 py-3 text-sm text-[#14221C] placeholder:text-[#4A5D54]/55 focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 2: Event Basics */}
                <div className="border-t border-[#E5DFD2] pt-7">
                  <h3 className="text-lg font-extrabold text-[#0E3B2C]">2. Event Brief</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="q-date" className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                        Event Date *
                      </label>
                      <input
                        id="q-date"
                        type="date"
                        required
                        value={draft.eventDate}
                        onChange={(e) => onUpdateField('eventDate', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#E5DFD2] bg-[#F7F4EC]/50 px-4 py-3 text-sm text-[#14221C] focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
                      />
                      {errors.eventDate && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D95D39]">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.eventDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="q-suburb" className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                        Suburb / Postcode *
                      </label>
                      <input
                        id="q-suburb"
                        type="text"
                        required
                        value={draft.suburb}
                        onChange={(e) => onUpdateField('suburb', e.target.value)}
                        placeholder="e.g. New Farm 4005"
                        className="mt-1.5 w-full rounded-xl border border-[#E5DFD2] bg-[#F7F4EC]/50 px-4 py-3 text-sm text-[#14221C] placeholder:text-[#4A5D54]/55 focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
                      />
                      {errors.suburb && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#D95D39]">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.suburb}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="q-guests" className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                        Approx. Guests
                      </label>
                      <input
                        id="q-guests"
                        type="number"
                        min="1"
                        max="2000"
                        value={draft.guests}
                        onChange={(e) => onUpdateField('guests', e.target.value)}
                        placeholder="30"
                        className="mt-1.5 w-full rounded-xl border border-[#E5DFD2] bg-[#F7F4EC]/50 px-4 py-3 text-sm text-[#14221C] focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
                      />
                    </div>

                    <div>
                      <label htmlFor="q-event-type" className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                        Event Type
                      </label>
                      <select
                        id="q-event-type"
                        value={draft.eventType}
                        onChange={(e) => onUpdateField('eventType', e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#E5DFD2] bg-[#F7F4EC]/50 px-4 py-3 text-sm text-[#14221C] focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
                      >
                        {EVENT_TYPE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Step 3: Package & Service Level */}
                <div className="border-t border-[#E5DFD2] pt-7">
                  <h3 className="text-lg font-extrabold text-[#0E3B2C]">3. Course Package &amp; Service</h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {[
                      ...COURSE_PACKAGES.map((p) => ({
                        id: p.id as PackageId,
                        name: p.name,
                        priceLabel: p.priceLabel,
                        meta: p.guestFlow,
                      })),
                      {
                        id: 'games-solo' as PackageId,
                        name: 'Backyard Games Solo',
                        priceLabel: 'Custom Quote',
                        meta: 'Jenga, Cornhole, Connect 4, Ring Toss',
                      },
                    ].map((pkg) => {
                      const active = draft.packageId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => onUpdateField('packageId', pkg.id)}
                          aria-pressed={active}
                          className={`flex flex-col rounded-2xl border p-4 text-left transition cursor-pointer ${
                            active
                              ? 'border-[#0E3B2C] bg-[#0E3B2C] text-[#F7F4EC] shadow-sm'
                              : 'border-[#E5DFD2] bg-[#F7F4EC]/50 text-[#14221C] hover:border-[#0E3B2C]/35'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="text-sm font-bold">{pkg.name}</span>
                            <span
                              className={`font-[var(--font-mono)] text-xs font-semibold ${
                                active ? 'text-[#E8A838]' : 'text-[#1F6E4A]'
                              }`}
                            >
                              {pkg.priceLabel}
                            </span>
                          </div>
                          <span className={`mt-1 text-xs ${active ? 'text-[#F7F4EC]/75' : 'text-[#4A5D54]'}`}>
                            {pkg.meta}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Service level segmented toggle */}
                  <div className="mt-5">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                      Level of Service
                    </span>
                    <div className="mt-2 inline-flex w-full flex-col gap-1 rounded-2xl border border-[#E5DFD2] bg-[#F7F4EC] p-1 sm:flex-row">
                      {(
                        [
                          { id: 'full-service', label: 'Full-Service Crew (Delivery, Setup & Pack-Up)' },
                          { id: 'dry-hire', label: 'DIY Dry-Hire Pickup' },
                        ] as { id: ServiceLevel; label: string }[]
                      ).map((opt) => {
                        const active = draft.serviceLevel === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateField('serviceLevel', opt.id)}
                            aria-pressed={active}
                            className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer sm:text-[13px] ${
                              active
                                ? 'bg-white text-[#0E3B2C] shadow-xs ring-1 ring-[#E5DFD2]'
                                : 'text-[#4A5D54] hover:text-[#0E3B2C]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Surface chips */}
                  <div className="mt-5">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                      Ground Surface (select all that apply)
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {SURFACE_OPTIONS.map((surf) => {
                        const active = draft.surfaces.includes(surf);
                        return (
                          <button
                            key={surf}
                            type="button"
                            onClick={() => onToggleSurface(surf)}
                            aria-pressed={active}
                            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                              active
                                ? 'bg-[#1F6E4A] text-white'
                                : 'border border-[#E5DFD2] bg-[#F7F4EC]/70 text-[#0E3B2C] hover:border-[#0E3B2C]/30'
                            }`}
                          >
                            {active ? `✓ ${surf}` : surf}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Step 4: Extras */}
                <div className="border-t border-[#E5DFD2] pt-7">
                  <h3 className="text-lg font-extrabold text-[#0E3B2C]">4. Add-Ons &amp; Options</h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {[
                      {
                        key: 'indoorFoam' as const,
                        label: 'Indoor event — Soft Foam Balls',
                        price: 'No Charge',
                      },
                      {
                        key: 'overnight' as const,
                        label: 'Keep It Overnight',
                        price: `+$${OVERNIGHT_PRICE}`,
                      },
                      {
                        key: 'suddenDeath' as const,
                        label: 'Sudden-Death Finale Hole',
                        price: `+$${SUDDEN_DEATH_PRICE}`,
                      },
                      {
                        key: 'backyardGames' as const,
                        label: 'Backyard Game Add-Ons',
                        price: 'Custom Quote',
                      },
                      {
                        key: 'brandedPlay' as const,
                        label: 'Branded Play (Logo / Hashtag / Crest)',
                        price: 'Custom Quote',
                      },
                      {
                        key: 'multiDay' as const,
                        label: 'Extended / Multi-Day Hire',
                        price: 'Custom Quote',
                      },
                    ].map((addon) => {
                      const checked = draft[addon.key];
                      return (
                        <label
                          key={addon.key}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                            checked
                              ? 'border-[#1F6E4A] bg-[#2CA567]/10'
                              : 'border-[#E5DFD2] bg-[#F7F4EC]/40 hover:border-[#0E3B2C]/30'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleAddon(addon.key)}
                              className="h-4 w-4 rounded border-[#0E3B2C]/30 accent-[#0E3B2C]"
                            />
                            <span className="font-semibold text-[#0E3B2C]">{addon.label}</span>
                          </span>
                          <span className="shrink-0 font-[var(--font-mono)] text-xs font-semibold text-[#1F6E4A]">
                            {addon.price}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Notes */}
                <div className="border-t border-[#E5DFD2] pt-7">
                  <label htmlFor="q-notes" className="block text-xs font-bold uppercase tracking-wider text-[#4A5D54]">
                    Additional Notes (access, timing, branding ideas)
                  </label>
                  <textarea
                    id="q-notes"
                    rows={3}
                    value={draft.notes}
                    onChange={(e) => onUpdateField('notes', e.target.value)}
                    placeholder="Tell us about stairs/lifts, bump-in times, wedding colours, or anything outside our standard zone..."
                    className="mt-1.5 w-full rounded-xl border border-[#E5DFD2] bg-[#F7F4EC]/50 px-4 py-3 text-sm text-[#14221C] placeholder:text-[#4A5D54]/55 focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
                  />
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-[#D95D39]/35 bg-[#D95D39]/10 px-4 py-3 text-sm font-medium text-[#A13B1E]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <p className="text-center text-xs text-[#4A5D54]">
                  By requesting a quote, you agree to our{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal('terms')}
                    className="font-semibold text-[#0E3B2C] underline decoration-[#E8A838] underline-offset-2 transition hover:text-[#1F6E4A] cursor-pointer"
                  >
                    Hire Terms &amp; Conditions
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal('privacy')}
                    className="font-semibold text-[#0E3B2C] underline decoration-[#E8A838] underline-offset-2 transition hover:text-[#1F6E4A] cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  .
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0E3B2C] px-8 py-4 text-base font-extrabold text-[#F7F4EC] shadow-[0_14px_30px_-14px_rgba(14,59,44,0.6)] transition hover:bg-[#1F6E4A] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A838] focus-visible:ring-offset-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Sending Your Brief…</span>
                    </>
                  ) : (
                    <span>Check My Date</span>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Sticky Live Event Scorecard */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="overflow-hidden rounded-[2rem] border border-[#0E3B2C]/15 bg-[#0E3B2C] text-[#F7F4EC] shadow-[0_24px_50px_-22px_rgba(14,59,44,0.5)]">
              <div className="flex items-center justify-between border-b border-white/12 px-6 py-5">
                <div>
                  <p className="font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8A838]">
                    Live Estimate
                  </p>
                  <h3 className="mt-0.5 text-xl font-extrabold text-[#F7F4EC]">
                    Event Scorecard
                  </h3>
                </div>
                <span className="rounded-full bg-[#2CA567]/25 px-3 py-1 font-[var(--font-mono)] text-[11px] font-semibold text-[#F7F4EC]">
                  {estimate.selectedPkg ? `${estimate.selectedPkg.holes} Holes` : 'Games'}
                </span>
              </div>

              {champBadge && (
                <div className="border-b border-[#E8A838]/30 bg-[#E8A838]/15 px-6 py-2.5 text-xs font-bold text-[#E8A838]">
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {champBadge.isChamp ? 'Clubhouse Champ' : 'Challenge Finisher'} •{' '}
                      {champBadge.holesCount}-Hole ({champBadge.totalStrokes} Strokes)
                      {champBadge.holeInOnes > 0 ? ` • ${champBadge.holeInOnes} HIO` : ''}
                    </span>
                  </span>
                </div>
              )}

              <div className="space-y-3.5 px-6 py-6 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#F7F4EC]/85">
                    {estimate.selectedPkg ? estimate.selectedPkg.name : 'Backyard Games Solo'}
                  </span>
                  <span className="font-[var(--font-mono)] font-semibold text-[#F7F4EC]">
                    {estimate.selectedPkg ? `$${estimate.selectedPkg.price.toLocaleString()}` : 'Custom'}
                  </span>
                </div>

                {draft.overnight && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#F7F4EC]/85">Keep It Overnight</span>
                    <span className="font-[var(--font-mono)] font-semibold text-[#E8A838]">
                      +${OVERNIGHT_PRICE}
                    </span>
                  </div>
                )}

                {draft.suddenDeath && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#F7F4EC]/85">Sudden-Death Finale Hole</span>
                    <span className="font-[var(--font-mono)] font-semibold text-[#E8A838]">
                      +${SUDDEN_DEATH_PRICE}
                    </span>
                  </div>
                )}

                {draft.indoorFoam && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#F7F4EC]/85">Indoor Foam Balls</span>
                    <span className="font-[var(--font-mono)] font-semibold text-[#2CA567]">
                      $0
                    </span>
                  </div>
                )}

                {estimate.customItems.length > 0 && (
                  <div className="rounded-xl bg-white/[0.07] p-3 text-xs">
                    <p className="font-semibold uppercase tracking-wider text-[#E8A838]">
                      Custom Quoted Items
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[#F7F4EC]/80">
                      {estimate.customItems.map((ci) => (
                        <li key={ci}>• {ci}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="border-t border-dashed border-white/25 pt-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#F7F4EC]/75">
                      Estimated Hire From
                    </span>
                    <span className="font-[var(--font-mono)] text-3xl font-bold text-[#E8A838]">
                      ${estimate.knownSubtotal.toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#F7F4EC]/65">
                    Guide price before any custom items or out-of-zone travel. Refundable{' '}
                    <strong className="text-[#F7F4EC]">${BRAND.bondAmount} security bond</strong> applies to every booking.
                  </p>
                </div>
              </div>

              <div className="border-t border-white/12 bg-[#09291E] px-6 py-5 text-xs">
                <p className="flex items-center gap-2 font-semibold text-[#F7F4EC]">
                  <ShieldCheck className="h-4 w-4 text-[#2CA567]" />
                  <span>{BRAND.liability}</span>
                </p>
                <div className="mt-4 flex flex-col gap-2 text-[#F7F4EC]/80">
                  <a
                    href={`mailto:${BRAND.email}`}
                    onClick={() => trackEvent('email_click', { location: 'scorecard' })}
                    className="inline-flex items-center gap-2 transition hover:text-[#E8A838]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#E8A838]" />
                    <span>{BRAND.email}</span>
                  </a>
                  <a
                    href={BRAND.phoneHref}
                    onClick={() => trackEvent('phone_click', { location: 'scorecard' })}
                    className="inline-flex items-center gap-2 transition hover:text-[#E8A838]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#E8A838]" />
                    <span>{BRAND.phoneDisplay}</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

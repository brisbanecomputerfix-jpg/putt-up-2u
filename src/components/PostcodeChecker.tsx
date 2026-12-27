import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin, Search } from 'lucide-react';
import { checkSeqPostcode, QUICK_POSTCODES, type PostcodeCheckResult } from '../data/postcodes';
import { trackEvent } from '../lib/analytics';

interface PostcodeCheckerProps {
  onUsePostcode: (value: string) => void;
  initialPostcode?: string;
}

export function PostcodeChecker({ onUsePostcode, initialPostcode = '4000' }: PostcodeCheckerProps) {
  const [input, setInput] = useState(initialPostcode);
  const [result, setResult] = useState<PostcodeCheckResult>(() => checkSeqPostcode(initialPostcode));

  useEffect(() => {
    setInput(initialPostcode);
    setResult(checkSeqPostcode(initialPostcode));
  }, [initialPostcode]);

  const handleCheck = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '').slice(0, 4);
    setInput(cleaned);
    setResult(checkSeqPostcode(cleaned));
  };

  return (
    <div className="rounded-[2rem] border border-[#E5DFD2] bg-white p-6 scorecard-shadow sm:p-8">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
            Instant Coverage Check
          </p>
          <h3 className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#0E3B2C]">
            Check Your Postcode
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4A5D54]">
            See right away if your venue sits inside our standard Brisbane, Logan, Ipswich, Gold Coast, or Sunshine Coast zone.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="seq-postcode-input" className="sr-only">
              Enter 4-digit postcode
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5D54]" />
              <input
                id="seq-postcode-input"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={input}
                onChange={(e) => handleCheck(e.target.value)}
                placeholder="e.g. 4217"
                className="w-full rounded-full border border-[#E5DFD2] bg-[#F7F4EC]/70 py-3 pl-11 pr-4 font-[var(--font-mono)] text-sm font-semibold text-[#0E3B2C] placeholder:text-[#4A5D54]/55 focus:border-[#1F6E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2CA567]/25"
              />
            </div>
            {result.valid && (
              <button
                type="button"
                onClick={() => {
                  trackEvent('postcode_checked', {
                    postcode: result.postcode,
                    region: result.region,
                    inStandardZone: result.inStandardZone,
                  });
                  onUsePostcode(
                    result.inStandardZone
                      ? `${result.postcode} (${result.region})`
                      : result.postcode
                  );
                  document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0E3B2C] px-5 py-3 text-sm font-bold text-[#F7F4EC] transition hover:bg-[#1F6E4A] cursor-pointer"
              >
                <span>Use Postcode in My Quote</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Quick-select region chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {QUICK_POSTCODES.map((chip) => {
              const active = input === chip.code;
              return (
                <button
                  key={chip.code}
                  type="button"
                  onClick={() => handleCheck(chip.code)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#0E3B2C] text-[#F7F4EC]'
                      : 'border border-[#E5DFD2] bg-[#F7F4EC]/70 text-[#4A5D54] hover:border-[#0E3B2C]/35 hover:text-[#0E3B2C]'
                  }`}
                >
                  {chip.label} {chip.code}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback Card */}
          <div
            role="status"
            aria-live="polite"
            className={`mt-4 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
              !result.valid
                ? 'border-[#E5DFD2] bg-[#F7F4EC]/50 text-[#4A5D54]'
                : result.inStandardZone
                  ? 'border-[#2CA567]/35 bg-[#2CA567]/10 text-[#0E3B2C]'
                  : 'border-[#E8A838]/55 bg-[#FDF3DC] text-[#6A4506]'
            }`}
          >
            {result.valid && result.inStandardZone ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1F6E4A]" />
            ) : (
              <MapPin
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  result.valid ? 'text-[#B57407]' : 'text-[#4A5D54]'
                }`}
              />
            )}
            <div>
              {result.valid && (
                <p className="font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-wider">
                  {result.inStandardZone
                    ? `Standard Service Zone • ${result.region}`
                    : 'Outer Zone • Custom Travel Quote'}
                </p>
              )}
              <p className="mt-0.5 leading-snug">{result.message}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BRAND, NAV_ITEMS } from '../data/content';
import { REGIONS } from '../data/regions';
import type { LegalTab } from '../data/legal';
import { trackEvent } from '../lib/analytics';

interface FooterProps {
  onOpenLegal: (tab: LegalTab) => void;
  onSelectRegion: (slug: string) => void;
}

export function Footer({ onOpenLegal, onSelectRegion }: FooterProps) {
  return (
    <footer className="bg-[#09291E] text-[#F7F4EC]">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-14 sm:px-8 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E3B2C] ring-1 ring-white/15">
                <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
                  <ellipse cx="18" cy="27.5" rx="11.5" ry="4" fill="#2CA567" />
                  <ellipse cx="18" cy="27.5" rx="3.2" ry="1.2" fill="#09291E" />
                  <rect x="16.8" y="6.5" width="2.2" height="21" rx="1.1" fill="#F7F4EC" />
                  <path d="M19 6.5 L29.5 11.2 L19 15.8 Z" fill="#E8A838" />
                  <circle cx="10.8" cy="26.3" r="2.2" fill="#FFFFFF" />
                </svg>
              </span>
              <span className="font-[var(--font-display)] text-lg font-extrabold tracking-tight text-[#F7F4EC]">
                {BRAND.name} — {BRAND.tagline}
              </span>
            </div>

            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#F7F4EC]/78">
              <MapPin className="h-4 w-4 shrink-0 text-[#E8A838]" />
              {REGIONS.map((region, idx) => (
                <span key={region.slug} className="inline-flex items-center gap-2">
                  <a
                    href={region.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectRegion(region.slug);
                    }}
                    className="transition hover:text-[#E8A838] hover:underline underline-offset-4"
                  >
                    {region.label}
                  </a>
                  {idx < REGIONS.length - 1 && <span className="text-white/30">•</span>}
                </span>
              ))}
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-[#F7F4EC]/90">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2CA567]" />
              <span>{BRAND.liability}</span>
            </div>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-4">
            <h3 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#E8A838]">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${BRAND.email}`}
                  onClick={() => trackEvent('email_click', { location: 'footer' })}
                  className="inline-flex items-center gap-2.5 text-[#F7F4EC]/85 transition hover:text-[#E8A838]"
                >
                  <Mail className="h-4 w-4 text-[#2CA567]" />
                  <span>{BRAND.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND.phoneHref}
                  onClick={() => trackEvent('phone_click', { location: 'footer' })}
                  className="inline-flex items-center gap-2.5 text-[#F7F4EC]/85 transition hover:text-[#E8A838]"
                >
                  <Phone className="h-4 w-4 text-[#2CA567]" />
                  <span>{BRAND.phoneDisplay}</span>
                </a>
              </li>
              <li className="pt-2 text-xs text-[#F7F4EC]/70">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#F7F4EC] underline decoration-[#E8A838]/60 underline-offset-4 transition hover:text-[#E8A838]"
                >
                  Instagram {BRAND.instagramHandle}
                </a>
                <span className="mx-2 text-white/30">|</span>
                <a
                  href={BRAND.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#F7F4EC] underline decoration-[#E8A838]/60 underline-offset-4 transition hover:text-[#E8A838]"
                >
                  Facebook {BRAND.facebookLabel}
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-3">
            <h3 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#E8A838]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[#F7F4EC]/78 transition hover:text-[#E8A838]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#F7F4EC]/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="text-[#F7F4EC]/75 underline decoration-white/25 underline-offset-4 transition hover:text-[#E8A838] cursor-pointer"
            >
              Hire Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="text-[#F7F4EC]/75 underline decoration-white/25 underline-offset-4 transition hover:text-[#E8A838] cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="hidden text-white/25 sm:inline">|</span>
            <span>{BRAND.email} | {BRAND.phoneDisplay}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

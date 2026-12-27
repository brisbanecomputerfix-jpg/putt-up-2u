import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Mail, Phone, Printer, ShieldCheck, X } from 'lucide-react';
import { BRAND, COURSE_PACKAGES, OVERNIGHT_PRICE, SUDDEN_DEATH_PRICE } from '../data/content';
import { trackEvent } from '../lib/analytics';

interface InfoPackModalProps {
  open: boolean;
  onClose: () => void;
  onRequestCoc: () => void;
}

export function InfoPackModal({ open, onClose, onRequestCoc }: InfoPackModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="info-pack-overlay fixed inset-0 z-[100] flex items-center justify-center bg-[#09291E]/75 p-4 backdrop-blur-xs sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-pack-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="info-pack-sheet flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[2rem] border border-[#E5DFD2] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 bg-[#0E3B2C] px-6 py-5 text-[#F7F4EC] sm:px-8">
              <div>
                <p className="font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8A838]">
                  1-Page Venue, Corporate &amp; School Summary
                </p>
                <h2
                  id="info-pack-title"
                  className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#F7F4EC] sm:text-3xl"
                >
                  PUTT UP 2U — Event Info Pack
                </h2>
                <p className="mt-1 text-xs text-[#F7F4EC]/75">{BRAND.regions}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close info pack"
                className="no-print inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Printable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
              {/* Compliance Badges */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#2CA567]/30 bg-[#2CA567]/10 p-3.5">
                  <p className="font-[var(--font-mono)] text-[10px] font-bold uppercase tracking-wider text-[#1F6E4A]">
                    Insurance
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-[#0E3B2C]">
                    $20M Public Liability
                  </p>
                  <p className="text-[11px] text-[#4A5D54]">CoC supplied on request</p>
                </div>
                <div className="rounded-2xl border border-[#E5DFD2] bg-[#F7F4EC] p-3.5">
                  <p className="font-[var(--font-mono)] text-[10px] font-bold uppercase tracking-wider text-[#1F6E4A]">
                    Security Bond
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-[#0E3B2C]">
                    $200 Refundable
                  </p>
                  <p className="text-[11px] text-[#4A5D54]">Returned promptly post-event</p>
                </div>
                <div className="rounded-2xl border border-[#E5DFD2] bg-[#F7F4EC] p-3.5">
                  <p className="font-[var(--font-mono)] text-[10px] font-bold uppercase tracking-wider text-[#1F6E4A]">
                    Weather Backup
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-[#0E3B2C]">
                    Full Reschedule Credit
                  </p>
                  <p className="text-[11px] text-[#4A5D54]">Or shift indoors free foam balls</p>
                </div>
              </div>

              {/* Packages Table */}
              <div>
                <h3 className="font-[var(--font-display)] text-base font-extrabold text-[#0E3B2C]">
                  Course Packages &amp; Footprints
                </h3>
                <div className="mt-2.5 overflow-hidden rounded-2xl border border-[#E5DFD2]">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#F7F4EC] text-[11px] uppercase tracking-wider text-[#4A5D54]">
                      <tr>
                        <th className="px-4 py-2.5 font-bold">Package</th>
                        <th className="px-4 py-2.5 font-bold">Rate</th>
                        <th className="px-4 py-2.5 font-bold">Footprint</th>
                        <th className="px-4 py-2.5 font-bold">Best Flow</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEAE0]">
                      {COURSE_PACKAGES.map((pkg) => (
                        <tr key={pkg.id}>
                          <td className="px-4 py-2.5 font-bold text-[#0E3B2C]">{pkg.name}</td>
                          <td className="px-4 py-2.5 font-[var(--font-mono)] font-semibold text-[#1F6E4A]">
                            {pkg.priceLabel}
                          </td>
                          <td className="px-4 py-2.5 text-[#4A5D54]">{pkg.footprint}</td>
                          <td className="px-4 py-2.5 text-[#4A5D54]">{pkg.guestFlow}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Inclusions & Add-ons */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E5DFD2] bg-[#F7F4EC]/60 p-4 text-xs leading-relaxed text-[#4A5D54]">
                  <h4 className="font-[var(--font-display)] text-sm font-bold text-[#0E3B2C]">
                    Every Booking Includes
                  </h4>
                  <ul className="mt-2 space-y-1">
                    <li>• Modular timber-framed turf greens &amp; obstacles</li>
                    <li>• Junior, youth &amp; adult putters (mixed rack)</li>
                    <li>• Balls (or soft indoor foam balls at no charge)</li>
                    <li>• Scorecards &amp; pencils</li>
                    <li>• Full-service delivery/setup/pack-up or DIY dry-hire</li>
                  </ul>
                </div>
                <div className="rounded-2xl border border-[#E5DFD2] bg-[#F7F4EC]/60 p-4 text-xs leading-relaxed text-[#4A5D54]">
                  <h4 className="font-[var(--font-display)] text-sm font-bold text-[#0E3B2C]">
                    Popular Add-Ons &amp; Surfaces
                  </h4>
                  <ul className="mt-2 space-y-1">
                    <li>• Keep It Overnight: +${OVERNIGHT_PRICE}</li>
                    <li>• Sudden-Death Finale Hole: +${SUDDEN_DEATH_PRICE}</li>
                    <li>• Branded Play &amp; Multi-Day Hire: Custom quote</li>
                    <li>• Backyard Games: Jenga, Cornhole, Connect 4, Ring Toss</li>
                    <li>• Surfaces: Grass, concrete, pavers, decks, low-pile carpet</li>
                  </ul>
                </div>
              </div>

              {/* Direct contact footer inside printed sheet */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DFD2] bg-[#0E3B2C] px-5 py-3.5 text-xs text-[#F7F4EC]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#E8A838]" />
                    {BRAND.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#E8A838]" />
                    {BRAND.phoneDisplay}
                  </span>
                </div>
                <span className="font-[var(--font-mono)] text-[11px] text-[#E8A838]">
                  https://puttup2u.4pxl.com
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DFD2] bg-[#F7F4EC] px-6 py-4 sm:px-8">
              <button
                type="button"
                onClick={() => {
                  trackEvent('info_pack_printed');
                  window.print();
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#0E3B2C]/20 bg-white px-5 py-2.5 text-xs font-bold text-[#0E3B2C] transition hover:bg-[#EFEAE0] cursor-pointer sm:text-sm"
              >
                <Printer className="h-4 w-4" />
                <span>Print / Save as PDF</span>
              </button>
              <button
                type="button"
                onClick={onRequestCoc}
                className="inline-flex items-center gap-2 rounded-full bg-[#0E3B2C] px-5 py-2.5 text-xs font-bold text-[#F7F4EC] transition hover:bg-[#1F6E4A] cursor-pointer sm:text-sm"
              >
                <ShieldCheck className="h-4 w-4 text-[#E8A838]" />
                <span>Request $20M CoC with My Quote</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

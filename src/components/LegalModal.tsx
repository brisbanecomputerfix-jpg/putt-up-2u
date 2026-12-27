import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FileText, Shield, X } from 'lucide-react';
import { LEGAL_DOCUMENTS, type LegalTab } from '../data/legal';

interface LegalModalProps {
  activeTab: LegalTab | null;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
}

export function LegalModal({ activeTab, onChangeTab, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!activeTab) return;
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
  }, [activeTab, onClose]);

  const doc = activeTab ? LEGAL_DOCUMENTS[activeTab] : null;

  return (
    <AnimatePresence>
      {doc && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#09291E]/70 p-4 backdrop-blur-xs sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-[#E5DFD2] bg-[#F7F4EC] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E5DFD2] bg-[#0E3B2C] px-6 py-5 text-[#F7F4EC] sm:px-7">
              <div>
                <p className="font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8A838]">
                  PUTT UP 2U • {doc.updated}
                </p>
                <h2
                  id="legal-modal-title"
                  className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#F7F4EC]"
                >
                  {doc.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close legal dialog"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="flex gap-2 border-b border-[#E5DFD2] bg-white px-6 py-3 sm:px-7">
              <button
                type="button"
                onClick={() => onChangeTab('terms')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeTab === 'terms'
                    ? 'bg-[#0E3B2C] text-[#F7F4EC]'
                    : 'bg-[#F7F4EC] text-[#4A5D54] hover:text-[#0E3B2C]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Hire Terms &amp; Conditions</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTab('privacy')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeTab === 'privacy'
                    ? 'bg-[#0E3B2C] text-[#F7F4EC]'
                    : 'bg-[#F7F4EC] text-[#4A5D54] hover:text-[#0E3B2C]'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Privacy Policy</span>
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-7">
              <p className="text-sm leading-relaxed text-[#4A5D54]">{doc.intro}</p>
              <div className="mt-6 space-y-5">
                {doc.sections.map((section) => (
                  <section key={section.heading} className="rounded-2xl border border-[#E5DFD2] bg-white p-5">
                    <h3 className="font-[var(--font-display)] text-base font-bold text-[#0E3B2C]">
                      {section.heading}
                    </h3>
                    <div className="mt-2 space-y-2 text-sm leading-relaxed text-[#4A5D54]">
                      {section.body.map((para) => (
                        <p key={para}>{para}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[#E5DFD2] bg-white px-6 py-4 text-xs text-[#4A5D54] sm:px-7">
              <span>Questions? hello@puttup2u.com.au • 0430 790 730</span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#0E3B2C] px-5 py-2 text-xs font-bold text-[#F7F4EC] transition hover:bg-[#1F6E4A] cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

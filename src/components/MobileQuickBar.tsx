import { useEffect, useState } from 'react';
import { Calendar, Phone } from 'lucide-react';
import { BRAND } from '../data/content';
import { trackEvent } from '../lib/analytics';

export function MobileQuickBar() {
  const [pastHero, setPastHero] = useState(false);
  const [quoteVisible, setQuoteVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const quoteEl = document.getElementById('quote');
    let observer: IntersectionObserver | null = null;
    if (quoteEl && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => setQuoteVisible(entry.isIntersecting),
        { threshold: 0.12 }
      );
      observer.observe(quoteEl);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, []);

  const visible = pastHero && !quoteVisible;

  return (
    <div
      aria-hidden={!visible}
      className={`no-print fixed inset-x-0 bottom-0 z-40 border-t border-[#E5DFD2] bg-[#F7F4EC]/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-10px_28px_-14px_rgba(14,59,44,0.28)] backdrop-blur-md transition-transform duration-300 md:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full pointer-events-none'
      }`}
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <a
          href={BRAND.phoneHref}
          onClick={() => trackEvent('phone_click', { location: 'mobile_quick_bar' })}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0E3B2C]/20 bg-white px-4 py-3 text-xs font-extrabold text-[#0E3B2C] shadow-xs active:scale-[0.98]"
        >
          <Phone className="h-4 w-4 text-[#1F6E4A]" />
          <span>Call {BRAND.phoneDisplay}</span>
        </a>
        <a
          href="#quote"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0E3B2C] px-4 py-3 text-xs font-extrabold text-[#F7F4EC] shadow-xs active:scale-[0.98]"
        >
          <Calendar className="h-4 w-4 text-[#E8A838]" />
          <span>Check My Date</span>
        </a>
      </div>
    </div>
  );
}

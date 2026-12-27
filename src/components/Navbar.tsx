import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND, NAV_ITEMS } from '../data/content';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#E5DFD2] bg-[#F7F4EC]/92 shadow-[0_6px_24px_-16px_rgba(14,59,44,0.22)] backdrop-blur-md'
          : 'border-b border-transparent bg-[#F7F4EC]/85 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Brand Wordmark */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2CA567] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4EC] rounded-xl"
          aria-label={`${BRAND.name} — Home`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E3B2C] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <svg
              viewBox="0 0 36 36"
              className="h-6 w-6"
              fill="none"
              aria-hidden="true"
            >
              <ellipse cx="18" cy="27.5" rx="11.5" ry="4" fill="#2CA567" />
              <ellipse cx="18" cy="27.5" rx="3.2" ry="1.2" fill="#09291E" />
              <rect x="16.8" y="6.5" width="2.2" height="21" rx="1.1" fill="#F7F4EC" />
              <path d="M19 6.5 L29.5 11.2 L19 15.8 Z" fill="#E8A838" />
              <circle cx="10.8" cy="26.3" r="2.2" fill="#FFFFFF" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-[var(--font-display)] text-lg font-extrabold tracking-tight text-[#0E3B2C]">
              {BRAND.name}
            </span>
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4A5D54]">
              Mobile Mini Golf
            </span>
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) =>
            item.isCta ? (
              <a
                key={item.href}
                href={item.href}
                className="ml-3 inline-flex items-center justify-center rounded-full bg-[#0E3B2C] px-5 py-2.5 text-sm font-semibold text-[#F7F4EC] shadow-sm transition-all duration-200 hover:bg-[#1F6E4A] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A838] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4EC]"
              >
                {item.label}
              </a>
            ) : (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-[#14221C]/85 transition-colors hover:bg-[#EFEAE0] hover:text-[#0E3B2C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2CA567]"
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href="#quote"
            className="hidden rounded-full bg-[#0E3B2C] px-4 py-2 text-xs font-semibold text-[#F7F4EC] sm:inline-flex"
          >
            Lock in a Date
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD2] bg-white text-[#0E3B2C] transition hover:bg-[#EFEAE0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2CA567]"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#E5DFD2] bg-[#F7F4EC] px-5 pb-6 pt-3 shadow-xl lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={
                  item.isCta
                    ? 'mt-2 inline-flex items-center justify-center rounded-full bg-[#0E3B2C] px-5 py-3 text-sm font-semibold text-[#F7F4EC] shadow-sm'
                    : 'rounded-xl px-4 py-2.5 text-base font-medium text-[#14221C] transition hover:bg-[#EFEAE0] hover:text-[#0E3B2C]'
                }
              >
                {item.label}
              </a>
            ))}
          </nav>
          <p className="mt-4 px-4 text-xs text-[#4A5D54]">{BRAND.regions}</p>
        </div>
      )}
    </header>
  );
}

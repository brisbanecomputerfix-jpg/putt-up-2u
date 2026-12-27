import { MapPin, Truck } from 'lucide-react';
import type { RegionConfig } from '../data/regions';

interface RegionLocalSectionProps {
  region: RegionConfig;
}

export function RegionLocalSection({ region }: RegionLocalSectionProps) {
  return (
    <section
      aria-labelledby="region-local-heading"
      className="border-b border-[#E5DFD2] bg-[#EFEAE0]/60 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
              <MapPin className="h-3.5 w-3.5" />
              Local Service Guide • {region.label}
            </p>
            <h2
              id="region-local-heading"
              className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#0E3B2C] sm:text-3xl"
            >
              {region.localHeading}
            </h2>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#E5DFD2] bg-white px-4 py-2 text-xs font-semibold text-[#0E3B2C]">
            <Truck className="h-3.5 w-3.5 text-[#1F6E4A]" />
            <span>{region.travelNote}</span>
          </p>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {region.localHighlights.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-[#E5DFD2] bg-white p-6"
            >
              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#0E3B2C]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5D54]">
                {item.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

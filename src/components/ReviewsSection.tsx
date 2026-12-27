import { motion } from 'motion/react';
import { ShieldCheck, Sparkles, Star } from 'lucide-react';
import { REVIEWS } from '../data/content';

export function ReviewsSection() {
  return (
    <section id="reviews" className="border-b border-[#E5DFD2] bg-[#F7F4EC] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header + Compact Trust Summary Strip */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#1F6E4A]">
              Event Feedback
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0E3B2C] sm:text-4xl lg:text-[2.65rem]">
              Loved Across South East Queensland
            </h2>
            <p className="mt-3 text-base text-[#4A5D54]">
              Real reactions from backyard hosts, wedding couples, office managers, and school fete organisers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E3B2C] px-4 py-2 font-[var(--font-mono)] text-xs font-semibold text-[#F7F4EC] shadow-xs">
              <Star className="h-3.5 w-3.5 fill-[#E8A838] text-[#E8A838]" />
              <span>5.0 Rated Across SEQ</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E3B2C]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1F6E4A]" />
              <span>$20M Public Liability</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E3B2C]">
              <Sparkles className="h-3.5 w-3.5 text-[#E8A838]" />
              <span>Indoors &amp; Out • Zero Damage</span>
            </span>
          </div>
        </div>

        {/* 4 Review Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review, idx) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.42, delay: idx * 0.06 }}
              className="card-lift flex h-full flex-col rounded-3xl border border-[#E5DFD2] bg-white p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className="h-4 w-4 fill-[#E8A838] text-[#E8A838]"
                    />
                  ))}
                </div>
                <span className="rounded-full bg-[#F7F4EC] px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold text-[#1F6E4A]">
                  {review.packageUsed}
                </span>
              </div>

              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-[#14221C]/90">
                “{review.quote}”
              </blockquote>

              <div className="mt-5 border-t border-[#EFEAE0] pt-4">
                <p className="font-[var(--font-display)] text-sm font-bold text-[#0E3B2C]">
                  {review.author}
                </p>
                <p className="mt-0.5 text-xs text-[#4A5D54]">
                  {review.eventLabel} • {review.location}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
